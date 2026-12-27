import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { SEED_CATALOG } from '../seedCatalog';
import type { LanguageCode, SeedCatalogItem } from '../types';
import type { UIStrings } from '../i18n';

const MARKET_IMG = '/src/assets/images/seed_market_sacks_1798385120217.jpg';

type CategoryFilter = 'all' | SeedCatalogItem['category'];

const CATEGORY_LABELS: Record<LanguageCode, Record<CategoryFilter, string>> = {
  en: { all: 'All', cereal: 'Cereals', oilseed: 'Oilseeds', pulse: 'Pulses', cash: 'Cash Crops', vegetable: 'Vegetables' },
  hi: { all: 'सभी', cereal: 'अनाज', oilseed: 'तिलहन', pulse: 'दालें', cash: 'नकदी फसल', vegetable: 'सब्ज़ियाँ' },
  hinglish: { all: 'Sabhi', cereal: 'Anaj', oilseed: 'Tilhan', pulse: 'Dal', cash: 'Cash Crop', vegetable: 'Sabzi' },
};

interface SeedPricesViewProps {
  language: LanguageCode;
  t: UIStrings;
  onCheckLivePrice: (query: string) => void;
}

export function SeedPricesView({ language, t, onCheckLivePrice }: SeedPricesViewProps) {
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [customSeed, setCustomSeed] = useState('');

  const filtered = filter === 'all' ? SEED_CATALOG : SEED_CATALOG.filter((s) => s.category === filter);

  const handleCustomSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = customSeed.trim();
    if (!cleaned) return;
    onCheckLivePrice(cleaned);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center">
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#17211B]">
            {t.seedsTitle}
          </h1>
          <p className="mt-2 text-[15px] leading-relaxed text-[#4A5950] max-w-xl">
            {t.seedsSubtitle}
          </p>

          <form onSubmit={handleCustomSubmit} className="mt-5 flex flex-col sm:flex-row gap-2.5 max-w-xl">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6B7A71] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={customSeed}
                onChange={(e) => setCustomSeed(e.target.value)}
                placeholder={t.seedsCustomPlaceholder}
                aria-label={t.seedsCustomTitle}
                className="w-full min-h-[46px] pl-10 pr-3.5 rounded-lg border border-[#CFD6CA] bg-white text-sm text-[#17211B] focus:border-[#1B5E3A] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={!customSeed.trim()}
              className="min-h-[46px] px-5 rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold hover:bg-[#14482C] transition-colors disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.checkPriceBtn}
            </button>
          </form>

          <p className="mt-3 text-xs text-[#4A5950]">{t.seedsDisclaimer}</p>
        </div>

        <div className="lg:col-span-5">
          <div className="h-44 sm:h-52 lg:h-full rounded-2xl overflow-hidden bg-[#EAEFE7]">
            <img
              src={MARKET_IMG}
              alt="Sacks of grains and seeds at a local agricultural market"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-1 p-1 bg-[#EAEFE7] rounded-lg overflow-x-auto w-fit max-w-full">
        {(['all', 'cereal', 'oilseed', 'pulse', 'cash', 'vegetable'] as CategoryFilter[]).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`min-h-[38px] px-3.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              filter === cat ? 'bg-white text-[#17211B] shadow-sm' : 'text-[#4A5950] hover:text-[#17211B]'
            }`}
          >
            {CATEGORY_LABELS[language][cat]}
          </button>
        ))}
      </div>

      {/* Clean Hairline Rows / Grid */}
      <div className="bg-white rounded-2xl border border-[#E2E6DE] divide-y divide-[#E8ECE5]">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 hover:bg-[#FAFBF8] transition-colors"
          >
            <div className="min-w-0">
              <h2 className="font-display text-lg font-semibold text-[#17211B]">
                {item.name[language]}
              </h2>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#4A5950] tabular-nums">
                <span>
                  {t.seasonLabel}: {item.season[language]}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {t.rateLabel}: {item.seedRate[language]}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onCheckLivePrice(item.query[language])}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-lg border border-[#1B5E3A] text-[#1B5E3A] hover:bg-[#EBF3EE] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.checkPriceBtn}</span>
              <ArrowUpRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
