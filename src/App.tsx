import {
  useEffect,
  useRef,
  useState,
  type DragEvent,
  type FormEvent,
} from 'react';
import {
  Camera,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Mic,
  Send,
  Sprout,
  User,
  Volume2,
  VolumeX,
  WifiOff,
  X,
} from 'lucide-react';
import { AccountView } from './components/AccountView';
import { AuthScreen } from './components/AuthScreen';
import { HistoryView } from './components/HistoryView';
import { LandingHome } from './components/LandingHome';
import { MarkdownAnswer } from './components/MarkdownAnswer';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SeedPricesView } from './components/SeedPricesView';
import { VoiceAssistantModal } from './components/VoiceAssistantModal';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { LANGUAGE_LABELS, STRINGS } from './i18n';
import type {
  AppTab,
  AskMode,
  AttachedImage,
  FarmerProfile,
  HistoryEntry,
  LanguageCode,
  QuotaInfo,
} from './types';
import {
  askKisanSathi,
  deleteHistoryItem,
  fetchHistory,
  fetchMe,
  getStoredToken,
  importImageFromUrl,
  logoutFarmer,
  setStoredToken,
  synthesizeSpeech,
  updatePreferences,
} from './utils/api';
import { processImageBlob, readSharedFromServiceWorker } from './utils/imageUtils';

const LANG_STORAGE_KEY = 'kisansathi_language';

function getInitialLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'hi' || saved === 'hinglish' || saved === 'en') return saved;
  } catch {
    // ignore
  }
  return 'en';
}

