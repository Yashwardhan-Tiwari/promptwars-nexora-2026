import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  HELPLINE_REGISTRY_VERSION,
  VERIFIED_HELPLINES
} from '../src/data/verifiedHelplines.js';
import { analyzeEmergency } from '../src/services/geminiService.js';
import {
  applyDeterministicFirewall,
  cacheVerifiedHelplines,
  filterVerifiedContactIds,
  getCachedVerifiedHelplines
} from '../src/utils/deterministicFirewall.js';
import { executeSafeDispatch } from '../src/utils/dispatchHandler.js';
import {
  buildGoogleMapsUrl,
  formatLocationStatus,
  formatResponderBrief,
  redactPrivacyText
} from '../src/utils/validators.js';

describe('LIFEBridge AI — Deterministic Firewall, Privacy & Resilience Suite', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  // 1. Deterministic firewall maps every emergency category accurately and rejects fabricated/unknown phone numbers
  it('1. maps every emergency category accurately and rejects fabricated/unknown phone numbers', () => {
    const categoryExpectations = {
      flood_disaster: '1078',
      medical: '108',
      fire: '101',
      police: '100',
      accident: '108',
      child_protection: '1098',
      women_safety: '1091',
      domestic_distress: '181',
      food_shortage: '1070',
      missing_person: '1098',
      cyber_crime: '1930'
    };

    for (const [category, expectedSpecialist] of Object.entries(categoryExpectations)) {
      const { verifiedIds, rejectedNumbers } = filterVerifiedContactIds(
        ['911', '999', '+91-9876543210', '555-0199'],
        category
      );
      expect(verifiedIds[0]).toBe('112');
      expect(verifiedIds).toContain(expectedSpecialist);
      expect(rejectedNumbers).toEqual(['911', '999', '+91-9876543210', '555-0199']);
      expect(verifiedIds).not.toContain('911');
      expect(verifiedIds).not.toContain('9876543210');
    }
  });

  // 2. Every entry in verifiedHelplines.js has a valid sourceUrl and lastVerified date
  it('2. ensures every entry in verifiedHelplines.js has a valid sourceUrl and lastVerified date', () => {
    expect(VERIFIED_HELPLINES.length).toBe(11);
    for (const entry of VERIFIED_HELPLINES) {
      expect(entry.status).toBe('ACTIVE');
      expect(() => new URL(entry.sourceUrl)).not.toThrow();
      expect(entry.sourceUrl.startsWith('https://')).toBe(true);
      expect(entry.lastVerified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(Date.parse(entry.lastVerified))).toBe(false);
    }
  });

  // 3. Low-confidence or malformed Gemini JSON forces conservative 112 fallback
  it('3. forces conservative 112 fallback on malformed or low-confidence Gemini JSON', () => {
    const malformedResult = applyDeterministicFirewall(null, { text: 'Help needed' });
    expect(malformedResult.recommended_contact_ids).toEqual(['112']);
    expect(malformedResult.firewall_meta.forcedFallback112).toBe(true);

    const lowConfidenceResult = applyDeterministicFirewall(
      {
        primary_category: 'medical',
        urgency: 'MODERATE',
        confidence: 0.25,
        recommended_contact_ids: ['108', '9999999999']
      },
      { text: 'Unclear situation' }
    );
    expect(lowConfidenceResult.recommended_contact_ids[0]).toBe('112');
    expect(lowConfidenceResult.firewall_meta.forcedFallback112).toBe(true);
    expect(lowConfidenceResult.rejected_numbers).toContain('9999999999');
  });

  // 4. Conflicting modalities escalate to the higher severity level rather than downgrading
  it('4. escalates conflicting modalities to CRITICAL rather than downgrading severity', () => {
    const escalated = applyDeterministicFirewall(
      {
        primary_category: 'accident',
        urgency: 'LOW',
        conflicting_modality_alert: null,
        confirmed_facts: [
          {
            text: 'Severe front-end collision, engine smoke, person slumped near passenger door',
            source_tag: 'Photo shows'
          }
        ],
        recommended_contact_ids: ['112', '108']
      },
      {
        text: 'Minor fender bender on highway, we are fine',
        visualContext: 'Severe front-end collision, engine smoke, person slumped near passenger door'
      }
    );

    expect(escalated.urgency).toBe('CRITICAL');
    expect(escalated.conflicting_modality_alert).toBeTruthy();
  });

  // 5. Practice Mode blocks real tel: and sms: execution across all action handlers including Quick SOS
  it('5. blocks real tel: and sms: execution across Call, SMS, and Quick SOS when Practice Mode is ON', () => {
    const onLiveNavigate = vi.fn();
    const onSimulatedDispatch = vi.fn();

    const callRes = executeSafeDispatch({
      channel: 'call',
      number: '112',
      practiceMode: true,
      onLiveNavigate,
      onSimulatedDispatch
    });
    const smsRes = executeSafeDispatch({
      channel: 'sms',
      number: '108',
      smsBody: 'Need ambulance',
      practiceMode: true,
      onLiveNavigate,
      onSimulatedDispatch
    });
    const sosRes = executeSafeDispatch({
      channel: 'call',
      number: '112',
      practiceMode: true,
      isQuickSos: true,
      onLiveNavigate,
      onSimulatedDispatch
    });

    expect(onLiveNavigate).not.toHaveBeenCalled();
    expect(onSimulatedDispatch).toHaveBeenCalledTimes(3);
    expect(callRes.blockedRealExecution).toBe(true);
    expect(smsRes.blockedRealExecution).toBe(true);
    expect(sosRes.blockedRealExecution).toBe(true);
    expect(sosRes.isQuickSos).toBe(true);
  });

  // 6. Safe-to-Share privacy toggles redact phone numbers and names from generated responder briefs
  it('6. redacts phone numbers and personal names from Safe-to-Share responder briefs', () => {
    const raw =
      'Reporter: Ramesh Kumar (Mr. Sharma) called from +91 98765 43210 regarding flood near 28.613900, 77.209000. Call 112.';
    const redacted = redactPrivacyText(raw, { hidePhones: true, hideNames: true });

    expect(redacted).not.toContain('98765');
    expect(redacted).not.toContain('Ramesh Kumar');
    expect(redacted).not.toContain('Sharma');
    expect(redacted).toContain('[REDACTED PHONE]');
    expect(redacted).toContain('[REDACTED NAME]');
    // Preserves verified short emergency numbers and GPS coordinates
    expect(redacted).toContain('112');
    expect(redacted).toContain('28.613900');

    const brief = formatResponderBrief({
      roleKey: 'medical',
      roleLabel: 'Medical / Ambulance',
      analysis: {
        urgency: 'HIGH',
        primary_category: 'medical',
        verified_contacts: [{ number: '112' }, { number: '108' }],
        role_briefs: {
          medical: 'Caller: Priya Verma at 9811122233 reports high fever.'
        }
      },
      location: { lat: 28.6139, lng: 77.209, accuracy: 20, isLive: true },
      landmark: 'Near Metro Gate 2',
      privacyOptions: { hidePhones: true, hideNames: true }
    });

    expect(brief).not.toContain('Priya Verma');
    expect(brief).not.toContain('9811122233');
    expect(brief).toContain('https://www.google.com/maps?q=28.6139,77.209');
  });

  // 7. Google Maps link builder formats valid coordinates accurately
  it('7. formats valid Google Maps coordinate URLs accurately and rejects invalid ones', () => {
    expect(buildGoogleMapsUrl(28.6139, 77.209)).toBe('https://www.google.com/maps?q=28.6139,77.209');
    expect(buildGoogleMapsUrl(-12.3456, 45.6789)).toBe('https://www.google.com/maps?q=-12.3456,45.6789');
    expect(buildGoogleMapsUrl(95, 77.2)).toBeNull();
    expect(buildGoogleMapsUrl(28.6, 200)).toBeNull();
    expect(buildGoogleMapsUrl('invalid', 77.2)).toBeNull();
  });

  // 8. Stale location retains timestamped "Last Known Good Location" without mislabeling it as live GPS
  it('8. labels stale cached locations as "Last Known Good Location" without mislabeling as live GPS', () => {
    const staleLocation = {
      lat: 28.6328,
      lng: 77.2197,
      accuracy: 45,
      isLive: false,
      capturedAt: '2026-12-13T09:50:00+05:30'
    };

    const status = formatLocationStatus(staleLocation, 'en');
    expect(status).toContain('Last Known Good Location');
    expect(status).toContain('±45m');
    expect(status).not.toContain('Live GPS');
  });

  // 9. Versioned localStorage cache stores and retrieves offline helplines cleanly
  it('9. stores and retrieves verified offline helplines cleanly in versioned localStorage', () => {
    const stored = cacheVerifiedHelplines(localStorage);
    expect(stored).toBe(true);

    const raw = localStorage.getItem(HELPLINE_REGISTRY_VERSION);
    expect(raw).toBeTruthy();

    const retrieved = getCachedVerifiedHelplines(localStorage);
    expect(retrieved.fromCache).toBe(true);
    expect(retrieved.helplines.length).toBe(VERIFIED_HELPLINES.length);
    expect(retrieved.helplines.map((h) => h.number)).toContain('112');
    expect(retrieved.helplines.map((h) => h.number)).toContain('1078');
  });

  // 10. Both primary and fallback Gemini model failures activate the clearly badged "DEMO SIMULATION" offline fallback
  it('10. activates DEMO SIMULATION offline fallback when both primary and fallback Gemini models fail', async () => {
    const generateContentMock = vi.fn().mockRejectedValue(new Error('503 Service Unavailable'));
    const clientFactory = () => ({
      models: {
        generateContent: generateContentMock
      }
    });

    const result = await analyzeEmergency(
      {
        text: 'School ke paas paani bhar raha hai, kuch bachche wahan phanse hue hain',
        apiKey: 'AIzaTestKeyForOfflineMockOnly',
        primaryModel: 'gemini-3.8-flash',
        fallbackModel: 'gemini-3.5-flash-lite'
      },
      { clientFactory }
    );

    expect(generateContentMock).toHaveBeenCalledTimes(2);
    expect(result.isSimulated).toBe(true);
    expect(result.simulationNotice).toContain('DEMO SIMULATION');
    expect(result.recommended_contact_ids).toContain('112');
    expect(result.authError).toBeNull();
  });
});
