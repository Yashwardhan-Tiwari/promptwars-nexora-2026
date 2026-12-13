import {
  HELPLINE_REGISTRY_VERSION,
  VERIFIED_HELPLINES,
  VERIFIED_HELPLINE_MAP
} from '../data/verifiedHelplines.js';

const CATEGORY_DEFAULT_CONTACTS = Object.freeze({
  flood_disaster: ['112', '1078', '1070', '108'],
  medical: ['112', '108', '102'],
  fire: ['112', '101', '108'],
  police: ['112', '100'],
  accident: ['112', '108', '101', '100'],
  child_protection: ['112', '1098'],
  women_safety: ['112', '1091', '181'],
  domestic_distress: ['112', '181', '1091'],
  food_shortage: ['112', '1070'],
  missing_person: ['112', '1098', '100'],
  cyber_crime: ['112', '1930'],
  other: ['112']
});

const VALID_CATEGORIES = new Set(Object.keys(CATEGORY_DEFAULT_CONTACTS));
const SEVERITY_ORDER = ['LOW', 'MODERATE', 'HIGH', 'CRITICAL'];

const SEVERE_MODALITY_PATTERN =
  /\b(slumped|unconscious|unresponsive|engine smoke|smoke|fire|flames|bleeding|severe|trapped|drowning|collapsed|cardiac|not breathing|crush)\b/i;

/**
 * Cache verified helplines into versioned localStorage (`lifebridge_verified_registry_v1`).
 */
