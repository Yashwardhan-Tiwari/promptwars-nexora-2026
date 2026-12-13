import { GoogleGenAI } from '@google/genai';
import { SAMPLE_SCENARIOS } from '../data/sampleScenarios.js';
import { applyDeterministicFirewall } from '../utils/deterministicFirewall.js';
import { sanitizeText } from '../utils/validators.js';

export const SESSION_API_KEY_STORAGE = 'lifebridge_gemini_api_key';
export const SESSION_MODEL_STORAGE = 'lifebridge_gemini_primary_model';

export const DEFAULT_PRIMARY_MODEL = 'gemini-3.8-flash';
export const DEFAULT_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
export const OPTIONAL_ADVANCED_MODEL = 'gemini-4-hydrogen';

export const AVAILABLE_MODELS = Object.freeze([
  {
    id: DEFAULT_PRIMARY_MODEL,
    label: 'Gemini 3.8 Flash (Default Primary)',
    badge: 'Recommended'
  },
  {
    id: DEFAULT_FALLBACK_MODEL,
    label: 'Gemini 3.5 Flash-Lite (Fast Fallback)',
    badge: 'Low-Latency'
  },
  {
    id: OPTIONAL_ADVANCED_MODEL,
    label: 'Gemini 4 Hydrogen (High Reasoning)',
    badge: 'Experimental'
  }
]);

export const GEMINI_TIMEOUT_MS = 15000;

export const SYSTEM_INSTRUCTION = `You are LIFEBridge AI, an emergency triage perception engine for India.
STRICT SAFETY RULES:
1. NEVER invent, guess, or fabricate phone numbers. You may ONLY suggest verified Indian official helpline numbers from: ["112", "100", "101", "102", "108", "1078", "1070", "1098", "1091", "181", "1930"].
2. CONFLICTING MODALITIES: NEVER downgrade serious visual or audio danger when text downplays it (for example, calm text like "minor fender bender, we are fine" paired with photo/audio showing smoke, severe damage, slumped/unconscious person, or panic). Always escalate urgency to CRITICAL or HIGH and explain the discrepancy in "conflicting_modality_alert".
3. PRESERVE UNCERTAINTY: Distinguish confirmed observations ("You said", "Photo shows", "Voice audio") from unverified social/WhatsApp forwards ("Unverified forward"). List missing facts and ask 1 crisp follow-up question in English and Hindi.
4. OUTPUT ONLY VALID JSON matching the requested schema.`;

const TRIAGE_JSON_PROMPT_SCHEMA = `{
  "primary_category": "flood_disaster|medical|fire|police|accident|child_protection|women_safety|food_shortage|missing_person|other",
  "urgency": "CRITICAL|HIGH|MODERATE|LOW",
  "conflicting_modality_alert": "string or null",
  "confirmed_facts": [{ "text": "string", "source_tag": "You said|Photo shows|Voice audio|Unverified forward" }],
  "unverified_claims": ["string"],
  "missing_information": ["string"],
  "follow_up_question": { "en": "string", "hi": "string" },
  "secondary_risks": ["string"],
  "detected_language": "en|hi|hinglish",
  "bilingual_summary": { "en": "string", "hi": "string" },
  "recommended_contact_ids": ["112"],
  "operator_script": { "en": "string", "hi": "string" },
  "role_briefs": { "rescue_police": "string", "medical": "string", "ngo_shelter": "string" },
  "user_action_checklist": [{ "en": "string", "hi": "string" }]
}`;

/**
 * Retrieve session-only API key first (safe path for public deployments),
 * falling back optionally to VITE_GEMINI_API_KEY for local development only.
 */
export function getConfiguredApiKey() {
  try {
    const sessionKey = globalThis.sessionStorage?.getItem(SESSION_API_KEY_STORAGE);
    if (sessionKey && sessionKey.trim()) {
      return { apiKey: sessionKey.trim(), source: 'sessionStorage' };
    }
  } catch {
    // Ignore sessionStorage errors
  }

  const envKey =
    typeof import.meta !== 'undefined' && import.meta.env
      ? import.meta.env.VITE_GEMINI_API_KEY
      : '';
  if (envKey && String(envKey).trim()) {
    return { apiKey: String(envKey).trim(), source: 'env' };
  }

  return { apiKey: '', source: 'none' };
}

