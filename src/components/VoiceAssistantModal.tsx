import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Volume2, VolumeX, X } from 'lucide-react';
import type { AttachedImage, AskMode, HistoryEntry, LanguageCode, QuotaInfo } from '../types';
import type { UIStrings } from '../i18n';
import { askKisanSathi, synthesizeSpeech, transcribeVoice } from '../utils/api';
import { blobToBase64 } from '../utils/imageUtils';
import { MarkdownAnswer } from './MarkdownAnswer';

type VoicePhase = 'idle' | 'recording' | 'transcribing' | 'asking' | 'speaking' | 'done' | 'error';

interface VoiceAssistantModalProps {
  open: boolean;
  onClose: () => void;
  language: LanguageCode;
  mode: AskMode;
  attachedImage: AttachedImage | null;
  quota: QuotaInfo;
  t: UIStrings;
  onAnswered: (entry: HistoryEntry, quota: QuotaInfo) => void;
}

export function VoiceAssistantModal({
  open,
  onClose,
  language,
  mode,
  attachedImage,
  quota,
  t,
  onAnswered,
}: VoiceAssistantModalProps) {
  const [phase, setPhase] = useState<VoicePhase>('idle');
  const [transcript, setTranscript] = useState('');
  const [answer, setAnswer] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [micLevel, setMicLevel] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const stopRecordingHardware = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setMicLevel(0);
  };

  const stopPlayback = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };

  useEffect(() => {
    if (!open) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
      stopRecordingHardware();
      stopPlayback();
      setPhase('idle');
      setTranscript('');
      setAnswer('');
      setErrorMsg('');
    }
    return () => {
      stopRecordingHardware();
      stopPlayback();
    };
  }, [open]);

  if (!open) return null;

  const startRecording = async () => {
    stopPlayback();
    setErrorMsg('');
    setTranscript('');
    setAnswer('');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      // Live volume meter for subtle visual ring feedback
      try {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) sum += data[i];
          const avg = sum / data.length / 255;
          setMicLevel(Math.min(1, avg * 2.4));
          rafRef.current = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        // volume meter optional
      }

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const chosenType = preferredTypes.find((type) =>
        typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(type)
      );

      const recorder = chosenType ? new MediaRecorder(stream, { mimeType: chosenType }) : new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const recordedMime = recorder.mimeType || chosenType || 'audio/webm';
        stopRecordingHardware();
        const blob = new Blob(chunksRef.current, { type: recordedMime });
        if (blob.size < 400) {
          setPhase('idle');
          return;
        }
        await processAudioBlob(blob, recordedMime);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setPhase('recording');
    } catch {
      setErrorMsg(t.voiceErrorMic);
      setPhase('error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  const processAudioBlob = async (blob: Blob, mimeType: string) => {
    try {
      setPhase('transcribing');
      const audioBase64 = await blobToBase64(blob);
      const { transcript: text } = await transcribeVoice({ audioBase64, mimeType, language });
      setTranscript(text);

      setPhase('asking');
      const result = await askKisanSathi({
        question: text,
        mode,
        language,
        imageBase64: attachedImage?.base64,
        imageMimeType: attachedImage?.mimeType,
        imagePreview: attachedImage?.previewUrl,
      });

      setAnswer(result.entry.answer);
      onAnswered(result.entry, result.quota);

      if (autoSpeak) {
        await playSpeech(result.entry.answer);
      } else {
        setPhase('done');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.errorGeneric);
      setPhase('error');
    }
  };

  const playSpeech = async (textToSpeak: string) => {
    try {
      stopPlayback();
      setPhase('speaking');
      const { audioBase64, mimeType } = await synthesizeSpeech({ text: textToSpeak, language });
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      audioRef.current = audio;
      audio.onended = () => {
        audioRef.current = null;
        setPhase('done');
      };
      audio.onerror = () => {
        audioRef.current = null;
        setPhase('done');
      };
      await audio.play();
    } catch {
      setPhase('done');
    }
  };

  const statusText =
    phase === 'recording'
      ? t.voiceListening
      : phase === 'transcribing'
      ? t.voiceTranscribing
      : phase === 'asking'
      ? t.voiceSending
      : phase === 'speaking'
      ? t.voiceSpeaking
      : phase === 'done'
      ? t.voiceDoneHint
      : t.voiceTapToSpeak;

  const isBusy = phase === 'transcribing' || phase === 'asking';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.voiceModalTitle}
        className="w-full sm:max-w-lg max-h-[90vh] flex flex-col rounded-t-3xl sm:rounded-2xl bg-[#F8F9F6] border border-[#E2E6DE] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-4 bg-white border-b border-[#E2E6DE]">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#17211B]">{t.voiceModalTitle}</h3>
            <p className="text-xs text-[#4A5950] tabular-nums">{t.quotaLabel(quota.used)}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.voiceClose}
            className="min-w-[44px] min-h-[44px] -mr-2 flex items-center justify-center rounded-xl text-[#4A5950] hover:bg-[#F1F4EE] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          <div className="flex flex-col items-center text-center">
            <div className="relative flex items-center justify-center my-3">
              {phase === 'recording' && (
                <div
                  className="absolute w-28 h-28 rounded-full bg-[#1B5E3A]/15 transition-transform duration-100"
                  style={{ transform: `scale(${1 + micLevel * 0.45})` }}
                />
              )}
              <button
                type="button"
                disabled={isBusy}
                onClick={phase === 'recording' ? stopRecording : phase === 'speaking' ? () => { stopPlayback(); setPhase('done'); } : startRecording}
                aria-label={phase === 'recording' ? t.voiceTapToStop : t.voiceBtn}
                className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60 ${
                  phase === 'recording'
                    ? 'bg-[#A63A2B] text-white hover:bg-[#8E2F22]'
                    : phase === 'speaking'
                    ? 'bg-[#9A6B16] text-white hover:bg-[#805810]'
                    : 'bg-[#1B5E3A] text-white hover:bg-[#14482C]'
                }`}
              >
                {phase === 'recording' ? (
                  <Square className="w-8 h-8 fill-current" />
                ) : phase === 'speaking' ? (
                  <VolumeX className="w-8 h-8" />
                ) : (
                  <Mic className="w-9 h-9" />
                )}
              </button>
            </div>

            <p className="mt-3 text-sm font-medium text-[#17211B]">{statusText}</p>

            {phase === 'recording' && (
              <button
                type="button"
                onClick={stopRecording}
                className="mt-3 min-h-[44px] px-5 rounded-lg bg-[#A63A2B] text-white text-sm font-semibold hover:bg-[#8E2F22] transition-colors cursor-pointer"
              >
                {t.voiceTapToStop}
              </button>
            )}

            <label className="mt-4 inline-flex items-center gap-2 text-xs text-[#4A5950] cursor-pointer min-h-[36px]">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
                className="w-4 h-4 accent-[#1B5E3A]"
              />
              <span>{t.voiceAutoSpeak}</span>
            </label>
          </div>

          {errorMsg && (
            <div className="mt-5 rounded-xl bg-[#FDF2F0] border border-[#ECC6C0] px-4 py-3 text-sm text-[#8E2F22]">
              {errorMsg}
            </div>
          )}

          {transcript && (
            <div className="mt-5 rounded-xl bg-white border border-[#E2E6DE] p-4">
              <p className="text-xs font-medium text-[#4A5950] mb-1">Q:</p>
              <p className="text-sm text-[#17211B] leading-relaxed">{transcript}</p>
            </div>
          )}

          {answer && (
            <div className="mt-3 rounded-xl bg-white border border-[#E2E6DE] p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-xs font-medium text-[#1B5E3A]">Agri Future AI</p>
                <button
                  type="button"
                  onClick={() => (phase === 'speaking' ? (stopPlayback(), setPhase('done')) : playSpeech(answer))}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg border border-[#E2E6DE] text-xs font-semibold text-[#17211B] hover:bg-[#F1F4EE] cursor-pointer"
                >
                  {phase === 'speaking' ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{phase === 'speaking' ? t.stopAudioBtn : t.listenBtn}</span>
                </button>
              </div>
              <MarkdownAnswer content={answer} />
            </div>
          )}
        </div>

        <div className="px-5 py-3 bg-white border-t border-[#E2E6DE] pb-safe">
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-lg border border-[#E2E6DE] text-sm font-semibold text-[#17211B] hover:bg-[#F1F4EE] transition-colors cursor-pointer"
          >
            {t.voiceClose}
          </button>
        </div>
      </div>
    </div>
  );
}
