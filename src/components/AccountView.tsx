import { useState, type FormEvent } from 'react';
import { LogOut } from 'lucide-react';
import type { FarmerProfile, LanguageCode, QuotaInfo } from '../types';
import { LANGUAGE_LABELS, type UIStrings } from '../i18n';
import { INDIAN_STATES } from '../seedCatalog';
import { updatePreferences } from '../utils/api';
import { PWAInstallButton } from './PWAInstallButton';

interface AccountViewProps {
  farmer: FarmerProfile;
  quota: QuotaInfo;
  t: UIStrings;
  onUpdated: (farmer: FarmerProfile, quota: QuotaInfo) => void;
  onLogout: () => void;
}

export function AccountView({ farmer, quota, t, onUpdated, onLogout }: AccountViewProps) {
  const [name, setName] = useState(farmer.name);
  const [state, setState] = useState(farmer.state);
  const [language, setLanguage] = useState<LanguageCode>(farmer.language);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    setError('');
    try {
      const data = await updatePreferences({ name, state, language });
      onUpdated(data.farmer, data.quota);
      setMessage(t.savedMsg);
    } catch (err) {
      setError(err instanceof Error ? err.message : t.errorGeneric);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#17211B]">
            {t.accountTitle}
          </h1>
          <p className="mt-1 text-sm text-[#4A5950]">{farmer.identifier}</p>
        </div>
        <PWAInstallButton t={t} />
      </div>

      {/* Unlimited Free Questions Card */}
      <section className="rounded-2xl bg-white border border-[#E2E6DE] p-5 sm:p-6 space-y-2.5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="font-display text-lg font-semibold text-[#17211B]">
            {t.dailyUsageTitle}
          </h2>
          <span className="text-sm font-semibold text-[#1B5E3A] tabular-nums">
            {quota.used}
          </span>
        </div>
        <p className="text-xs sm:text-sm text-[#4A5950] leading-relaxed">
          {t.dailyUsageNote}
        </p>
      </section>

      {/* Profile Preferences Form */}
      <form onSubmit={handleSave} className="rounded-2xl bg-white border border-[#E2E6DE] p-5 sm:p-6 space-y-5">
        <div>
          <label className="block text-sm font-medium text-[#17211B] mb-2">
            {t.languageLabel}
          </label>
          <div className="flex items-center gap-1 p-1 bg-[#F1F4EE] rounded-lg w-fit">
            {(['en', 'hi', 'hinglish'] as LanguageCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLanguage(code)}
                className={`min-h-[40px] px-4 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  language === code
                    ? 'bg-white text-[#17211B] shadow-sm'
                    : 'text-[#4A5950] hover:text-[#17211B]'
                }`}
              >
                {LANGUAGE_LABELS[code]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="acc-name" className="block text-sm font-medium text-[#17211B] mb-1.5">
              {t.nameLabel}
            </label>
            <input
              id="acc-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-lg border border-[#D4DAD0] bg-white text-[15px] text-[#17211B] focus:border-[#1B5E3A] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="acc-state" className="block text-sm font-medium text-[#17211B] mb-1.5">
              {t.stateLabel}
            </label>
            <select
              id="acc-state"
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
        </div>

        {message && <p className="text-sm font-medium text-[#1B5E3A]">{message}</p>}
        {error && <p className="text-sm font-medium text-[#8E2F22]">{error}</p>}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E8ECE5]">
          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] px-6 rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14482C] transition-colors disabled:opacity-60 cursor-pointer"
          >
            {saving ? '...' : t.saveChanges}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-[#E2E6DE] text-sm font-semibold text-[#8E2F22] hover:bg-[#FDF2F0] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t.signOutBtn}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
