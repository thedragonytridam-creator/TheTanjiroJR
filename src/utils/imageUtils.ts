import type { AttachedImage } from '../types';

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode image.'));
    img.src = src;
  });
}

function resizeToDataUrl(img: HTMLImageElement, maxSide: number, quality: number): string {
  const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
  const width = Math.max(1, Math.round(img.width * ratio));
  const height = Math.max(1, Math.round(img.height * ratio));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not prepare image.');
  }
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

export async function processImageBlob(
  blob: Blob,
  name: string,
  source: AttachedImage['source']
): Promise<AttachedImage> {
  if (!blob.type.startsWith('image/')) {
    throw new Error('Please choose a valid photo (JPG, PNG, or WebP).');
  }
  const rawDataUrl = await readBlobAsDataUrl(blob);
  const img = await loadImageElement(rawDataUrl);

  // Compress nicely for fast mobile upload & reliable Gemini vision analysis
  const mainDataUrl = resizeToDataUrl(img, 1280, 0.84);
  const previewUrl = resizeToDataUrl(img, 360, 0.72);
  const base64 = mainDataUrl.split(',')[1] || '';

  return {
    base64,
    mimeType: 'image/jpeg',
    dataUrl: mainDataUrl,
    previewUrl,
    name: name || 'photo.jpg',
    source,
  };
}

export async function readSharedFromServiceWorker(): Promise<{
  image: AttachedImage | null;
  text: string;
} | null> {
  if (typeof window === 'undefined' || !('caches' in window)) return null;
  try {
    const cache = await caches.open('kisansathi-shared-v1');
    const imageResp = await cache.match('/shared-image');
    const metaResp = await cache.match('/shared-meta');

    if (!imageResp && !metaResp) return null;

    let image: AttachedImage | null = null;
    if (imageResp) {
      const blob = await imageResp.blob();
      const rawName = imageResp.headers.get('X-Shared-Name');
      const name = rawName ? decodeURIComponent(rawName) : 'shared-photo.jpg';
      if (blob.size > 0 && blob.type.startsWith('image/')) {
        image = await processImageBlob(blob, name, 'share');
      }
      await cache.delete('/shared-image');
    }

    let text = '';
    if (metaResp) {
      const meta = (await metaResp.json()) as { title?: string; text?: string; url?: string };
      text = [meta.title, meta.text, meta.url].filter(Boolean).join(' ').trim();
      await cache.delete('/shared-meta');
    }

    return { image, text };
  } catch {
    return null;
  }
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result);
      const comma = res.indexOf(',');
      resolve(comma >= 0 ? res.slice(comma + 1) : res);
    };
    reader.onerror = () => reject(new Error('Could not read audio clip.'));
    reader.readAsDataURL(blob);
  });
}