export function getSelectedPrimaryModel() {
  try {
    const stored = globalThis.sessionStorage?.getItem(SESSION_MODEL_STORAGE);
    if (stored && AVAILABLE_MODELS.some((m) => m.id === stored)) {
      return stored;
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_PRIMARY_MODEL;
}

/**
 * Detect authentication / invalid key errors (HTTP 401/403) so we never silently fake live AI.
 */
export function isAuthConfigurationError(err) {
  if (!err) return false;
  const status = err.status || err.code || err?.error?.code;
  if (status === 401 || status === 403) return true;
  const msg = String(err.message || err).toLowerCase();
  return (
    msg.includes('401') ||
    msg.includes('403') ||
    msg.includes('api_key_invalid') ||
    msg.includes('api key not valid') ||
    msg.includes('permission_denied') ||
    msg.includes('unauthenticated') ||
    msg.includes('unauthorized')
  );
}

/**
 * Single-call multimodal emergency analysis with primary -> fallback model chain,
 * 15s AbortController timeout, strict auth error surfacing, and offline DEMO SIMULATION fallback.
 */
export async function analyzeEmergency(
  {
    text = '',
    visualContext = '',
    image = null,
    audio = null,
    gps = null,
    landmark = '',
    scenarioId = null,
    apiKey: explicitApiKey,
    primaryModel = getSelectedPrimaryModel(),
    fallbackModel = DEFAULT_FALLBACK_MODEL,
    timeoutMs = GEMINI_TIMEOUT_MS,
    forceOffline = false
  },
  { clientFactory } = {}
) {
  const cleanText = sanitizeText(text);
  const cleanVisualContext = sanitizeText(visualContext, 1000);
  const cleanLandmark = sanitizeText(landmark, 400);

  const resolvedKey =
    typeof explicitApiKey === 'string' ? explicitApiKey.trim() : getConfiguredApiKey().apiKey;

  if (forceOffline || !resolvedKey) {
    const simulated = buildOfflineSimulation({
      text: cleanText,
      visualContext: cleanVisualContext,
      gps,
      landmark: cleanLandmark,
      scenarioId,
      reason: forceOffline
        ? 'Survival / Offline Mode active'
        : 'No Gemini API key configured — Demo Simulation active'
    });
    return simulated;
  }

  const ai = clientFactory ? clientFactory(resolvedKey) : new GoogleGenAI({ apiKey: resolvedKey });
  const parts = buildMultimodalParts({
    text: cleanText,
    visualContext: cleanVisualContext,
    image,
    audio,
    gps,
    landmark: cleanLandmark
  });

  const modelsToTry =
    primaryModel === fallbackModel ? [primaryModel] : [primaryModel, fallbackModel];

  let lastError = null;

  for (let i = 0; i < modelsToTry.length; i += 1) {
    const modelId = modelsToTry[i];
    try {
      const rawJson = await invokeGeminiWithTimeout(ai, modelId, parts, timeoutMs);
      const parsed = safeParseJsonPayload(rawJson);
      const firewalled = applyDeterministicFirewall(parsed, {
        text: cleanText,
        visualContext: cleanVisualContext
      });

      return {
        ...firewalled,
        isSimulated: false,
        simulationNotice: null,
        modelUsed: modelId,
        attemptedModels: modelsToTry.slice(0, i + 1),
        authError: null
      };
    } catch (err) {
      if (isAuthConfigurationError(err)) {
        return {
          authError: {
            code: err?.status || 401,
            message:
              'Gemini API Key authentication failed (401/403). Please open "API Key Settings" to verify your key and HTTP referrer restrictions.'
          },
          isSimulated: false,
          modelUsed: modelId,
          attemptedModels: modelsToTry.slice(0, i + 1)
        };
      }
      lastError = err;
    }
  }

  // Both primary & fallback failed -> explicitly badged DEMO SIMULATION offline fallback
  return buildOfflineSimulation({
    text: cleanText,
    visualContext: cleanVisualContext,
    gps,
    landmark: cleanLandmark,
    scenarioId,
    reason: `Primary (${primaryModel}) and fallback (${fallbackModel}) unavailable: ${lastError?.message || 'Network/Timeout error'}`,
    attemptedModels: modelsToTry
  });
}

async function invokeGeminiWithTimeout(ai, modelId, parts, timeoutMs) {
  const controller = new AbortController();
  let timerId = null;

  const timeoutPromise = new Promise((_, reject) => {
    timerId = setTimeout(() => {
      controller.abort();
      reject(new Error(`Gemini request timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });

  try {
    const requestPromise = ai.models.generateContent({
      model: modelId,
      contents: [{ role: 'user', parts }],
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        temperature: 0.15,
        abortSignal: controller.signal
      }
    });

    const response = await Promise.race([requestPromise, timeoutPromise]);
    const rawText =
      typeof response?.text === 'function'
        ? response.text()
        : response?.text || response?.candidates?.[0]?.content?.parts?.[0]?.text || '';

    if (!rawText) {
      throw new Error('Empty response payload from Gemini API.');
    }
    return rawText;
  } finally {
    if (timerId) clearTimeout(timerId);
  }
}

function buildMultimodalParts({ text, visualContext, image, audio, gps, landmark }) {
  const gpsInfo =
    gps && typeof gps.lat === 'number' && typeof gps.lng === 'number'
      ? `GPS: ${gps.lat}, ${gps.lng} (±${gps.accuracy || '?'}m, live=${Boolean(gps.isLive)}, capturedAt=${gps.capturedAt || 'unknown'})`
      : 'GPS: Unavailable';

  const promptText = [
    'Analyze this emergency input and return ONLY JSON matching the schema below.',
    `Schema: ${TRIAGE_JSON_PROMPT_SCHEMA}`,
    `User Text: ${text || '(none provided)'}`,
    visualContext ? `Visual Context Note: ${visualContext}` : null,
    landmark ? `Manual Landmark: ${landmark}` : null,
    gpsInfo
  ]
    .filter(Boolean)
    .join('\n\n');

  const parts = [{ text: promptText }];

  if (image?.base64 && image?.mimeType) {
    parts.push({
      inlineData: {
        mimeType: image.mimeType,
        data: image.base64
      }
    });
  }

  if (audio?.base64 && audio?.mimeType) {
    parts.push({
      inlineData: {
        mimeType: audio.mimeType,
        data: audio.base64
      }
    });
  }

  return parts;
}

export function safeParseJsonPayload(rawText) {
  if (rawText && typeof rawText === 'object') {
    return rawText;
  }
  const cleaned = String(rawText || '')
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

/**
 * Rich contextual offline fallback clearly badged as DEMO SIMULATION — never masquerades as live AI.
 */
export function buildOfflineSimulation({
  text = '',
  visualContext = '',
  gps = null,
  landmark = '',
  scenarioId = null,
  reason = 'Offline fallback active',
  attemptedModels = []
}) {
  const matchedScenario =
    (scenarioId && SAMPLE_SCENARIOS.find((s) => s.id === scenarioId)) ||
    SAMPLE_SCENARIOS.find(
      (s) => text && s.text.toLowerCase().trim() === text.toLowerCase().trim()
    );

  let rawCandidate;
  if (matchedScenario) {
    rawCandidate = matchedScenario.simulatedAnalysis;
  } else {
    rawCandidate = synthesizeHeuristicSimulation({ text, visualContext, gps, landmark });
  }

  const firewalled = applyDeterministicFirewall(rawCandidate, { text, visualContext });

  return {
    ...firewalled,
    isSimulated: true,
    simulationNotice: 'DEMO SIMULATION — Offline Fallback, Not Live AI',
    simulationReason: reason,
    modelUsed: 'offline-deterministic-simulation',
    attemptedModels,
    authError: null
  };
}

function synthesizeHeuristicSimulation({ text, visualContext, gps, landmark }) {
  const combined = `${text} ${visualContext}`.toLowerCase();
  const hasHindi = /[\u0900-\u097F]/.test(text) || /\b(paani|bachche|bijli|khana|bukhar|saans|madad|aag|kahan)\b/i.test(text);
  const isForward = /\b(forward|share fast|viral|whatsapp)\b/i.test(combined);
  const hasSevereVisual =
    /\b(smoke|slumped|severe|bleeding|unconscious|fire|flames|trapped|drowning)\b/i.test(
      visualContext
    );
  const downplays = /\b(minor|fine|ok|okay|fender bender|nothing serious)\b/i.test(text);

  let category = 'other';
  let contacts = ['112'];
  let urgency = 'HIGH';

  if (/flood|paani|water|baadh|cyclone|earthquake/.test(combined)) {
    category = 'flood_disaster';
    contacts = ['112', '1078', '1070'];
    urgency = 'CRITICAL';
  } else if (/fire|aag|smoke|flames/.test(combined)) {
    category = 'fire';
    contacts = ['112', '101', '108'];
    urgency = 'CRITICAL';
  } else if (/crash|accident|collision|highway/.test(combined)) {
    category = 'accident';
    contacts = ['112', '108', '101'];
    urgency = hasSevereVisual ? 'CRITICAL' : 'HIGH';
  } else if (/child|bachche|missing|raju|kid/.test(combined)) {
    category = isForward ? 'missing_person' : 'child_protection';
    contacts = ['112', '1098'];
    urgency = isForward ? 'MODERATE' : 'HIGH';
  } else if (/woman|women|mahila|harass|domestic/.test(combined)) {
    category = 'women_safety';
    contacts = ['112', '1091', '181'];
    urgency = 'HIGH';
  } else if (/fever|bukhar|saans|breath|medical|hospital|injury|heart/.test(combined)) {
    category = 'medical';
    contacts = ['112', '108'];
    urgency = 'HIGH';
  } else if (/khana|food|ration|bijli|shelter/.test(combined)) {
    category = 'food_shortage';
    contacts = ['112', '1070'];
    urgency = 'HIGH';
  } else if (/cyber|scam|otp|fraud/.test(combined)) {
    category = 'cyber_crime';
    contacts = ['112', '1930'];
    urgency = 'HIGH';
  }

  const coordsText =
    gps && typeof gps.lat === 'number' && typeof gps.lng === 'number'
      ? `${gps.lat.toFixed(4)}, ${gps.lng.toFixed(4)}`
      : landmark || 'shared location';

  return {
    primary_category: category,
    urgency: hasSevereVisual && downplays ? 'CRITICAL' : urgency,
    conflicting_modality_alert:
      hasSevereVisual && downplays
        ? 'CONFLICTING MODALITY DETECTED: Calm text contradicts severe visual hazards. Escalated to CRITICAL.'
        : null,
    confirmed_facts: [
      ...(text
        ? [
            {
              text,
              source_tag: isForward ? 'Unverified forward' : 'You said'
            }
          ]
        : []),
      ...(visualContext
        ? [
            {
              text: visualContext,
              source_tag: 'Photo shows'
            }
          ]
        : [])
    ],
    unverified_claims: isForward
      ? ['Report resembles an unverified forwarded message lacking primary source details.']
      : [],
    missing_information: [
      'Exact count of affected individuals and immediate physical hazards',
      landmark ? null : 'Nearest accessible road landmark'
    ].filter(Boolean),
    follow_up_question: {
      en: 'Is anyone injured, trapped, or in immediate danger right now?',
      hi: 'क्या इस समय कोई घायल, फंसा हुआ या तत्काल खतरे में है?'
    },
    secondary_risks: [
      'Potential delay if responders lack an accessible approach route or landmark'
    ],
    detected_language: hasHindi ? 'hinglish' : 'en',
    bilingual_summary: {
      en: `Simulated offline triage (${category.replace('_', ' ')}): Urgency ${urgency}. Verified Indian helplines ${contacts.join(', ')} prioritized.`,
      hi: `ऑफ़लाइन सिमुलेशन (${category.replace('_', ' ')}): गंभीरता ${urgency}। सत्यापित हेल्पलाइन ${contacts.join(', ')} को प्राथमिकता दी गई है।`
    },
    recommended_contact_ids: contacts,
    operator_script: {
      en: `Emergency (${category.replace('_', ' ')}) reported near ${coordsText}. Urgency ${urgency}. Requesting immediate dispatch from verified helpline ${contacts[0]}.`,
      hi: `${coordsText} के पास आपातकालीन स्थिति (${category.replace('_', ' ')})। कृपया तुरंत सत्यापित सहायता भेजें।`
    },
    role_briefs: {
      rescue_police: `Priority ${urgency} ${category.replace('_', ' ')} report near ${coordsText}. Dispatch verified 112/response team.`,
      medical: `Medical triage standby for potential injuries or distress near ${coordsText}.`,
      ngo_shelter: `Relief & civilian support standby near ${coordsText}.`
    },
    user_action_checklist: [
      {
        en: 'Move to a safe location away from traffic, floodwater, smoke, or electrical hazards.',
        hi: 'ट्रैफिक, बाढ़ के पानी, धुएं या बिजली के खतरे से दूर सुरक्षित स्थान पर जाएं।'
      },
      {
        en: 'Call 112 immediately and read the teleprompter script with your exact landmark.',
        hi: 'तुरंत 112 पर कॉल करें और सटीक लैंडमार्क के साथ टेलीप्रॉम्पटर स्क्रिप्ट पढ़ें।'
      }
    ]
  };
}
