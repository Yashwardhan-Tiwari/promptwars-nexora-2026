/**
 * Bilingual (EN / हिंदी) Voice Assistant with feature detection and strict Confirm-Before-Dial.
 */

const DIAL_COMMAND_MAP = [
  { pattern: /\b(call|dial|ring)\s*(112|emergency|national|erss)\b/i, number: '112', labelEn: 'National Emergency (112)', labelHi: 'राष्ट्रीय आपातकाल (112)' },
  { pattern: /\b(call|dial|ring)\s*(108|ambulance|medical)\b/i, number: '108', labelEn: 'Emergency Ambulance (108)', labelHi: 'आपातकालीन एम्बुलेंस (108)' },
  { pattern: /\b(call|dial|ring)\s*(101|fire|brigade)\b/i, number: '101', labelEn: 'Fire & Rescue (101)', labelHi: 'अग्निशमन (101)' },
  { pattern: /\b(call|dial|ring)\s*(100|police)\b/i, number: '100', labelEn: 'Police Control Room (100)', labelHi: 'पुलिस नियंत्रण (100)' },
  { pattern: /\b(call|dial|ring)\s*(1078|disaster|ndma|flood)\b/i, number: '1078', labelEn: 'NDMA Disaster Helpline (1078)', labelHi: 'एनडीएमए आपदा हेल्पलाइन (1078)' },
  { pattern: /\b(call|dial|ring)\s*(1070|relief|control)\b/i, number: '1070', labelEn: 'Disaster Relief Room (1070)', labelHi: 'आपदा राहत कक्ष (1070)' },
  { pattern: /\b(call|dial|ring)\s*(1098|child|childline)\b/i, number: '1098', labelEn: 'Childline India (1098)', labelHi: 'चाइल्डलाइन (1098)' },
  { pattern: /\b(call|dial|ring)\s*(1091|women police)\b/i, number: '1091', labelEn: 'Women Police Helpline (1091)', labelHi: 'महिला पुलिस हेल्पलाइन (1091)' },
  { pattern: /\b(call|dial|ring)\s*(181|women|domestic)\b/i, number: '181', labelEn: 'Women Distress Helpline (181)', labelHi: 'महिला संकट हेल्पलाइन (181)' },
  { pattern: /\b(call|dial|ring)\s*(1930|cyber|fraud)\b/i, number: '1930', labelEn: 'Cyber Crime Helpline (1930)', labelHi: 'साइबर अपराध हेल्पलाइन (1930)' }
];

export function detectVoiceCapabilities(win = globalThis.window) {
  const hasSynthesis = Boolean(win && 'speechSynthesis' in win && typeof win.SpeechSynthesisUtterance === 'function');
  const RecognitionCtor =
    (win && (win.SpeechRecognition || win.webkitSpeechRecognition)) || null;
  return {
    speechSynthesisSupported: hasSynthesis,
    speechRecognitionSupported: Boolean(RecognitionCtor),
    RecognitionCtor
  };
}

export function speakText(text, lang = 'en', { onEnd, onError, win = globalThis.window } = {}) {
  const { speechSynthesisSupported } = detectVoiceCapabilities(win);
  if (!speechSynthesisSupported || !text) {
    if (onEnd) onEnd();
    return false;
  }

  try {
    win.speechSynthesis.cancel();
    const utterance = new win.SpeechSynthesisUtterance(text);
    utterance.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.rate = 0.96;
    utterance.pitch = 1;
    if (onEnd) utterance.onend = onEnd;
    if (onError) utterance.onerror = onError;
    win.speechSynthesis.speak(utterance);
    return true;
  } catch {
    if (onError) onError();
    return false;
  }
}

export function stopSpeaking(win = globalThis.window) {
  if (win && 'speechSynthesis' in win) {
    try {
      win.speechSynthesis.cancel();
    } catch {
      // Ignore cancel errors
    }
  }
}

/**
 * Parse spoken voice command into structured action, enforcing Confirm-Before-Dial for call commands.
 */
export function parseVoiceCommand(transcript = '') {
  const clean = String(transcript || '').trim();
  if (!clean) return { type: 'EMPTY', raw: '' };

  if (/^(yes|confirm|ok|okay|proceed|dial|haan|हाँ|हां|पुष्टि)$/i.test(clean)) {
    return { type: 'CONFIRM_DIAL', raw: clean };
  }

  if (/^(no|cancel|stop|abort|nahi|नहीं|रद्द)$/i.test(clean)) {
    return { type: 'CANCEL_DIAL', raw: clean };
  }

  for (const rule of DIAL_COMMAND_MAP) {
    if (rule.pattern.test(clean)) {
      return {
        type: 'REQUEST_DIAL',
        number: rule.number,
        labelEn: rule.labelEn,
        labelHi: rule.labelHi,
        confirmPromptEn: `Calling ${rule.number}, ${rule.labelEn}. Say Yes to confirm or click Confirm.`,
        confirmPromptHi: `${rule.number}, ${rule.labelHi} पर कॉल करने के लिए तैयार। पुष्टि करने के लिए हाँ बोलें या Confirm दबाएं।`,
        raw: clean
      };
    }
  }

  if (/\b(read|summary|listen|batao|sunao)\b/i.test(clean)) {
    return { type: 'READ_SUMMARY', raw: clean };
  }

  if (/\b(analyze|triage|help|check|madad)\b/i.test(clean)) {
    return { type: 'ANALYZE', raw: clean };
  }

  return { type: 'DICTATION', text: clean, raw: clean };
}
