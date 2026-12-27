import { LANGUAGE_LABELS, type UIStrings } from '../i18n';
import type { LanguageCode } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

const HERO_IMG = '/src/assets/images/hero_indian_farm_1798385118467.jpg';
const LEAF_IMG = '/src/assets/images/crop_leaf_closeup_1798385120229.jpg';
const SEEDS_IMG = '/src/assets/images/seeds_harvest_display_1798385118494.jpg';
const MARKET_IMG = '/src/assets/images/seed_market_sacks_1798385120217.jpg';

interface LandingHomeProps {
  language: LanguageCode;
  onLanguageChange: (lang: LanguageCode) => void;
  t: UIStrings;
  onStartAuth: () => void;
  onBrowseSeeds: () => void;
}

export function LandingHome({
  language,
  onLanguageChange,
  t,
  onStartAuth,
  onBrowseSeeds,
}: LandingHomeProps) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-14 sm:space-y-20">
      {/* Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-center">
          <div className="mb-5 flex items-center gap-1 p-1 bg-[#EAEFE7] rounded-lg w-fit">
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

          <h1
            className="font-display font-bold text-[#17211B] leading-[1.12] tracking-tight"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
          >
            {t.heroTitle}
          </h1>

          <p className="mt-4 text-[16px] leading-relaxed text-[#4A5950] max-w-xl">
            {t.heroSubtitle}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartAuth}
              className="min-h-[48px] px-6 rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14482C] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.heroPrimaryCta}
            </button>
            <button
              type="button"
              onClick={onBrowseSeeds}
              className="min-h-[48px] px-6 rounded-lg border border-[#CFD6CA] bg-white text-[#17211B] text-sm font-semibold hover:bg-[#F1F4EE] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.heroSecondaryCta}
            </button>
            <PWAInstallButton t={t} />
          </div>

          <p className="mt-4 text-xs sm:text-sm text-[#4A5950]">{t.freeNote}</p>
        </div>

        <div className="lg:col-span-6">
          <div className="relative h-64 sm:h-80 lg:h-full lg:min-h-[380px] rounded-2xl overflow-hidden bg-[#1B5E3A]/10">
            <img
              src={HERO_IMG}
              alt="Lush green Indian wheat field at golden morning light"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Three Key Capabilities */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[#E2E6DE]">
        <article className="space-y-3">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#EAEFE7]">
            <img
              src={LEAF_IMG}
              alt="Macro view of green crop leaves with morning dew"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="font-display text-lg font-semibold text-[#17211B]">{t.featurePhotoTitle}</h2>
          <p className="text-sm leading-relaxed text-[#4A5950]">{t.featurePhotoDesc}</p>
        </article>

        <article className="space-y-3">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#EAEFE7]">
            <img
              src={SEEDS_IMG}
              alt="Wheat, mustard, soybean, and chickpea seeds in terracotta bowls"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="font-display text-lg font-semibold text-[#17211B]">{t.featureVoiceTitle}</h2>
          <p className="text-sm leading-relaxed text-[#4A5950]">{t.featureVoiceDesc}</p>
        </article>

        <article className="space-y-3">
          <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#EAEFE7]">
            <img
              src={MARKET_IMG}
              alt="Open jute sacks filled with fresh grains and seeds at an Indian grain market"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <h2 className="font-display text-lg font-semibold text-[#17211B]">{t.featureSeedTitle}</h2>
          <p className="text-sm leading-relaxed text-[#4A5950]">{t.featureSeedDesc}</p>
        </article>
      </section>

      {/* Chrome / Any App Share Guide */}
      <section className="rounded-2xl bg-white border border-[#E2E6DE] p-6 sm:p-8">
        <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#17211B]">
          {t.howToShareTitle}
        </h2>
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
          {t.howToShareSteps.map((step, idx) => (
            <div key={idx} className="space-y-1.5">
              <p className="text-sm font-semibold text-[#1B5E3A] tabular-nums">0{idx + 1}.</p>
              <p className="text-sm leading-relaxed text-[#4A5950]">{step}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
