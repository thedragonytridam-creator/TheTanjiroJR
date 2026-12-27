import 'dotenv/config';
import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_AUDIO_BYTES = 8 * 1024 * 1024;
const MAX_HISTORY_PER_FARMER = 60;
const STORE_DIR = path.join(__dirname, '.data');
const STORE_FILE = path.join(STORE_DIR, 'kisansathi-store.json');

type LanguageCode = 'en' | 'hi' | 'hinglish';
type AskMode = 'doubt' | 'seed_price';

interface FarmerRecord {
  id: string;
  name: string;
  identifier: string; // normalized email or phone
  state: string;
  language: LanguageCode;
  passwordSalt: string;
  passwordHash: string;
  dailyCounts: Record<string, number>; // keyed by YYYY-MM-DD (IST)
  createdAt: string;
}

interface SessionRecord {
  tokenHash: string;
  farmerId: string;
  createdAt: string;
  expiresAt: number;
}

interface GroundingSource {
  url: string;
  title?: string;
}

interface HistoryEntry {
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

interface StoreData {
  farmers: FarmerRecord[];
  sessions: SessionRecord[];
  history: HistoryEntry[];
}

// Shared Gemini client for general Q&A, vision, and search grounding
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Dedicated v1beta Gemini client for audio transcription and TTS
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

function loadStore(): StoreData {
  try {
    if (!fs.existsSync(STORE_DIR)) {
      fs.mkdirSync(STORE_DIR, { recursive: true });
    }
    if (!fs.existsSync(STORE_FILE)) {
      const initial: StoreData = { farmers: [], sessions: [], history: [] };
      fs.writeFileSync(STORE_FILE, JSON.stringify(initial, null, 2), 'utf8');
      return initial;
    }
    const raw = fs.readFileSync(STORE_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      farmers: Array.isArray(parsed.farmers) ? parsed.farmers : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return { farmers: [], sessions: [], history: [] };
  }
}

let store: StoreData = loadStore();

function saveStore() {
  if (!fs.existsSync(STORE_DIR)) {
    fs.mkdirSync(STORE_DIR, { recursive: true });
  }
  const tmpFile = `${STORE_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf8');
  fs.renameSync(tmpFile, STORE_FILE);
}

function getISTDateString(now = new Date()): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(now);
}

function getNextISTMidnightISO(now = new Date()): string {
  const istDate = getISTDateString(now);
  const [y, m, d] = istDate.split('-').map(Number);
  // 00:00 IST next day = 18:30 UTC of current IST date
  const nextMidnightUTC = Date.UTC(y, m - 1, d, 18, 30, 0);
  return new Date(nextMidnightUTC).toISOString();
}

function getQuotaInfo(farmer: FarmerRecord) {
  const dateIST = getISTDateString();
  const used = farmer.dailyCounts[dateIST] || 0;
  return {
    dateIST,
    used,
    limit: null,
    remaining: null,
    unlimited: true,
    resetsAtISO: getNextISTMidnightISO(),
  };
}

function toSafeFarmer(farmer: FarmerRecord) {
  return {
    id: farmer.id,
    name: farmer.name,
    identifier: farmer.identifier,
    state: farmer.state,
    language: farmer.language,
    createdAt: farmer.createdAt,
  };
}

function normalizeIdentifier(input: string): string {
  const trimmed = input.trim().toLowerCase();
  if (trimmed.includes('@')) {
    return trimmed;
  }
  return trimmed.replace(/[\s\-()]/g, '');
}

function hashPassword(password: string, salt?: string) {
  const actualSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, actualSalt, 64).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const stored = Buffer.from(storedHash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function createSession(farmerId: string): string {
  const now = Date.now();
  store.sessions = store.sessions.filter((s) => s.expiresAt > now);
  const token = crypto.randomBytes(32).toString('base64url');
  store.sessions.push({
    tokenHash: hashToken(token),
    farmerId,
    createdAt: new Date(now).toISOString(),
    expiresAt: now + 30 * 24 * 60 * 60 * 1000, // 30 days
  });
  saveStore();
  return token;
}

function getAuthenticatedFarmer(req: Request): FarmerRecord | null {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  const tokenHash = hashToken(token);
  const now = Date.now();
  const session = store.sessions.find((s) => s.tokenHash === tokenHash && s.expiresAt > now);
  if (!session) return null;
  return store.farmers.find((f) => f.id === session.farmerId) || null;
}

function sanitizeLanguage(lang: unknown): LanguageCode {
  if (lang === 'hi' || lang === 'hinglish' || lang === 'en') return lang;
  return 'en';
}

function sanitizeMime(mime: unknown): string | null {
  if (typeof mime !== 'string') return null;
  const clean = mime.split(';')[0].trim().toLowerCase();
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  return allowed.includes(clean) ? clean : null;
}

function sanitizeAudioMime(mime: unknown): string {
  if (typeof mime !== 'string') return 'audio/webm';
  const clean = mime.split(';')[0].trim().toLowerCase();
  const allowed = ['audio/webm', 'audio/mp4', 'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/m4a'];
  if (clean === 'audio/m4a') return 'audio/mp4';
  return allowed.includes(clean) ? clean : 'audio/webm';
}

function isPrivateOrBlockedIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    if (parts[0] === 10) return true;
    if (parts[0] === 127) return true;
    if (parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    if (parts[0] >= 224) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const low = ip.toLowerCase();
    if (low === '::1' || low === '::' || low.startsWith('fc') || low.startsWith('fd') || low.startsWith('fe80')) {
      return true;
    }
    if (low.startsWith('::ffff:')) {
      return isPrivateOrBlockedIp(low.slice(7));
    }
  }
  return false;
}

function buildSystemInstruction(language: LanguageCode, mode: AskMode, state: string): string {
  const languageDirective =
    language === 'hi'
      ? 'Respond strictly in clear, simple, everyday Hindi using Devanagari script. Avoid heavy Sanskrit jargon so any farmer can understand easily. Keep crop/seed names familiar.'
      : language === 'hinglish'
      ? 'Respond strictly in natural Hinglish (Hindi written in simple Roman/English letters mixed with everyday English farming terms like spray, seed, kg, acre, urea, mandi). Example: "Aapki fasal mein yellow rust ke lakshan dikh rahe hain..."'
      : 'Respond strictly in simple, friendly, easy-to-read English suitable for farmers.';

  const regionHint = state ? `The farmer is located in ${state}, India.` : 'The farmer is located in India.';

  const modeDirective =
    mode === 'seed_price'
      ? 'Focus on seed market value in India (approximate current price range in INR per kg, per packet, or per quintal), major reliable varieties, typical seed rate per acre, best sowing season, and practical buying checks (certified tag, germination %, avoiding fake packets). Clearly mention that exact local shop or mandi rates vary by district and brand.'
      : 'If the farmer shares a photo of a crop, leaf, pest, soil, or seed packet, identify what you see clearly, mention confidence honestly, give safe practical next steps (organic and chemical options with safe precautions), and if a seed or grain appears in the photo, briefly mention its typical market value range in India.';

  return [
    'You are Agri Future AI, a practical, respectful, and trustworthy AI farming helper.',
    regionHint,
    languageDirective,
    modeDirective,
    'Keep responses concise, structured with short clear headings and bullet points (max ~220 words unless needed), and practical for reading on a phone screen outdoors.',
    'Always include a brief safety reminder when mentioning pesticides or fertilizers (read label, protective gear, ask local Krishi Vigyan Kendra if unsure).',
    'Never invent fake phone numbers, fake prices, or fake website URLs.',
  ].join(' ');
}

function extractCitations(interaction: unknown): GroundingSource[] {
  const sources: GroundingSource[] = [];
  const seen = new Set<string>();
  const steps = (interaction as { steps?: Array<{ type?: string; content?: Array<{ type?: string; annotations?: Array<{ type?: string; url?: string; title?: string }> }> }> })?.steps ?? [];
  for (const step of steps) {
    if (step.type === 'model_output') {
      for (const block of step.content ?? []) {
        if (block.type === 'text') {
          for (const ann of block.annotations ?? []) {
            if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
              seen.add(ann.url);
              sources.push({ url: ann.url, title: ann.title });
            }
          }
        }
      }
    }
  }
  return sources.slice(0, 6);
}

function cleanTextForSpeech(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, '')
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[*_`#>|~]+/g, ' ')
    .replace(/^\s*[-•]\s*/gm, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .slice(0, 900);
}

function formatGeminiError(error: unknown): { status: number; message: string } {
  const raw = error instanceof Error ? error.message : String(error);
  const low = raw.toLowerCase();
  if (low.includes('api_key_invalid') || low.includes('permission_denied') || low.includes('403') || low.includes('api key')) {
    return { status: 500, message: 'AI service key is missing or invalid. Please check your app Settings > Secrets configuration.' };
  }
  if (low.includes('resource_exhausted') || low.includes('429')) {
    return { status: 429, message: 'The AI service is busy right now. Please wait a moment and try again.' };
  }
  return { status: 502, message: `Could not reach the AI service right now. (${raw.slice(0, 140)})` };
}

function shouldUseSearchGrounding(question: string, mode: AskMode): boolean {
  if (mode === 'seed_price') return true;
  return /\b(price|rate|cost|mandi|msp|market|value|kitne|bhav|daam|kimat|keemat|beej|seed|rupee|rs|₹)\b/i.test(question) ||
    /(भाव|दाम|कीमत|बीज|मंडी|रेट|मूल्य|रुपये)/.test(question);
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '12mb' }));

// Graceful fallback for Web Share Target if SW is not yet active
app.post('/share-target', (_req: Request, res: Response) => {
  res.redirect(303, '/?sharedNotice=1');
});

// ---- Auth endpoints ----
app.post('/api/auth/register', (req: Request, res: Response) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const rawIdentifier = typeof req.body?.identifier === 'string' ? req.body.identifier : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const state = typeof req.body?.state === 'string' ? req.body.state.trim().slice(0, 60) : '';
  const language = sanitizeLanguage(req.body?.language);

  const identifier = normalizeIdentifier(rawIdentifier);
  if (name.length < 2 || name.length > 60) {
    res.status(400).json({ error: 'Please enter a valid name (2–60 characters).' });
    return;
  }
  if (identifier.length < 5 || identifier.length > 100) {
    res.status(400).json({ error: 'Please enter a valid mobile number or email.' });
    return;
  }
  if (password.length < 6 || password.length > 100) {
    res.status(400).json({ error: 'Password must be at least 6 characters.' });
    return;
  }

  const exists = store.farmers.some((f) => f.identifier === identifier);
  if (exists) {
    res.status(409).json({ error: 'An account with this mobile number or email already exists. Please sign in.' });
    return;
  }

  const { salt, hash } = hashPassword(password);
  const farmer: FarmerRecord = {
    id: crypto.randomUUID(),
    name,
    identifier,
    state,
    language,
    passwordSalt: salt,
    passwordHash: hash,
    dailyCounts: {},
    createdAt: new Date().toISOString(),
  };

  store.farmers.push(farmer);
  saveStore();

  const token = createSession(farmer.id);
  res.status(201).json({
    token,
    farmer: toSafeFarmer(farmer),
    quota: getQuotaInfo(farmer),
  });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const rawIdentifier = typeof req.body?.identifier === 'string' ? req.body.identifier : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  const identifier = normalizeIdentifier(rawIdentifier);

  if (!identifier || !password) {
    res.status(400).json({ error: 'Please enter both mobile/email and password.' });
    return;
  }

  const farmer = store.farmers.find((f) => f.identifier === identifier);
  if (!farmer || !verifyPassword(password, farmer.passwordSalt, farmer.passwordHash)) {
    res.status(401).json({ error: 'Incorrect mobile/email or password.' });
    return;
  }

  const token = createSession(farmer.id);
  res.json({
    token,
    farmer: toSafeFarmer(farmer),
    quota: getQuotaInfo(farmer),
  });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const tokenHash = hashToken(authHeader.slice(7).trim());
    store.sessions = store.sessions.filter((s) => s.tokenHash !== tokenHash);
    saveStore();
  }
  res.json({ ok: true });
});

