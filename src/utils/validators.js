/**
 * Input sanitization, media validation, client-side canvas compression,
 * Google Maps formatting, stale GPS labeling, and Safe-to-Share privacy redaction.
 */

export const MAX_RAW_MEDIA_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGE_WIDTH_PX = 1024;
export const IMAGE_JPEG_QUALITY = 0.8;

export const ALLOWED_IMAGE_MIME_TYPES = Object.freeze([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif'
]);

export const ALLOWED_AUDIO_MIME_TYPES = Object.freeze([
  'audio/webm',
  'audio/mp4',
  'audio/mpeg',
  'audio/mp3',
  'audio/ogg',
  'audio/wav',
  'audio/x-wav',
  'audio/aac'
]);

const OFFICIAL_SHORT_CODES = new Set([
  '112',
  '100',
  '101',
  '102',
  '108',
  '181',
  '1070',
  '1078',
  '1091',
  '1098',
  '1930'
]);

/**
 * Sanitize user-entered emergency text while preserving Hindi Devanagari and safe punctuation.
 */
export function sanitizeText(input, maxLength = 4000) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<\/?[^>]+(>|$)/g, '')
    .trim()
    .slice(0, maxLength);
}

/**
 * Validate uploaded file MIME type and size (max 10 MB raw).
 */
export function validateMediaFile(file, kind) {
  if (!file) {
    return { valid: false, error: 'No file selected.' };
  }

  const normalizedMime = String(file.type || '')
    .split(';')[0]
    .trim()
    .toLowerCase();

  const allowedList =
    kind === 'image' ? ALLOWED_IMAGE_MIME_TYPES : ALLOWED_AUDIO_MIME_TYPES;

  if (!normalizedMime || !allowedList.includes(normalizedMime)) {
    return {
      valid: false,
      error:
        kind === 'image'
          ? `Unsupported image type "${file.type || 'unknown'}". Allowed: JPEG, PNG, WebP, GIF.`
          : `Unsupported audio type "${file.type || 'unknown'}". Allowed: WebM, MP4, MP3, OGG, WAV, AAC.`
    };
  }

  if (typeof file.size !== 'number' || file.size <= 0) {
    return { valid: false, error: 'Uploaded file appears empty.' };
  }

  if (file.size > MAX_RAW_MEDIA_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(2);
    return {
      valid: false,
      error: `File is ${mb} MB, exceeding the 10 MB maximum upload limit.`
    };
  }

  return { valid: true, mimeType: normalizedMime, size: file.size };
}

/**
 * Compress an image file client-side on an HTML5 <canvas> (max 1024px width, JPEG 0.8 quality).
 */
export async function compressImageToCanvas(
  file,
  { maxWidth = MAX_IMAGE_WIDTH_PX, quality = IMAGE_JPEG_QUALITY } = {}
) {
  const check = validateMediaFile(file, 'image');
  if (!check.valid) {
    throw new Error(check.error);
  }

  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadHtmlImage(dataUrl);

  const naturalWidth = img.naturalWidth || img.width || maxWidth;
  const naturalHeight = img.naturalHeight || img.height || maxWidth;
  const scale = naturalWidth > maxWidth ? maxWidth / naturalWidth : 1;
  const targetWidth = Math.max(1, Math.round(naturalWidth * scale));
  const targetHeight = Math.max(1, Math.round(naturalHeight * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas 2D context unavailable for image compression.');
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
  const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
  const base64 = compressedDataUrl.split(',')[1] || '';

  return {
    dataUrl: compressedDataUrl,
    base64,
    mimeType: 'image/jpeg',
    originalSize: file.size,
    compressedSize: Math.round((base64.length * 3) / 4),
    width: targetWidth,
    height: targetHeight
  };
}

export function readFileAsDataUrl(fileOrBlob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read media file.'));
    reader.readAsDataURL(fileOrBlob);
  });
}

export async function blobToBase64(blob) {
  const dataUrl = await readFileAsDataUrl(blob);
  const commaIdx = dataUrl.indexOf(',');
  return commaIdx >= 0 ? dataUrl.slice(commaIdx + 1) : dataUrl;
}

function loadHtmlImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode uploaded image.'));
    img.src = src;
  });
}

/**
 * Detect best supported MediaRecorder audio MIME type (audio/webm vs audio/mp4 etc.).
 */
export function getSupportedAudioMimeType(mediaRecorderGlobal = globalThis.MediaRecorder) {
  if (!mediaRecorderGlobal || typeof mediaRecorderGlobal.isTypeSupported !== 'function') {
    return null;
  }

  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg'
  ];

  for (const candidate of candidates) {
    try {
      if (mediaRecorderGlobal.isTypeSupported(candidate)) {
        return candidate;
      }
    } catch {
      // Ignore unsupported candidate errors and continue probing
    }
  }
  return null;
}

/**
 * Build a validated Google Maps URL from latitude and longitude.
 */
export function buildGoogleMapsUrl(lat, lng) {
  const parsedLat = typeof lat === 'number' ? lat : Number(lat);
  const parsedLng = typeof lng === 'number' ? lng : Number(lng);

  if (
    !Number.isFinite(parsedLat) ||
    !Number.isFinite(parsedLng) ||
    parsedLat < -90 ||
    parsedLat > 90 ||
    parsedLng < -180 ||
    parsedLng > 180
  ) {
    return null;
  }

  const latStr = parsedLat.toFixed(6).replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m));
  const lngStr = parsedLng.toFixed(6).replace(/\.?0+$/, (m) => (m.startsWith('.') ? '' : m));
  // Preserve clean precision if decimals existed
  const fmtLat = Number.isInteger(parsedLat) ? String(parsedLat) : String(Number(parsedLat.toFixed(6)));
  const fmtLng = Number.isInteger(parsedLng) ? String(parsedLng) : String(Number(parsedLng.toFixed(6)));
  void latStr;
  void lngStr;
  return `https://www.google.com/maps?q=${fmtLat},${fmtLng}`;
}

