export type LanguageCode = 'en' | 'hi' | 'hinglish';
export type AskMode = 'doubt' | 'seed_price';
export type AppTab = 'ask' | 'seeds' | 'history' | 'account';

export interface FarmerProfile {
  id: string;
  name: string;
  identifier: string;
  state: string;
  language: LanguageCode;
  createdAt: string;
}

export interface QuotaInfo {
  dateIST: string;
  used: number;
  limit: number | null;
  remaining: number | null;
  unlimited: boolean;
  resetsAtISO: string;
}

export interface GroundingSource {
  url: string;
  title?: string;
}

export interface HistoryEntry {
  id: string;
  farmerId: string;
  mode: AskMode;
  language: LanguageCode;
  question: string;
  answer: string;
  sources: GroundingSource[];
  hasImage: boolean;
  imagePreview?: string;
  createdAt: string;
}

export interface AttachedImage {
  base64: string;
  mimeType: string;
  dataUrl: string;
  previewUrl: string;
  name: string;
  source: 'camera' | 'gallery' | 'share' | 'paste' | 'drop' | 'url';
}

export interface SeedCatalogItem {
  id: string;
  name: Record<LanguageCode, string>;
  season: Record<LanguageCode, string>;
  seedRate: Record<LanguageCode, string>;
  query: Record<LanguageCode, string>;
  category: 'cereal' | 'oilseed' | 'pulse' | 'cash' | 'vegetable';
}
