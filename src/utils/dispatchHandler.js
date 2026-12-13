import { VERIFIED_HELPLINE_MAP } from '../data/verifiedHelplines.js';

/**
 * Hard-enforced Practice Mode + Verified Registry guard for all Call, SMS, and Quick SOS actions.
 * When practiceMode is true, real tel:/sms: links are NEVER triggered.
 */
export function executeSafeDispatch({
  channel = 'call',
  number = '112',
  smsBody = '',
  practiceMode = true,
  isQuickSos = false,
  onSimulatedDispatch,
  onLiveNavigate
}) {
  const cleanNum = String(number || '').replace(/[^\d]/g, '');
  const verifiedEntry = VERIFIED_HELPLINE_MAP[cleanNum] || VERIFIED_HELPLINE_MAP['112'];
  const safeNumber = verifiedEntry.number;

  const uri =
    channel === 'sms'
      ? `sms:${safeNumber}${smsBody ? `?body=${encodeURIComponent(smsBody)}` : ''}`
      : `tel:${safeNumber}`;

  if (practiceMode) {
    const simulatedPayload = {
      blockedRealExecution: true,
      practiceMode: true,
      isQuickSos,
      channel,
      number: safeNumber,
      helplineNameEn: verifiedEntry.nameEn,
      helplineNameHi: verifiedEntry.nameHi,
      sourceUrl: verifiedEntry.sourceUrl,
      smsBody: channel === 'sms' ? smsBody : null,
      intendedUri: uri,
      timestamp: new Date().toISOString()
    };

    if (typeof onSimulatedDispatch === 'function') {
      onSimulatedDispatch(simulatedPayload);
    }
    return simulatedPayload;
  }

  // Live mode (only after explicit user confirmation disabling Practice Mode)
  if (typeof onLiveNavigate === 'function') {
    onLiveNavigate(uri);
  } else if (typeof globalThis.window !== 'undefined' && globalThis.window?.location) {
    globalThis.window.location.href = uri;
  }

  return {
    blockedRealExecution: false,
    practiceMode: false,
    isQuickSos,
    channel,
    number: safeNumber,
    helplineNameEn: verifiedEntry.nameEn,
    helplineNameHi: verifiedEntry.nameHi,
    intendedUri: uri,
    timestamp: new Date().toISOString()
  };
}
