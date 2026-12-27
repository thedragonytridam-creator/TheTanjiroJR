import type { AskMode, FarmerProfile, HistoryEntry, LanguageCode, QuotaInfo } from '../types';

const TOKEN_STORAGE_KEY = 'kisansathi_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(path, { ...options, headers });
  const text = await res.text();
  let data: Record<string, unknown> = {};
  if (text) {
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { error: text };
    }
  }

  if (!res.ok) {
    const err = new Error(typeof data.error === 'string' ? data.error : `Request failed (${res.status})`) as Error & {
      status?: number;
      code?: string;
      quota?: QuotaInfo;
    };
    err.status = res.status;
    if (typeof data.code === 'string') err.code = data.code;
    if (data.quota) err.quota = data.quota as QuotaInfo;
    throw err;
  }

  return data as T;
}

export interface AuthResponse {
  token: string;
  farmer: FarmerProfile;
  quota: QuotaInfo;
}

export function registerFarmer(payload: {
  name: string;
  identifier: string;
  password: string;
  state: string;
  language: LanguageCode;
}) {
  return apiRequest<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginFarmer(payload: { identifier: string; password: string }) {
  return apiRequest<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutFarmer() {
  return apiRequest<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
}

export function fetchMe() {
  return apiRequest<{ farmer: FarmerProfile; quota: QuotaInfo }>('/api/auth/me');
}

export function updatePreferences(payload: {
  language?: LanguageCode;
  name?: string;
  state?: string;
}) {
  return apiRequest<{ farmer: FarmerProfile; quota: QuotaInfo }>('/api/auth/preferences', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function fetchHistory() {
  return apiRequest<{ history: HistoryEntry[]; quota: QuotaInfo }>('/api/history');
}

export function deleteHistoryItem(id: string) {
  return apiRequest<{ ok: boolean }>(`/api/history/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function importImageFromUrl(url: string) {
  return apiRequest<{ base64: string; mimeType: string; dataUrl: string }>('/api/fetch-image', {
    method: 'POST',
    body: JSON.stringify({ url }),
  });
}

export function askKisanSathi(payload: {
  question: string;
  mode: AskMode;
  language: LanguageCode;
  imageBase64?: string;
  imageMimeType?: string;
  imagePreview?: string;
}) {
  return apiRequest<{ entry: HistoryEntry; quota: QuotaInfo }>('/api/ask', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function transcribeVoice(payload: {
  audioBase64: string;
  mimeType: string;
  language: LanguageCode;
}) {
  return apiRequest<{ transcript: string }>('/api/voice/transcribe', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function synthesizeSpeech(payload: { text: string; language: LanguageCode }) {
  return apiRequest<{ audioBase64: string; mimeType: string }>('/api/voice/tts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
