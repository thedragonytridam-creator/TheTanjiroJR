import { Trash2, Volume2, VolumeX } from 'lucide-react';
import type { HistoryEntry } from '../types';
import { LANGUAGE_LABELS, type UIStrings } from '../i18n';

interface HistoryViewProps {
  history: HistoryEntry[];
  t: UIStrings;
  speakingId: string | null;
  loadingAudioId: string | null;
  onOpen: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onToggleSpeak: (entry: HistoryEntry) => void;
  onStartAsking: () => void;
}

export function HistoryView({
  history,
  t,
  speakingId,
  loadingAudioId,
  onOpen,
  onDelete,
  onToggleSpeak,
  onStartAsking,
}: HistoryViewProps) {
  const formatDate = (iso: string) => {
    try {
      return new Intl.DateTimeFormat('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }).format(new Date(iso));
    } catch {
      return '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#17211B]">
          {t.historyTitle}
        </h1>
        <p className="mt-1.5 text-sm text-[#4A5950]">{t.historySubtitle}</p>
      </div>

      {history.length === 0 ? (
        <div className="rounded-2xl bg-white border border-[#E2E6DE] p-10 text-center">
          <p className="text-sm text-[#4A5950]">{t.historyEmpty}</p>
          <button
            type="button"
            onClick={onStartAsking}
            className="mt-4 min-h-[44px] px-5 rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14482C] transition-colors cursor-pointer"
          >
            {t.historyEmptyAction}
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-[#E2E6DE] divide-y divide-[#E8ECE5]">
          {history.map((entry) => {
            const isSpeaking = speakingId === entry.id;
            const isLoadingAudio = loadingAudioId === entry.id;
            return (
              <div key={entry.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex items-start gap-4">
                  {entry.imagePreview && (
                    <button
                      type="button"
                      onClick={() => onOpen(entry)}
                      className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#EAEFE7] shrink-0 cursor-pointer"
                    >
                      <img
                        src={entry.imagePreview}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    </button>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5950] tabular-nums">
                      <span>{entry.mode === 'seed_price' ? t.modeSeed : t.modeDoubt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{LANGUAGE_LABELS[entry.language]}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDate(entry.createdAt)}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onOpen(entry)}
                      className="mt-1 text-left w-full group cursor-pointer"
                    >
                      <h2 className="text-[15px] font-semibold text-[#17211B] group-hover:text-[#1B5E3A] line-clamp-2 transition-colors">
                        {entry.question}
                      </h2>
                      <p className="mt-1 text-sm text-[#4A5950] line-clamp-2 leading-relaxed">
                        {entry.answer.replace(/[*#`]/g, '')}
                      </p>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpen(entry)}
                    className="min-h-[40px] px-3.5 rounded-lg bg-[#F1F4EE] text-xs font-semibold text-[#17211B] hover:bg-[#E4EAE0] transition-colors cursor-pointer"
                  >
                    {t.openInAsk}
                  </button>
                  <button
                    type="button"
                    disabled={isLoadingAudio}
                    onClick={() => onToggleSpeak(entry)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-lg border border-[#E2E6DE] text-xs font-semibold text-[#17211B] hover:bg-[#F8F9F6] transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {isSpeaking ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isLoadingAudio ? t.loadingAudio : isSpeaking ? t.stopAudioBtn : t.listenBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    aria-label={t.deleteBtn}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg text-xs font-medium text-[#8E2F22] hover:bg-[#FDF2F0] transition-colors ml-auto cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.deleteBtn}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