app.get('/api/auth/me', (req: Request, res: Response) => {
  const farmer = getAuthenticatedFarmer(req);
  if (!farmer) {
    res.status(401).json({ error: 'Not signed in.' });
    return;
  }
  res.json({
    farmer: toSafeFarmer(farmer),
    quota: getQuotaInfo(farmer),
  });
});

app.patch('/api/auth/preferences', (req: Request, res: Response) => {
  const farmer = getAuthenticatedFarmer(req);
  if (!farmer) {
    res.status(401).json({ error: 'Please sign in first.' });
    return;
  }

  if (req.body?.language !== undefined) {
    farmer.language = sanitizeLanguage(req.body.language);
  }
  if (typeof req.body?.name === 'string') {
    const cleanName = req.body.name.trim();
    if (cleanName.length >= 2 && cleanName.length <= 60) {
      farmer.name = cleanName;
    }
  }
  if (typeof req.body?.state === 'string') {
    farmer.state = req.body.state.trim().slice(0, 60);
  }
  saveStore();

  res.json({
    farmer: toSafeFarmer(farmer),
    quota: getQuotaInfo(farmer),
  });
});

// ---- History endpoints ----
app.get('/api/history', (req: Request, res: Response) => {
  const farmer = getAuthenticatedFarmer(req);
  if (!farmer) {
    res.status(401).json({ error: 'Please sign in to view your history.' });
    return;
  }
  const items = store.history
    .filter((item) => item.farmerId === farmer.id)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .slice(0, 50);

  res.json({ history: items, quota: getQuotaInfo(farmer) });
});

