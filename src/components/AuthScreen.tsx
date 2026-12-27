import { useState, type FormEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { FarmerProfile, LanguageCode, QuotaInfo } from '../types';
import { LANGUAGE_LABELS, type UIStrings } from '../i18n';
import { INDIAN_STATES } from '../seedCatalog';
import { loginFarmer, registerFarmer, setStoredToken } from '../utils/api';

const HERO_IMG = '/src/assets/images/hero_indian_farm_1798385118467.jpg';

interface AuthScreenProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  t: UIStrings;
  onSuccess: (farmer: FarmerProfile, quota: QuotaInfo) => void;
  onBack?: () => void;
}

export function AuthScreen({ language, onLanguageChange, t, onSuccess, onBack }: AuthScreenProps) {
  const [authTab, setAuthTab] = useState<'login' | 'register'>('register');
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [state, setState] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data =
        authTab === 'register'
          ? await registerFarmer({ name, identifier, password, state, language })
          : await loginFarmer({ identifier, password });
      setStoredToken(data.token);
      onSuccess(data.farmer, data.quota);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-4 inline-flex items-center gap-2 min-h-[40px] px-2 -ml-2 text-sm font-medium text-[#4A5950] hover:text-[#17211B] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t.navAsk}</span>
        </button>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 rounded-2xl overflow-hidden bg-white border border-[#E2E6DE] items-stretch">
        <div className="lg:col-span-5 relative hidden lg:block min-h-[540px] bg-[#1B5E3A]">
          <img
            src={HERO_IMG}
            alt="Green wheat field in morning sunlight"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex flex-col justify-end p-8">
            <h2 className="font-display text-2xl font-semibold text-white leading-snug">
              {t.heroTitle}
            </h2>
            <p className="mt-2 text-sm text-white/85 leading-relaxed">{t.freeNote}</p>
          </div>
        </div>

        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#17211B]">
                {t.authWelcomeTitle}
              </h1>
              <p className="mt-1.5 text-sm text-[#4A5950] max-w-md">{t.authWelcomeSub}</p>
            </div>
          </div>

          {/* Language Selector */}
          <div className="mb-6 flex items-center gap-1 p-1 bg-[#F1F4EE] rounded-lg w-fit">
            {(['en', 'hi', 'hinglish'] as LanguageCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onLanguageChange(code)}
                className={`min-h-[38px] px-3.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === code
                    ? 'bg-white text-[#17211B] shadow-sm'
                    : 'text-[#4A5950] hover:text-[#17211B]'
                }`}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            ))}
          </div>

          {/* Login / Register Toggle */}
          <div className="flex items-center gap-6 border-b border-[#E2E6DE] mb-6">
            <button
              type="button"
              onClick={() => {
                setAuthTab('register');
                setError('');
              }}
              className={`min-h-[44px] pb-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                authTab === 'register'
                  ? 'border-[#1B5E3A] text-[#1B5E3A]'
                  : 'border-transparent text-[#4A5950] hover:text-[#17211B]'
              }`}
            >
              {t.authRegisterTab}
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthTab('login');
                setError('');
              }}
              className={`min-h-[44px] pb-2 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                authTab === 'login'
                  ? 'border-[#1B5E3A] text-[#1B5E3A]'
                  : 'border-transparent text-[#4A5950] hover:text-[#17211B]'
              }`}
            >
              {t.authLoginTab}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 max-w-md">
            {authTab === 'register' && (
              <div>
                <label className="block text-sm font-medium text-[#17211B] mb-1.5" htmlFor="farmer-name">
                  {t.nameLabel}
                </label>
                <input
                  id="farmer-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#D4DAD0] bg-white text-[15px] text-[#17211B] focus:border-[#1B5E3A] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-[#17211B] mb-1.5" htmlFor="farmer-id">
                {t.identifierLabel}
              </label>
              <input
                id="farmer-id"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={t.identifierPlaceholder}
                autoComplete="username"
                className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#D4DAD0] bg-white text-[15px] text-[#17211B] focus:border-[#1B5E3A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-[#17211B] mb-1.5" htmlFor="farmer-pw">
                {t.passwordLabel}
              </label>
              <input
                id="farmer-pw"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                autoComplete={authTab === 'register' ? 'new-password' : 'current-password'}
                className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#D4DAD0] bg-white text-[15px] text-[#17211B] focus:border-[#1B5E3A] focus:outline-none"
              />
            </div>

            {authTab === 'register' && (
              <div>
                <label className="block text-sm font-medium text-[#17211B] mb-1.5" htmlFor="farmer-state">
                  {t.stateLabel}
                </label>
                <select
                  id="farmer-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#D4DAD0] bg-white text-[15px] text-[#17211B] focus:border-[#1B5E3A] focus:outline-none"
                >
                  <option value="">{t.statePlaceholder}</option>
                  {INDIAN_STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-[#FDF2F0] border border-[#ECC6C0] px-3.5 py-2.5 text-sm text-[#8E2F22]">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full min-h-[48px] rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14482C] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting ? '...' : authTab === 'register' ? t.createAccountBtn : t.loginBtn}
            </button>

            <p className="text-xs text-[#4A5950]">{t.freeNote}</p>
          </form>
        </div>
      </div>
    </div>
  );
}