export default function App() {
  const isOnline = useOnlineStatus();

  const [language, setLanguage] = useState<LanguageCode>(getInitialLanguage);
  const [activeTab, setActiveTab] = useState<AppTab>('ask');
  const [showAuthScreen, setShowAuthScreen] = useState(false);

  const [booting, setBooting] = useState(true);
  const [farmer, setFarmer] = useState<FarmerProfile | null>(null);
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  // Composer state
  const [mode, setMode] = useState<AskMode>('doubt');
  const [question, setQuestion] = useState('');
  const [attachedImage, setAttachedImage] = useState<AttachedImage | null>(null);
  const [activeEntry, setActiveEntry] = useState<HistoryEntry | null>(null);
  const [asking, setAsking] = useState(false);
  const [askError, setAskError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  // Share / URL modal / Voice modal / Audio playback
  const [showUrlModal, setShowUrlModal] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [urlLoading, setUrlLoading] = useState(false);
  const [urlError, setUrlError] = useState('');
  const [sharedNotice, setSharedNotice] = useState(false);

  const [voiceOpen, setVoiceOpen] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [loadingAudioId, setLoadingAudioId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);

  const t = STRINGS[language];

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setSpeakingId(null);
    setLoadingAudioId(null);
  };

  // Persist language preference locally + to farmer profile when signed in
  const handleLanguageChange = (nextLang: LanguageCode) => {
    setLanguage(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
    if (farmer) {
      updatePreferences({ language: nextLang })
        .then((res) => {
          setFarmer(res.farmer);
          setQuota(res.quota);
        })
        .catch(() => {});
    }
  };

  // Bootstrap session + check for shared photo from Chrome/Android Share Sheet
  useEffect(() => {
    let active = true;

    async function bootstrap() {
      const token = getStoredToken();
      if (token) {
        try {
          const me = await fetchMe();
          if (active) {
            setFarmer(me.farmer);
            setQuota(me.quota);
            setLanguage(me.farmer.language);
          }
          const hist = await fetchHistory();
          if (active) {
            setHistory(hist.history);
          }
        } catch {
          setStoredToken(null);
        }
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get('shared') === '1') {
        const shared = await readSharedFromServiceWorker();
        if (shared && active) {
          if (shared.image) setAttachedImage(shared.image);
          if (shared.text) setQuestion((prev) => (prev ? `${prev} ${shared.text}` : shared.text));
          setActiveTab('ask');
        }
        window.history.replaceState({}, '', '/');
      } else if (params.get('sharedNotice') === '1') {
        if (active) setSharedNotice(true);
        window.history.replaceState({}, '', '/');
      }

      if (active) setBooting(false);
    }

    bootstrap();
    return () => {
      active = false;
      stopAudio();
    };
  }, []);

  // Global clipboard paste handler: paste any image directly from Chrome / WhatsApp / Gallery
  useEffect(() => {
    const onPaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) {
            try {
              const processed = await processImageBlob(file, file.name || 'pasted-image.png', 'paste');
              setAttachedImage(processed);
              setAskError('');
              setActiveTab('ask');
            } catch (err) {
              setAskError(err instanceof Error ? err.message : t.errorGeneric);
            }
          }
          return;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [t.errorGeneric]);

  const handleFileChosen = async (file: File | undefined, source: 'camera' | 'gallery') => {
    if (!file) return;
    setAskError('');
    try {
      const processed = await processImageBlob(file, file.name, source);
      setAttachedImage(processed);
    } catch (err) {
      setAskError(err instanceof Error ? err.message : t.errorGeneric);
    }
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      try {
        const processed = await processImageBlob(file, file.name, 'drop');
        setAttachedImage(processed);
        setAskError('');
      } catch (err) {
        setAskError(err instanceof Error ? err.message : t.errorGeneric);
      }
    }
  };

  const handleUrlImport = async (e: FormEvent) => {
    e.preventDefault();
    if (!farmer) {
      setShowUrlModal(false);
      setShowAuthScreen(true);
      return;
    }
    setUrlLoading(true);
    setUrlError('');
    try {
      const imported = await importImageFromUrl(urlInput.trim());
      const res = await fetch(imported.dataUrl);
      const blob = await res.blob();
      const processed = await processImageBlob(blob, 'chrome-image.jpg', 'url');
      setAttachedImage(processed);
      setUrlInput('');
      setShowUrlModal(false);
      setActiveTab('ask');
    } catch (err) {
      setUrlError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setUrlLoading(false);
    }
  };

  const submitQuestion = async (overrideQuestion?: string, overrideMode?: AskMode) => {
    const q = (overrideQuestion ?? question).trim();
    const targetMode = overrideMode ?? mode;

    if (!farmer) {
      if (overrideQuestion) setQuestion(overrideQuestion);
      setMode(targetMode);
      setShowAuthScreen(true);
      return;
    }

    if (!q && !attachedImage) {
      composerRef.current?.focus();
      return;
    }

    stopAudio();
    setAsking(true);
    setAskError('');
    setActiveTab('ask');

    try {
      const result = await askKisanSathi({
        question: q,
        mode: targetMode,
        language,
        imageBase64: attachedImage?.base64,
        imageMimeType: attachedImage?.mimeType,
        imagePreview: attachedImage?.previewUrl,
      });
      setActiveEntry(result.entry);
      setQuota(result.quota);
      setHistory((prev) => [result.entry, ...prev]);
      setQuestion('');
      setAttachedImage(null);
    } catch (err) {
      const typed = err as Error & { quota?: QuotaInfo };
      if (typed.quota) setQuota(typed.quota);
      setAskError(typed.message || t.errorGeneric);
    } finally {
      setAsking(false);
    }
  };

  const handleAskFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitQuestion();
  };

  const handleToggleSpeak = async (entry: HistoryEntry) => {
    if (speakingId === entry.id) {
      stopAudio();
      return;
    }
    stopAudio();
    setLoadingAudioId(entry.id);
    try {
      const { audioBase64, mimeType } = await synthesizeSpeech({
        text: entry.answer,
        language: entry.language,
      });
      const audio = new Audio(`data:${mimeType};base64,${audioBase64}`);
      audioRef.current = audio;
      setLoadingAudioId(null);
      setSpeakingId(entry.id);
      audio.onended = () => {
        audioRef.current = null;
        setSpeakingId(null);
      };
      audio.onerror = () => {
        audioRef.current = null;
        setSpeakingId(null);
      };
      await audio.play();
    } catch (err) {
      setLoadingAudioId(null);
      setSpeakingId(null);
      setAskError(err instanceof Error ? err.message : t.errorGeneric);
    }
  };

  const handleAuthSuccess = async (loggedFarmer: FarmerProfile, nextQuota: QuotaInfo) => {
    setFarmer(loggedFarmer);
    setQuota(nextQuota);
    setLanguage(loggedFarmer.language);
    setShowAuthScreen(false);
    setActiveTab('ask');
    try {
      const hist = await fetchHistory();
      setHistory(hist.history);
    } catch {
      setHistory([]);
    }
  };

  const handleLogout = async () => {
    stopAudio();
    try {
      await logoutFarmer();
    } catch {
      // ignore
    }
    setStoredToken(null);
    setFarmer(null);
    setQuota(null);
    setHistory([]);
    setActiveEntry(null);
    setActiveTab('ask');
  };

  const handleDeleteHistory = async (id: string) => {
    try {
      await deleteHistoryItem(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
      if (activeEntry?.id === id) setActiveEntry(null);
    } catch {
      // ignore
    }
  };

  const navItems: Array<{ id: AppTab; label: string; icon: typeof Sprout }> = [
    { id: 'ask', label: t.navAsk, icon: Sprout },
    { id: 'seeds', label: t.navSeeds, icon: ImageIcon },
    { id: 'history', label: t.navHistory, icon: Clock },
    { id: 'account', label: t.navAccount, icon: User },
  ];

  const handleTabSelect = (tab: AppTab) => {
    setShowAuthScreen(false);
    if (!farmer && (tab === 'history' || tab === 'account')) {
      setShowAuthScreen(true);
      return;
    }
    setActiveTab(tab);
  };

  const handlePrimaryHeaderAction = () => {
    if (!farmer) {
      setShowAuthScreen(true);
      return;
    }
    setShowAuthScreen(false);
    setActiveTab('ask');
    setActiveEntry(null);
    setAskError('');
    setTimeout(() => composerRef.current?.focus(), 60);
  };

  const showLanding = !farmer && !showAuthScreen && activeTab === 'ask';

  return (
    <div className="min-h-screen bg-[#F8F9F6] text-[#17211B] flex flex-col">
      {/* Hidden file inputs for Camera & Gallery */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e) => {
          handleFileChosen(e.target.files?.[0], 'camera');
          e.target.value = '';
        }}
      />
      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFileChosen(e.target.files?.[0], 'gallery');
          e.target.value = '';
        }}
      />

      {/* Top Navigation Bar (Strict 3-zone contract on desktop, compact 52px on mobile) */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#E2E6DE]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[52px] md:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              setShowAuthScreen(false);
              setActiveTab('ask');
            }}
            className="font-display text-lg md:text-xl font-bold tracking-tight text-[#1B5E3A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Agri Future AI
          </button>

          {/* Zone 2: Clean single-line text nav links (Desktop) */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4A5950]">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabSelect(item.id)}
                className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === item.id && !showAuthScreen
                    ? 'border-[#1B5E3A] text-[#17211B] font-semibold'
                    : 'border-transparent hover:text-[#17211B]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handlePrimaryHeaderAction}
              className="min-h-[38px] md:min-h-[42px] px-4 rounded-lg bg-[#1B5E3A] text-white text-xs sm:text-sm font-semibold hover:bg-[#14482C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {farmer ? t.newQuestion : t.signIn}
            </button>
          </div>
        </div>
      </header>

      {!isOnline && (
        <div className="bg-[#FDF6E7] border-b border-[#EAD7AC] px-4 py-2 text-xs font-medium text-[#7A5410] flex items-center justify-center gap-2">
          <WifiOff className="w-3.5 h-3.5 shrink-0" />
          <span>{t.offlineBanner}</span>
        </div>
      )}

      {sharedNotice && (
        <div className="bg-[#EBF3EE] border-b border-[#C5DBCC] px-4 py-2.5 text-xs text-[#174A2E] flex items-center justify-between gap-3 max-w-full">
          <span>{t.sharedNoticeBanner}</span>
          <button
            type="button"
            onClick={() => setSharedNotice(false)}
            className="p-1 text-[#174A2E] cursor-pointer"
            aria-label={t.closeBtn}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 pb-24 md:pb-10">
        {booting ? (
          <div className="max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#4A5950]">
            Agri Future AI...
          </div>
        ) : showAuthScreen ? (
          <AuthScreen
            language={language}
            onLanguageChange={handleLanguageChange}
            t={t}
            onSuccess={handleAuthSuccess}
            onBack={() => setShowAuthScreen(false)}
          />
        ) : showLanding ? (
          <LandingHome
            language={language}
            onLanguageChange={handleLanguageChange}
            t={t}
            onStartAuth={() => setShowAuthScreen(true)}
            onBrowseSeeds={() => setActiveTab('seeds')}
          />
        ) : activeTab === 'seeds' ? (
          <SeedPricesView
            language={language}
            t={t}
            onCheckLivePrice={(q) => {
              setMode('seed_price');
              submitQuestion(q, 'seed_price');
            }}
          />
        ) : activeTab === 'history' && farmer ? (
          <HistoryView
            history={history}
            t={t}
            speakingId={speakingId}
            loadingAudioId={loadingAudioId}
            onOpen={(entry) => {
              setActiveEntry(entry);
              setActiveTab('ask');
            }}
            onDelete={handleDeleteHistory}
            onToggleSpeak={handleToggleSpeak}
            onStartAsking={() => setActiveTab('ask')}
          />
        ) : activeTab === 'account' && farmer && quota ? (
          <AccountView
            farmer={farmer}
            quota={quota}
            t={t}
            onUpdated={(updatedFarmer, nextQuota) => {
              setFarmer(updatedFarmer);
              setQuota(nextQuota);
              setLanguage(updatedFarmer.language);
            }}
            onLogout={handleLogout}
          />
        ) : (
          /* Signed-in Ask AI Workspace */
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-6">
            {/* Workspace Toolbar: Language + Daily Quota + Install */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 p-1 bg-[#EAEFE7] rounded-lg">
                {(['en', 'hi', 'hinglish'] as LanguageCode[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleLanguageChange(code)}
                    className={`min-h-[38px] px-3 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      language === code
                        ? 'bg-white text-[#17211B] shadow-sm'
                        : 'text-[#4A5950] hover:text-[#17211B]'
                    }`}
                  >
                    {LANGUAGE_LABELS[code]}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4">
                {quota && (
                  <span className="text-xs sm:text-sm font-semibold tabular-nums text-[#1B5E3A]">
                    {t.quotaLabel(quota.used)}
                  </span>
                )}
                <div className="hidden sm:block">
                  <PWAInstallButton t={t} />
                </div>
              </div>
            </div>

            {/* Question Composer Card (supports drag & drop + clipboard paste) */}
            <form
              onSubmit={handleAskFormSubmit}
              className="space-y-4"
            >
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`rounded-2xl bg-white border transition-colors p-4 sm:p-5 space-y-4 ${
                  isDragging ? 'border-[#1B5E3A] bg-[#F4F8F5]' : 'border-[#D9DFD5]'
                }`}
              >
                {/* Mode Toggle */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-1 p-1 bg-[#F1F4EE] rounded-lg">
                    <button
                      type="button"
                      onClick={() => setMode('doubt')}
                      className={`min-h-[38px] px-3.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        mode === 'doubt' ? 'bg-white text-[#17211B] shadow-sm' : 'text-[#4A5950] hover:text-[#17211B]'
                      }`}
                    >
                      {t.modeDoubt}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMode('seed_price')}
                      className={`min-h-[38px] px-3.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        mode === 'seed_price' ? 'bg-white text-[#17211B] shadow-sm' : 'text-[#4A5950] hover:text-[#17211B]'
                      }`}
                    >
                      {t.modeSeed}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setVoiceOpen(true)}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg bg-[#EBF3EE] text-[#1B5E3A] hover:bg-[#DCEBE1] text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Mic className="w-4 h-4 shrink-0" />
                    <span>{t.voiceBtn}</span>
                  </button>
                </div>

                {/* Attached Photo Preview */}
                {attachedImage && (
                  <div className="flex items-center gap-3.5 p-2.5 rounded-xl bg-[#F8F9F6] border border-[#E2E6DE]">
                    <img
                      src={attachedImage.previewUrl}
                      alt="Attached crop or seed photo"
                      className="w-16 h-16 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-[#17211B] truncate">
                        {attachedImage.name}
                      </p>
                      <p className="text-xs text-[#4A5950]">
                        {t.photoAttachedFrom[attachedImage.source]}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAttachedImage(null)}
                      className="min-h-[40px] px-3 rounded-lg text-xs font-semibold text-[#8E2F22] hover:bg-[#FDF2F0] cursor-pointer"
                    >
                      {t.removePhoto}
                    </button>
                  </div>
                )}

                <textarea
                  ref={composerRef}
                  rows={3}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={mode === 'seed_price' ? t.seedPlaceholder : t.askPlaceholder}
                  className="w-full resize-none bg-transparent text-[15px] sm:text-base leading-relaxed text-[#17211B] placeholder:text-[#6B7A71] focus:outline-none"
                />

                {/* Action Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E8ECE5]">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => cameraInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-[#D4DAD0] text-xs sm:text-sm font-medium text-[#17211B] hover:bg-[#F1F4EE] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Camera className="w-4 h-4 shrink-0" />
                      <span>{t.cameraBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => galleryInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-[#D4DAD0] text-xs sm:text-sm font-medium text-[#17211B] hover:bg-[#F1F4EE] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4 shrink-0" />
                      <span>{t.galleryBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setUrlError('');
                        setShowUrlModal(true);
                      }}
                      className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 rounded-lg border border-[#D4DAD0] text-xs sm:text-sm font-medium text-[#17211B] hover:bg-[#F1F4EE] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Link2 className="w-4 h-4 shrink-0" />
                      <span>{t.chromeLinkBtn}</span>
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={asking || (!question.trim() && !attachedImage)}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14482C] transition-colors disabled:opacity-50 whitespace-nowrap w-full sm:w-auto cursor-pointer"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>{asking ? t.asking : t.askSubmit}</span>
                  </button>
                </div>

                <p className="text-xs text-[#607067]">{t.pasteHint}</p>
              </div>
            </form>

            {askError && (
              <div className="rounded-xl bg-[#FDF2F0] border border-[#ECC6C0] px-4 py-3 text-sm text-[#8E2F22]">
                {askError}
              </div>
            )}

            {/* Answer Display or Helpful Starting Prompts */}
            {activeEntry ? (
              <article className="rounded-2xl bg-white border border-[#E2E6DE] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#E8ECE5]">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5950]">
                      <span>{activeEntry.mode === 'seed_price' ? t.modeSeed : t.modeDoubt}</span>
                      <span aria-hidden="true">·</span>
                      <span>{LANGUAGE_LABELS[activeEntry.language]}</span>
                    </div>
                    <h2 className="font-display text-lg font-semibold text-[#17211B] leading-snug">
                      {activeEntry.question}
                    </h2>
                  </div>

                  <button
                    type="button"
                    disabled={loadingAudioId === activeEntry.id}
                    onClick={() => handleToggleSpeak(activeEntry)}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#1B5E3A] text-[#1B5E3A] hover:bg-[#EBF3EE] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
                  >
                    {speakingId === activeEntry.id ? (
                      <VolumeX className="w-4 h-4 shrink-0" />
                    ) : (
                      <Volume2 className="w-4 h-4 shrink-0" />
                    )}
                    <span>
                      {loadingAudioId === activeEntry.id
                        ? t.loadingAudio
                        : speakingId === activeEntry.id
                        ? t.stopAudioBtn
                        : t.listenBtn}
                    </span>
                  </button>
                </div>

                {activeEntry.imagePreview && (
                  <img
                    src={activeEntry.imagePreview}
                    alt="Question photo"
                    className="max-h-56 rounded-xl object-cover border border-[#E2E6DE]"
                  />
                )}

                <MarkdownAnswer content={activeEntry.answer} />

                {activeEntry.sources.length > 0 && (
                  <div className="pt-4 border-t border-[#E8ECE5] space-y-2">
                    <p className="text-xs font-semibold text-[#4A5950]">{t.sourcesHeading}</p>
                    <ul className="space-y-1.5">
                      {activeEntry.sources.map((src, i) => (
                        <li key={i}>
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-[#1B5E3A] hover:underline break-all"
                          >
                            <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            <span>{src.title || src.url}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </article>
            ) : (
              <section className="space-y-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#17211B]">
                    {t.emptyAskTitle}
                  </h2>
                  <p className="text-sm text-[#4A5950]">{t.emptyAskSubtitle}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {t.quickPrompts.map((promptText, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setQuestion(promptText);
                        composerRef.current?.focus();
                      }}
                      className="text-left p-4 rounded-xl bg-white border border-[#E2E6DE] hover:border-[#1B5E3A] transition-colors text-sm text-[#243029] leading-relaxed cursor-pointer"
                    >
                      {promptText}
                    </button>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </main>

      {/* Mobile Fixed Bottom Thumb Navigation Bar */}
      <nav
        aria-label="Primary"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#E2E6DE] pb-safe"
      >
        <div className="grid grid-cols-4 h-[58px]">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id && !showAuthScreen;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleTabSelect(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer ${
                  isActive ? 'text-[#1B5E3A]' : 'text-[#5A6A60]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Import Image from Chrome Link Modal */}
      {showUrlModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={t.urlModalTitle}
            className="w-full max-w-md rounded-2xl bg-white border border-[#E2E6DE] p-6"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-display text-lg font-semibold text-[#17211B]">
                {t.urlModalTitle}
              </h3>
              <button
                type="button"
                onClick={() => setShowUrlModal(false)}
                aria-label={t.cancelBtn}
                className="min-w-[40px] min-h-[40px] -mr-2 -mt-2 flex items-center justify-center rounded-lg text-[#4A5950] hover:bg-[#F1F4EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[#4A5950] leading-relaxed">{t.urlModalHint}</p>

            <form onSubmit={handleUrlImport} className="mt-4 space-y-4">
              <input
                type="url"
                required
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder={t.urlPlaceholder}
                className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#D4DAD0] text-sm text-[#17211B] focus:border-[#1B5E3A] focus:outline-none"
              />
              {urlError && (
                <p className="text-xs text-[#8E2F22]">{urlError}</p>
              )}
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowUrlModal(false)}
                  className="min-h-[44px] px-4 rounded-lg border border-[#D4DAD0] text-sm font-medium text-[#17211B] hover:bg-[#F1F4EE] cursor-pointer"
                >
                  {t.cancelBtn}
                </button>
                <button
                  type="submit"
                  disabled={urlLoading}
                  className="min-h-[44px] px-5 rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14482C] disabled:opacity-60 cursor-pointer"
                >
                  {urlLoading ? '...' : t.importBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Voice Assistant Modal */}
      {farmer && quota && (
        <VoiceAssistantModal
          open={voiceOpen}
          onClose={() => setVoiceOpen(false)}
          language={language}
          mode={mode}
          attachedImage={attachedImage}
          quota={quota}
          t={t}
          onAnswered={(entry, nextQuota) => {
            setActiveEntry(entry);
            setQuota(nextQuota);
            setHistory((prev) => [entry, ...prev]);
            setAttachedImage(null);
          }}
        />
      )}
    </div>
  );
}