app.delete('/api/history/:id', (req: Request, res: Response) => {
  const farmer = getAuthenticatedFarmer(req);
  if (!farmer) {
    res.status(401).json({ error: 'Please sign in first.' });
    return;
  }
  const entryId = String(req.params.id || '');
  const before = store.history.length;
  store.history = store.history.filter((h) => !(h.id === entryId && h.farmerId === farmer.id));
  if (store.history.length !== before) {
    saveStore();
  }
  res.json({ ok: true });
});

// ---- Secure image URL importer (for images copied from Chrome) ----
app.post('/api/fetch-image', async (req: Request, res: Response) => {
  const farmer = getAuthenticatedFarmer(req);
  if (!farmer) {
    res.status(401).json({ error: 'Please sign in to import an image.' });
    return;
  }

  const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  if (!rawUrl || rawUrl.length > 2048) {
    res.status(400).json({ error: 'Please paste a valid image link.' });
    return;
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    res.status(400).json({ error: 'That link does not look like a valid URL.' });
    return;
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    res.status(400).json({ error: 'Only http:// and https:// image links are supported.' });
    return;
  }

  if (parsed.hostname === 'localhost' || parsed.hostname.endsWith('.local')) {
    res.status(400).json({ error: 'Local or private network links are not allowed.' });
    return;
  }

  try {
    const resolved = await dns.lookup(parsed.hostname, { all: true });
    if (!resolved.length || resolved.some((entry) => isPrivateOrBlockedIp(entry.address))) {
      res.status(400).json({ error: 'That image link points to a restricted address.' });
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const upstream = await fetch(parsed.toString(), {
      signal: controller.signal,
      headers: { Accept: 'image/*' },
    });
    clearTimeout(timer);

    if (!upstream.ok) {
      res.status(400).json({ error: 'Could not download that image link. Try saving and uploading the photo instead.' });
      return;
    }

    const contentType = sanitizeMime(upstream.headers.get('content-type'));
    if (!contentType) {
      res.status(400).json({ error: 'That link did not return a supported image (JPG, PNG, or WebP).' });
      return;
    }

    const arrayBuffer = await upstream.arrayBuffer();
    if (arrayBuffer.byteLength === 0 || arrayBuffer.byteLength > MAX_IMAGE_BYTES) {
      res.status(400).json({ error: 'Image must be smaller than 5 MB.' });
      return;
    }

    const base64 = Buffer.from(arrayBuffer).toString('base64');
    res.json({
      base64,
      mimeType: contentType,
      dataUrl: `data:${contentType};base64,${base64}`,
    });
  } catch {
    res.status(400).json({ error: 'Could not load that link from Chrome. Try copying the image directly or downloading it first.' });
  }
});

// ---- Main AI Ask endpoint (text, photo, seed price grounding, quota-enforced) ----
app.post('/api/ask', async (req: Request, res: Response) => {
  const farmer = getAuthenticatedFarmer(req);
  if (!farmer) {
    res.status(401).json({ error: 'Please sign in to ask questions.' });
    return;
  }

  const question = typeof req.body?.question === 'string' ? req.body.question.trim().slice(0, 1200) : '';
  const mode: AskMode = req.body?.mode === 'seed_price' ? 'seed_price' : 'doubt';
  const language = sanitizeLanguage(req.body?.language ?? farmer.language);
  const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64.trim() : '';
  const imageMimeType = sanitizeMime(req.body?.imageMimeType);
  const imagePreview =
    typeof req.body?.imagePreview === 'string' &&
    req.body.imagePreview.startsWith('data:image/') &&
    req.body.imagePreview.length < 320000
      ? req.body.imagePreview
      : undefined;

  if (!question && !imageBase64) {
    res.status(400).json({ error: 'Please type/speak a question or attach a photo.' });
    return;
  }

  if (imageBase64) {
    if (!imageMimeType) {
      res.status(400).json({ error: 'Unsupported photo format. Use JPG, PNG, or WebP.' });
      return;
    }
    const approxBytes = Math.ceil((imageBase64.length * 3) / 4);
    if (approxBytes > MAX_IMAGE_BYTES) {
      res.status(400).json({ error: 'Photo is too large. Please keep it under 5 MB.' });
      return;
    }
  }

  const effectivePrompt =
    question ||
    (language === 'hi'
      ? 'कृपया इस फोटो को ध्यान से देखें। यदि यह फसल या पत्ती है तो समस्या और समाधान बताएं; यदि यह बीज या बीज का पैकेट है तो नाम और भारत में अनुमानित बाजार मूल्य बताएं।'
      : language === 'hinglish'
      ? 'Is photo ko dhyan se dekho. Agar yeh fasal ya patti hai to problem aur solution batao; agar yeh beej ya seed packet hai to naam aur India mein approximate market price batao.'
      : 'Please examine this photo carefully. If it shows a crop or leaf, explain any visible issue and practical steps. If it shows seeds or a seed packet, identify it and share its approximate market value in India.');

  const useSearch = shouldUseSearchGrounding(effectivePrompt, mode);

  try {
    const inputBlocks: Array<
      | { type: 'image'; mime_type: string; data: string }
      | { type: 'text'; text: string }
    > = [];

    if (imageBase64 && imageMimeType) {
      inputBlocks.push({
        type: 'image',
        mime_type: imageMimeType,
        data: imageBase64,
      });
    }
    inputBlocks.push({
      type: 'text',
      text: effectivePrompt,
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: imageBase64 ? inputBlocks : effectivePrompt,
      system_instruction: buildSystemInstruction(language, mode, farmer.state),
      ...(useSearch ? { tools: [{ type: 'google_search' as const }] } : {}),
      store: false,
    });

    const answer = (interaction.output_text || '').trim();
    if (!answer) {
      res.status(502).json({ error: 'The AI returned an empty response. Please try asking again.' });
      return;
    }

    const sources = useSearch ? extractCitations(interaction) : [];

    // Increment daily quota only after successful answer
    const todayIST = getISTDateString();
    farmer.dailyCounts[todayIST] = (farmer.dailyCounts[todayIST] || 0) + 1;
    farmer.language = language;

    const entry: HistoryEntry = {
      id: crypto.randomUUID(),
      farmerId: farmer.id,
      mode,
      language,
      question: effectivePrompt,
      answer,
      sources,
      hasImage: Boolean(imageBase64),
      imagePreview,
      createdAt: new Date().toISOString(),
    };

    store.history.unshift(entry);
    // Keep per-farmer history bounded
    const farmerEntries = store.history.filter((h) => h.farmerId === farmer.id);
    if (farmerEntries.length > MAX_HISTORY_PER_FARMER) {
      const keepIds = new Set(farmerEntries.slice(0, MAX_HISTORY_PER_FARMER).map((h) => h.id));
      store.history = store.history.filter((h) => h.farmerId !== farmer.id || keepIds.has(h.id));
    }
    saveStore();

    res.json({
      entry,
      quota: getQuotaInfo(farmer),
    });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---- Voice transcription (does NOT consume daily question limit) ----
app.post('/api/voice/transcribe', async (req: Request, res: Response) => {
  const farmer = getAuthenticatedFarmer(req);
  if (!farmer) {
    res.status(401).json({ error: 'Please sign in to use the voice assistant.' });
    return;
  }

  const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
  const mimeType = sanitizeAudioMime(req.body?.mimeType);
  const language = sanitizeLanguage(req.body?.language ?? farmer.language);

  if (!audioBase64) {
    res.status(400).json({ error: 'No audio recording was received.' });
    return;
  }
  const approxBytes = Math.ceil((audioBase64.length * 3) / 4);
  if (approxBytes > MAX_AUDIO_BYTES) {
    res.status(400).json({ error: 'Voice recording is too long. Please keep it under 60 seconds.' });
    return;
  }

  const transcribePrompt =
    language === 'hi'
      ? 'Transcribe this farmer voice question accurately in Hindi (Devanagari script). Output only the spoken words.'
      : language === 'hinglish'
      ? 'Transcribe this farmer voice question accurately in Hinglish (Hindi written in Roman/English letters). Output only the spoken words.'
      : 'Transcribe this farmer voice question accurately in English (or preserve Hindi farming terms clearly). Output only the spoken words.';

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: transcribePrompt,
        },
      ],
      store: false,
    });

    const transcript = (interaction.output_text || '').trim();
    if (!transcript) {
      res.status(422).json({ error: 'Could not hear any words clearly. Please speak closer to the mic and try again.' });
      return;
    }
    res.json({ transcript });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---- Text-to-Speech via Gemini TTS (WAV output) ----
app.post('/api/voice/tts', async (req: Request, res: Response) => {
  const farmer = getAuthenticatedFarmer(req);
  if (!farmer) {
    res.status(401).json({ error: 'Please sign in to listen to voice replies.' });
    return;
  }

  const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
  const language = sanitizeLanguage(req.body?.language ?? farmer.language);
  const cleaned = cleanTextForSpeech(rawText);

  if (!cleaned) {
    res.status(400).json({ error: 'Nothing to read aloud.' });
    return;
  }

  try {
    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: cleaned,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Warm, calm, clear, helpful Indian agricultural advisor speaking at a comfortable pace',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: language === 'hi' ? 'hi-IN' : 'en-IN',
            voice: 'Kore',
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'Voice reply could not be generated right now.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (error) {
    const formatted = formatGeminiError(error);
    res.status(formatted.status).json({ error: formatted.message });
  }
});

// ---- Global error handler ----
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Unexpected server error. Please try again.' });
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KisanSathi server running on http://localhost:${PORT}`);
  });
}

startServer();