export function cacheVerifiedHelplines(storage = globalThis.localStorage) {
  if (!storage || typeof storage.setItem !== 'function') {
    return false;
  }

  const payload = {
    version: HELPLINE_REGISTRY_VERSION,
    cachedAt: new Date().toISOString(),
    helplines: VERIFIED_HELPLINES
  };

  try {
    storage.setItem(HELPLINE_REGISTRY_VERSION, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/**
 * Retrieve verified helplines from versioned localStorage cache, validating integrity
 * and falling back cleanly to the immutable source registry.
 */
export function getCachedVerifiedHelplines(storage = globalThis.localStorage) {
  if (!storage || typeof storage.getItem !== 'function') {
    return { helplines: VERIFIED_HELPLINES, fromCache: false };
  }

  try {
    const raw = storage.getItem(HELPLINE_REGISTRY_VERSION);
    if (!raw) {
      cacheVerifiedHelplines(storage);
      return { helplines: VERIFIED_HELPLINES, fromCache: false };
    }

    const parsed = JSON.parse(raw);
    if (
      parsed?.version !== HELPLINE_REGISTRY_VERSION ||
      !Array.isArray(parsed.helplines) ||
      parsed.helplines.length === 0
    ) {
      return { helplines: VERIFIED_HELPLINES, fromCache: false };
    }

    // Cross-check against immutable registry so tampered storage cannot inject fake numbers
    const sanitized = parsed.helplines.filter(
      (item) => item && typeof item.number === 'string' && VERIFIED_HELPLINE_MAP[item.number]
    );

    if (sanitized.length === 0) {
      return { helplines: VERIFIED_HELPLINES, fromCache: false };
    }

    return {
      helplines: sanitized.map((item) => VERIFIED_HELPLINE_MAP[item.number]),
      fromCache: true,
      cachedAt: parsed.cachedAt || null
    };
  } catch {
    return { helplines: VERIFIED_HELPLINES, fromCache: false };
  }
}

/**
 * Normalize raw candidate contact strings (stripping spaces/dashes/tel: prefixes)
 * and return only verified registry entries + rejected unverified numbers.
 */
export function filterVerifiedContactIds(candidateIds = [], primaryCategory = 'other') {
  const rejectedNumbers = [];
  const acceptedSet = new Set();

  if (Array.isArray(candidateIds)) {
    for (const rawId of candidateIds) {
      const cleaned = String(rawId || '')
        .replace(/^tel:/i, '')
        .replace(/[^\d]/g, '');

      if (!cleaned) continue;

      if (VERIFIED_HELPLINE_MAP[cleaned] && VERIFIED_HELPLINE_MAP[cleaned].status === 'ACTIVE') {
        acceptedSet.add(cleaned);
      } else {
        rejectedNumbers.push(String(rawId));
      }
    }
  }

  const normalizedCategory = VALID_CATEGORIES.has(primaryCategory) ? primaryCategory : 'other';
  const categoryDefaults = CATEGORY_DEFAULT_CONTACTS[normalizedCategory] || ['112'];

  // Ensure category-critical verified numbers are included when AI omitted them or all were rejected
  if (acceptedSet.size === 0) {
    for (const num of categoryDefaults) {
      acceptedSet.add(num);
    }
  }

  // Always keep 112 prominently available as first primary nationwide route
  const orderedIds = ['112'];
  for (const num of acceptedSet) {
    if (num !== '112') orderedIds.push(num);
  }
  // Also supplement with top category specialist if only 112 was selected
  if (orderedIds.length === 1 && categoryDefaults.length > 1) {
    for (const num of categoryDefaults) {
      if (!orderedIds.includes(num)) orderedIds.push(num);
    }
  }

  const verifiedContacts = orderedIds
    .map((num) => VERIFIED_HELPLINE_MAP[num])
    .filter(Boolean);

  return {
    verifiedIds: verifiedContacts.map((c) => c.number),
    verifiedContacts,
    rejectedNumbers
  };
}

/**
 * Deterministic Safety Firewall:
 * Validates AI JSON output, strips unverified numbers, forces conservative 112 fallback on
 * malformed/low-confidence outputs, prevents severity downgrading across conflicting modalities,
 * and generates auditable plain-language contact routing explanations.
 */
export function applyDeterministicFirewall(rawAnalysis, context = {}) {
  const isMalformed =
    !rawAnalysis ||
    typeof rawAnalysis !== 'object' ||
    Array.isArray(rawAnalysis) ||
    (!rawAnalysis.primary_category &&
      !rawAnalysis.urgency &&
      !rawAnalysis.bilingual_summary &&
      !Array.isArray(rawAnalysis.recommended_contact_ids));

  if (isMalformed) {
    return buildConservativeFallbackResult(context, 'Malformed or empty AI triage payload');
  }

  const primaryCategory = VALID_CATEGORIES.has(rawAnalysis.primary_category)
    ? rawAnalysis.primary_category
    : inferCategoryFromText(context.text, context.visualContext);

  let urgency = SEVERITY_ORDER.includes(rawAnalysis.urgency) ? rawAnalysis.urgency : 'HIGH';
  let conflictingAlert =
    typeof rawAnalysis.conflicting_modality_alert === 'string' &&
    rawAnalysis.conflicting_modality_alert.trim()
      ? rawAnalysis.conflicting_modality_alert.trim()
      : null;

  // Deterministic escalation guard: never downgrade when visual/audio signals indicate severe danger
  const combinedModalitySignals = [
    context.visualContext || '',
    conflictingAlert || '',
    ...(Array.isArray(rawAnalysis.confirmed_facts)
      ? rawAnalysis.confirmed_facts
          .filter((f) => f && f.source_tag !== 'You said')
          .map((f) => f.text || '')
      : [])
  ].join(' ');

  const hasSevereVisualOrAudioCue = SEVERE_MODALITY_PATTERN.test(combinedModalitySignals);
  const textDownplays =
    typeof context.text === 'string' &&
    /\b(minor|fine|ok|okay|nothing serious|small|fender bender|mamuli|theek)\b/i.test(context.text);

  if ((conflictingAlert || (hasSevereVisualOrAudioCue && textDownplays)) && urgency !== 'CRITICAL') {
    urgency = 'CRITICAL';
    if (!conflictingAlert) {
      conflictingAlert =
        'CONFLICTING MODALITY ESCALATION: Text downplays the incident, but visual/sensor evidence indicates severe danger. Escalated to CRITICAL.';
    }
  } else if (hasSevereVisualOrAudioCue && SEVERITY_ORDER.indexOf(urgency) < 2) {
    urgency = 'HIGH';
  }

  // If confidence is explicitly flagged low (< 0.45), force conservative 112-first routing
  const lowConfidence =
    typeof rawAnalysis.confidence === 'number' && rawAnalysis.confidence < 0.45;

  // Always filter candidate numbers first so rejected unverified numbers are audited
  const filtered = filterVerifiedContactIds(rawAnalysis.recommended_contact_ids, primaryCategory);
  const verifiedIds = lowConfidence ? ['112'] : filtered.verifiedIds;
  const verifiedContacts = lowConfidence ? [VERIFIED_HELPLINE_MAP['112']] : filtered.verifiedContacts;
  const rejectedNumbers = filtered.rejectedNumbers;

  const whyTheseContacts = buildWhyExplanation({
    primaryCategory,
    verifiedContacts,
    rejectedNumbers,
    lowConfidence,
    forced112: false
  });

  const confirmedFacts = normalizeConfirmedFacts(rawAnalysis.confirmed_facts, context);
  const unverifiedClaims = Array.isArray(rawAnalysis.unverified_claims)
    ? rawAnalysis.unverified_claims.filter((x) => typeof x === 'string' && x.trim())
    : [];
  const missingInformation = Array.isArray(rawAnalysis.missing_information)
    ? rawAnalysis.missing_information.filter((x) => typeof x === 'string' && x.trim())
    : [];
  const secondaryRisks = Array.isArray(rawAnalysis.secondary_risks)
    ? rawAnalysis.secondary_risks.filter((x) => typeof x === 'string' && x.trim())
    : [];

  return {
    primary_category: primaryCategory,
    urgency,
    conflicting_modality_alert: conflictingAlert,
    confirmed_facts: confirmedFacts,
    unverified_claims: unverifiedClaims,
    missing_information: missingInformation,
    follow_up_question: normalizeBilingualPair(
      rawAnalysis.follow_up_question,
      'Are all people at the scene safe and able to move away from immediate hazards?',
      'क्या घटनास्थल पर मौजूद सभी लोग सुरक्षित हैं और तत्काल खतरे से दूर जा सकते हैं?'
    ),
    secondary_risks: secondaryRisks,
    detected_language: ['en', 'hi', 'hinglish'].includes(rawAnalysis.detected_language)
      ? rawAnalysis.detected_language
      : 'en',
    bilingual_summary: normalizeBilingualPair(
      rawAnalysis.bilingual_summary,
      `Emergency categorized as ${primaryCategory.replace('_', ' ')} (${urgency}). Contact verified helpline 112 immediately.`,
      `आपातकालीन स्थिति (${primaryCategory.replace('_', ' ')}) — गंभीरता: ${urgency}। तुरंत सत्यापित हेल्पलाइन 112 पर संपर्क करें।`
    ),
    recommended_contact_ids: verifiedIds,
    verified_contacts: verifiedContacts,
    rejected_numbers: rejectedNumbers,
    why_these_contacts: whyTheseContacts,
    operator_script: normalizeBilingualPair(
      rawAnalysis.operator_script,
      `Emergency report (${primaryCategory.replace('_', ' ')}). Urgency: ${urgency}. Requesting verified dispatch to shared GPS/landmark.`,
      `आपातकालीन सूचना (${primaryCategory.replace('_', ' ')})। गंभीरता: ${urgency}। कृपया साझा स्थान पर तुरंत सहायता भेजें।`
    ),
    role_briefs: {
      rescue_police:
        rawAnalysis.role_briefs?.rescue_police ||
        `Priority ${urgency} ${primaryCategory.replace('_', ' ')} alert. Verify scene safety and coordinate 112 ERSS response.`,
      medical:
        rawAnalysis.role_briefs?.medical ||
        `Standby medical assessment for ${primaryCategory.replace('_', ' ')} (${urgency}).`,
      ngo_shelter:
        rawAnalysis.role_briefs?.ngo_shelter ||
        `Coordinate shelter, relief supplies, and family notification if displacement occurs.`
    },
    user_action_checklist: normalizeChecklist(rawAnalysis.user_action_checklist),
    firewall_meta: {
      validatedAt: new Date().toISOString(),
      forcedFallback112: lowConfidence,
      rejectedCount: rejectedNumbers.length,
      registryVersion: HELPLINE_REGISTRY_VERSION
    }
  };
}

function buildConservativeFallbackResult(context, reason) {
  const { verifiedIds, verifiedContacts } = filterVerifiedContactIds(['112'], 'other');
  return {
    primary_category: 'other',
    urgency: 'HIGH',
    conflicting_modality_alert: null,
    confirmed_facts: context.text
      ? [{ text: context.text, source_tag: 'You said' }]
      : [{ text: 'Emergency assistance requested; details incomplete.', source_tag: 'You said' }],
    unverified_claims: [],
    missing_information: ['Exact incident type, injuries, and accessible landmark'],
    follow_up_question: {
      en: 'What is the immediate hazard (fire, injury, flood, or threat) and your nearest landmark?',
      hi: 'तत्काल खतरा क्या है (आग, चोट, बाढ़ या सुरक्षा) और आपका नजदीकी लैंडमार्क क्या है?'
    },
    secondary_risks: ['Delayed response if exact emergency category or landmark is unclear'],
    detected_language: 'en',
    bilingual_summary: {
      en: 'Safety firewall activated conservative ERSS 112 fallback because structured triage details were incomplete.',
      hi: 'पूर्ण विवरण उपलब्ध न होने के कारण सुरक्षा फ़ायरवॉल ने सुरक्षित 112 राष्ट्रीय आपातकालीन सेवा को सक्रिय किया है।'
    },
    recommended_contact_ids: verifiedIds,
    verified_contacts: verifiedContacts,
    rejected_numbers: [],
    why_these_contacts: buildWhyExplanation({
      primaryCategory: 'other',
      verifiedContacts,
      rejectedNumbers: [],
      lowConfidence: true,
      forced112: true,
      reason
    }),
    operator_script: {
      en: 'Emergency assistance needed immediately. Please trace shared location and dispatch ERSS 112 unit.',
      hi: 'तत्काल आपातकालीन सहायता की आवश्यकता है। कृपया साझा स्थान पर 112 टीम भेजें।'
    },
    role_briefs: {
      rescue_police: 'CONSERVATIVE FALLBACK: Dispatch 112 ERSS unit to verify situation and secure scene.',
      medical: 'Standby ambulance assessment pending 112 confirmation.',
      ngo_shelter: 'Standby civilian relief coordination if needed.'
    },
    user_action_checklist: normalizeChecklist([]),
    firewall_meta: {
      validatedAt: new Date().toISOString(),
      forcedFallback112: true,
      rejectedCount: 0,
      reason,
      registryVersion: HELPLINE_REGISTRY_VERSION
    }
  };
}

function buildWhyExplanation({
  primaryCategory,
  verifiedContacts,
  rejectedNumbers,
  lowConfidence,
  forced112,
  reason
}) {
  const nums = verifiedContacts.map((c) => c.number).join(', ');
  const rejectedNoteEn =
    rejectedNumbers.length > 0
      ? ` Blocked ${rejectedNumbers.length} unverified/non-registry number(s) (${rejectedNumbers.join(', ')}).`
      : '';
  const rejectedNoteHi =
    rejectedNumbers.length > 0
      ? ` ${rejectedNumbers.length} असत्यापित नंबर (${rejectedNumbers.join(', ')}) सुरक्षा फ़ायरवॉल द्वारा हटाए गए।`
      : '';

  if (forced112 || lowConfidence) {
    return {
      en: `Conservative 112 fallback applied (${reason || 'low-confidence triage'}). 112 ERSS integrates Police, Fire, Medical, and Disaster dispatch across India.${rejectedNoteEn}`,
      hi: `सुरक्षित 112 फ़ॉलबैक लागू किया गया। 112 पूरे भारत में पुलिस, आग, एम्बुलेंस और आपदा सेवाओं को जोड़ता है।${rejectedNoteHi}`
    };
  }

  return {
    en: `Matched category "${primaryCategory.replace('_', ' ')}" against the immutable Indian Official Helpline Registry -> ${nums}. ERSS 112 is always retained as primary nationwide route.${rejectedNoteEn}`,
    hi: `श्रेणी "${primaryCategory.replace('_', ' ')}" को सत्यापित भारतीय आधिकारिक हेल्पलाइन रजिस्ट्री (${nums}) से मिलाया गया। 112 हमेशा प्राथमिक राष्ट्रीय मार्ग के रूप में सुरक्षित रहता है।${rejectedNoteHi}`
  };
}

function inferCategoryFromText(text = '', visualContext = '') {
  const combined = `${text} ${visualContext}`.toLowerCase();
  if (/flood|paani|water|baadh|cyclone|earthquake/.test(combined)) return 'flood_disaster';
  if (/fire|aag|smoke|burn|flame/.test(combined)) return 'fire';
  if (/crash|accident|collision|highway/.test(combined)) return 'accident';
  if (/child|bachche|boy|girl|kid|missing/.test(combined)) return 'child_protection';
  if (/woman|women|harass|domestic|mahila/.test(combined)) return 'women_safety';
  if (/fever|bukhar|breath|saans|hospital|injury|bleeding|medical/.test(combined)) return 'medical';
  if (/khana|food|ration|bijli|shelter/.test(combined)) return 'food_shortage';
  if (/cyber|scam|otp|fraud|bank/.test(combined)) return 'cyber_crime';
  if (/police|theft|attack|robbery|threat/.test(combined)) return 'police';
  return 'other';
}

function normalizeConfirmedFacts(facts, context) {
  const validTags = new Set(['You said', 'Photo shows', 'Voice audio', 'Unverified forward']);
  if (Array.isArray(facts) && facts.length > 0) {
    return facts
      .filter((item) => item && typeof item.text === 'string' && item.text.trim())
      .map((item) => ({
        text: item.text.trim(),
        source_tag: validTags.has(item.source_tag) ? item.source_tag : 'You said'
      }));
  }
  return context.text ? [{ text: context.text, source_tag: 'You said' }] : [];
}

function normalizeBilingualPair(pair, fallbackEn, fallbackHi) {
  if (pair && typeof pair === 'object') {
    return {
      en: typeof pair.en === 'string' && pair.en.trim() ? pair.en.trim() : fallbackEn,
      hi: typeof pair.hi === 'string' && pair.hi.trim() ? pair.hi.trim() : fallbackHi
    };
  }
  return { en: fallbackEn, hi: fallbackHi };
}

function normalizeChecklist(list) {
  if (Array.isArray(list) && list.length > 0) {
    return list
      .filter((item) => item && (item.en || item.hi))
      .map((item) => ({
        en: item.en || item.hi,
        hi: item.hi || item.en
      }));
  }
  return [
    {
      en: 'Move to a safe, visible location away from immediate physical hazards.',
      hi: 'तत्काल खतरे से दूर किसी सुरक्षित और स्पष्ट दिखाई देने वाले स्थान पर जाएं।'
    },
    {
      en: 'Keep your phone charged and call 112 with your exact landmark.',
      hi: 'अपना फोन चार्ज रखें और सटीक लैंडमार्क के साथ 112 पर कॉल करें।'
    }
  ];
}