/**
 * Format live vs stale GPS status without ever mislabeling a stale location as live GPS.
 */
export function formatLocationStatus(location, lang = 'en') {
  if (!location || typeof location.lat !== 'number' || typeof location.lng !== 'number') {
    return lang === 'hi'
      ? 'जीपीएस उपलब्ध नहीं — कृपया नीचे लैंडमार्क लिखें'
      : 'GPS unavailable — enter manual landmark below';
  }

  const accuracyText =
    typeof location.accuracy === 'number' && Number.isFinite(location.accuracy)
      ? `±${Math.round(location.accuracy)}m`
      : '±?m';

  if (location.isLive === true) {
    return lang === 'hi'
      ? `लाइव जीपीएस (${accuracyText})`
      : `Live GPS (${accuracyText})`;
  }

  const capturedTime = formatTimeHHMM(location.capturedAt);
  return lang === 'hi'
    ? `अंतिम ज्ञात सुरक्षित स्थान — ${capturedTime} पर कैप्चर (${accuracyText})`
    : `Last Known Good Location — captured at ${capturedTime} (${accuracyText})`;
}

export function formatTimeHHMM(isoOrDate) {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) {
    return '--:--';
  }
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

/**
 * Redact personal phone numbers and reporter names for Safe-to-Share responder packets,
 * while preserving official 3-4 digit Indian emergency codes (112, 108, etc.) and GPS coordinates.
 */
export function redactPrivacyText(
  text,
  { hidePhones = false, hideNames = false, customNames = [] } = {}
) {
  if (typeof text !== 'string' || !text) return '';
  let output = text;

  if (hidePhones) {
    // Redact international / Indian mobile & landline numbers while sparing short official codes and decimal GPS coordinates
    output = output.replace(
      /(?<![\d.])(?:\+\d{1,3}[\s-]?)?(?:\(?\d{2,5}\)?[\s-]?)?\d{3,5}[\s-]?\d{4,6}(?![\d.])/g,
      (match) => {
        const digits = match.replace(/\D/g, '');
        if (digits.length < 7 || OFFICIAL_SHORT_CODES.has(digits)) {
          return match;
        }
        return '[REDACTED PHONE]';
      }
    );
  }

  if (hideNames) {
    // Redact labeled names (e.g., "Reporter: Ramesh Kumar", "Name - Priya Sharma", "Caller: Amit")
    output = output.replace(
      /\b(Reporter|Caller|Name|Contact Person|Guardian|Witness)\s*[:\-]\s*([A-Z\u0900-\u097F][a-zA-Z\u0900-\u097F.'-]*(?:\s+[A-Z\u0900-\u097F][a-zA-Z\u0900-\u097F.'-]*){0,3})/gi,
      '$1: [REDACTED NAME]'
    );

    // Redact titled personal names (e.g., "Mr. Rajesh Verma", "Mrs. Sunita Devi", "Shri Mohan")
    output = output.replace(
      /\b(Mr\.?|Mrs\.?|Ms\.?|Dr\.?|Shri|Smt\.?)\s+([A-Z][a-z.'-]*(?:\s+[A-Z][a-z.'-]*){0,2})/g,
      '$1 [REDACTED NAME]'
    );

    // Redact any explicitly supplied personal names
    for (const name of customNames) {
      const cleaned = sanitizeText(name, 80);
      if (cleaned.length >= 2) {
        const escaped = cleaned.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        output = output.replace(new RegExp(`\\b${escaped}\\b`, 'gi'), '[REDACTED NAME]');
      }
    }
  }

  return output;
}

/**
 * Format a Safe-to-Share role-specific responder brief including Google Maps link and privacy settings.
 */
export function formatResponderBrief({
  roleKey,
  roleLabel,
  analysis,
  location,
  landmark,
  privacyOptions = { hidePhones: true, hideNames: true, customNames: [] }
}) {
  const rawBody = analysis?.role_briefs?.[roleKey] || analysis?.bilingual_summary?.en || '';
  const safeBody = redactPrivacyText(rawBody, privacyOptions);
  const safeLandmark = redactPrivacyText(landmark || '', privacyOptions);
  const mapsUrl =
    location && typeof location.lat === 'number' && typeof location.lng === 'number'
      ? buildGoogleMapsUrl(location.lat, location.lng)
      : null;

  const locLabel = formatLocationStatus(location, 'en');
  const lines = [
    `LIFEBridge AI — ${roleLabel || roleKey.toUpperCase()} BRIEF`,
    `Urgency: ${analysis?.urgency || 'HIGH'} | Category: ${analysis?.primary_category || 'other'}`,
    `Verified Helplines: ${(analysis?.verified_contacts || []).map((c) => c.number).join(', ') || '112'}`,
    `Location Status: ${locLabel}`,
    safeLandmark ? `Landmark: ${safeLandmark}` : null,
    mapsUrl ? `Google Maps: ${mapsUrl}` : 'Google Maps: Unavailable',
    '',
    safeBody
  ].filter((line) => line !== null);

  return lines.join('\n');
}
