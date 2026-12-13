import React, { useEffect, useState } from 'react';
import BlindVoiceOverlay from './components/BlindVoiceOverlay.jsx';
import CrisisTimeline from './components/CrisisTimeline.jsx';
import PracticeDispatchModal from './components/PracticeDispatchModal.jsx';
import RoleBriefingCard from './components/RoleBriefingCard.jsx';
import TopBar from './components/TopBar.jsx';
import TrustAnalysisCard from './components/TrustAnalysisCard.jsx';
import VerifiedDialerPanel from './components/VerifiedDialerPanel.jsx';
import ZeroFrictionTriage from './components/ZeroFrictionTriage.jsx';
import {
  analyzeEmergency,
  getConfiguredApiKey
} from './services/geminiService.js';
import {
  cacheVerifiedHelplines,
  getCachedVerifiedHelplines
} from './utils/deterministicFirewall.js';
import { executeSafeDispatch } from './utils/dispatchHandler.js';
import { speakText } from './utils/voiceAssistant.js';

const PENDING_RESCUE_KEY = 'lifebridge_pending_rescue';

export default function App() {
  const [lang, setLang] = useState('en');
  const [practiceMode, setPracticeMode] = useState(false);
  const [decoyActive, setDecoyActive] = useState(false);
  const [colorBlindSafe, setColorBlindSafe] = useState(false);
  const [survivalMode, setSurvivalMode] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [voiceOverlayOpen, setVoiceOverlayOpen] = useState(false);
  const [hasApiKey] = useState(() => Boolean(getConfiguredApiKey().apiKey));

  const [text, setText] = useState('');
  const [visualContext, setVisualContext] = useState('');
  const [imageAttachment, setImageAttachment] = useState(null);
  const [audioAttachment, setAudioAttachment] = useState(null);
  const [activeScenarioId, setActiveScenarioId] = useState(null);

  const [location, setLocation] = useState(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [landmark, setLandmark] = useState('');

  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [authError, setAuthError] = useState(null);
  const [checkedItems, setCheckedItems] = useState({});
  const [timeline, setTimeline] = useState([]);
  const [simulatedDispatch, setSimulatedDispatch] = useState(null);
  const [pendingRescue, setPendingRescue] = useState(null);

  // Initialize versioned localStorage cache for verified Indian helplines
  useEffect(() => {
    cacheVerifiedHelplines();
    getCachedVerifiedHelplines();
  }, []);

  // Track online/offline connectivity for 3-state Connectivity Pill
  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Return-to-Rescue Loop: listen to visibilitychange ONLY when lifebridge_pending_rescue exists
  useEffect(() => {
    const checkPendingRescue = () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const raw = sessionStorage.getItem(PENDING_RESCUE_KEY);
        if (raw) {
          setPendingRescue(JSON.parse(raw));
        }
      } catch {
        // Ignore storage errors
      }
    };

    let hasPending = false;
    try {
      hasPending = Boolean(sessionStorage.getItem(PENDING_RESCUE_KEY));
    } catch {
      hasPending = false;
    }

    if (!hasPending && !pendingRescue) return undefined;

    document.addEventListener('visibilitychange', checkPendingRescue);
    return () => {
      document.removeEventListener('visibilitychange', checkPendingRescue);
    };
  }, [pendingRescue]);

  // 1-Tap Quick Exit / Decoy Screen (Esc to mask, Ctrl+Shift+L to restore)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDecoyActive(true);
      } else if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l')) {
        e.preventDefault();
        setDecoyActive(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Update document.title to match decoy camouflage or active assistant
  useEffect(() => {
    document.title = decoyActive
      ? 'Daily Tech & Campus Blog — Morning Notes'
      : 'LIFEBridge AI — Emergency Triage & Dispatch Assistant';
  }, [decoyActive]);

  const connectivityState = survivalMode
    ? 'survival'
    : !isOnline || !hasApiKey
      ? 'limited'
      : 'connected';

  const appendTimelineEvent = (type, message) => {
    setTimeline((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type,
        message,
        timestamp: new Date().toISOString()
      },
      ...prev
    ]);
  };

  const handleRequestGps = () => {
    if (!navigator.geolocation) {
      appendTimelineEvent('GPS Notice', 'Browser geolocation API unavailable; using manual landmark.');
      return;
    }

    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          isLive: true,
          capturedAt: new Date().toISOString()
        };
        setLocation(nextLoc);
        setGpsLoading(false);
        appendTimelineEvent(
          'GPS Updated',
          `Live GPS locked at ${nextLoc.lat.toFixed(4)}, ${nextLoc.lng.toFixed(4)} (±${Math.round(nextLoc.accuracy)}m)`
        );
      },
      () => {
        setGpsLoading(false);
        // Mark any existing location explicitly as stale Last Known Good Location
        setLocation((prev) => (prev ? { ...prev, isLive: false } : prev));
        appendTimelineEvent(
          'GPS Fallback',
          'Live GPS permission denied or unavailable; retained Last Known Good Location / manual landmark.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  };

  const runAnalysis = async ({ overrideText, overrideVisualContext, overrideScenarioId, overrideGps, overrideLandmark } = {}) => {
    const activeText = overrideText !== undefined ? overrideText : text;
    const activeVisual = overrideVisualContext !== undefined ? overrideVisualContext : visualContext;
    const activeScenario = overrideScenarioId !== undefined ? overrideScenarioId : activeScenarioId;
    const activeGps = overrideGps !== undefined ? overrideGps : location;
    const activeLandmark = overrideLandmark !== undefined ? overrideLandmark : landmark;

    setAnalyzing(true);
    setAuthError(null);
    setCheckedItems({});

    const result = await analyzeEmergency({
      text: activeText,
      visualContext: activeVisual,
      image: imageAttachment,
      audio: audioAttachment,
      gps: activeGps,
      landmark: activeLandmark,
      scenarioId: activeScenario,
      forceOffline: survivalMode || !isOnline
    });

    setAnalyzing(false);

    if (result.authError) {
      setAuthError(result.authError);
      appendTimelineEvent('Auth Alert', result.authError.message);
      return;
    }

    setAnalysis(result);
    appendTimelineEvent(
      result.isSimulated ? 'Demo Simulation Triage' : 'Gemini Live Triage',
      `${result.urgency} (${result.primary_category.replace('_', ' ')}) -> Verified routes: ${result.recommended_contact_ids.join(', ')}`
    );
  };

  const handleSelectScenario = (scenario) => {
    setActiveScenarioId(scenario.id);
    setText(scenario.text);
    setVisualContext(scenario.visualContext);
    setLocation(scenario.gps);
    setLandmark(scenario.landmark);
    setImageAttachment(null);
    setAudioAttachment(null);
    appendTimelineEvent(
      'Fictional Preset Loaded',
      `Loaded "${scenario.labelEn}" (Sample scenario — fictional)`
    );
    runAnalysis({
      overrideText: scenario.text,
      overrideVisualContext: scenario.visualContext,
      overrideScenarioId: scenario.id,
      overrideGps: scenario.gps,
      overrideLandmark: scenario.landmark
    });
  };

  const handleDispatch = ({ channel = 'call', number = '112', smsBody = '', isQuickSos = false }) => {
    const res = executeSafeDispatch({
      channel,
      number,
      smsBody,
      practiceMode,
      isQuickSos,
      onSimulatedDispatch: (payload) => setSimulatedDispatch(payload)
    });

    // Store pending rescue marker for Return-to-Rescue Loop
    const marker = {
      helpline: res.number,
      startedAt: new Date().toISOString(),
      practice: Boolean(res.practiceMode)
    };
    try {
      sessionStorage.setItem(PENDING_RESCUE_KEY, JSON.stringify(marker));
    } catch {
      // Ignore storage errors
    }

    appendTimelineEvent(
      res.blockedRealExecution ? 'Practice Mode Dispatch' : 'Live Dispatch Triggered',
      `${res.channel.toUpperCase()} -> ${res.number}${isQuickSos ? ' (Quick SOS)' : ''}`
    );
  };

  const handleCloseSimulatedDispatch = () => {
    const closedPayload = simulatedDispatch;
    setSimulatedDispatch(null);
    if (closedPayload) {
      const marker = {
        helpline: closedPayload.number || '112',
        startedAt: closedPayload.timestamp || new Date().toISOString(),
        practice: true
      };
      try {
        sessionStorage.setItem(PENDING_RESCUE_KEY, JSON.stringify(marker));
      } catch {
        // Ignore storage errors
      }
      setPendingRescue(marker);
    }
  };

  const handleReportCallOutcome = (outcome) => {
    if (outcome === 'connected') {
      appendTimelineEvent('Call Outcome', 'Call outcome: Connected (user-reported)');
      try {
        sessionStorage.removeItem(PENDING_RESCUE_KEY);
      } catch {
        // Ignore storage errors
      }
      setPendingRescue(null);
    } else if (outcome === 'could_not_connect') {
      appendTimelineEvent('Call Outcome', 'Call outcome: Could not connect (user-reported)');
      setPendingRescue((prev) => (prev ? { ...prev, lastOutcome: 'could_not_connect' } : prev));
    } else if (outcome === 'escalating') {
      appendTimelineEvent('Call Outcome', 'Call outcome: Situation escalating (user-reported)');
      setPendingRescue((prev) => (prev ? { ...prev, lastOutcome: 'escalating' } : prev));
    }
  };

  const handleFocusFollowUp = () => {
    const el = document.getElementById('follow-up-reply-input');
    if (el) {
      el.focus();
      el.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleQuickSos = async ({ capturedAudio }) => {
    const sosText =
      text.trim() ||
      (lang === 'hi'
        ? 'त्वरित SOS सक्रिय — तत्काल आपातकालीन सहायता चाहिए!'
        : 'QUICK SOS ACTIVATED — Immediate emergency assistance needed!');
    if (!text.trim()) {
      setText(sosText);
    }
    appendTimelineEvent(
      'Quick SOS',
      capturedAudio
        ? 'Quick SOS captured consent-based GPS + 3s voice clip.'
        : 'Quick SOS triggered with current location context.'
    );
    await runAnalysis({ overrideText: sosText });
    handleDispatch({
      channel: 'call',
      number: '112',
      isQuickSos: true
    });
  };

  const handleSilentSos = (card) => {
    // 1. Switch immediately into stealth decoy camouflage (0 extra steps)
    setDecoyActive(true);
    // 2. Silently capture GPS & arm 112/181 dispatch packet in the background
    if (navigator.geolocation) {
      handleRequestGps();
    }
    appendTimelineEvent('Silent SOS Armed', `Silent SOS armed (${card.labelEn}) -> 112 & 181`);
    void runAnalysis({
      overrideText: `${card.text} Route to 112 and 181 Women Helpline.`,
      overrideScenarioId: null
    });
  };

  const handleFollowUpSubmit = async (replyText) => {
    const mergedText = `${text}\nUpdate: ${replyText}`.trim();
    setText(mergedText);
    setActiveScenarioId(null);
    appendTimelineEvent('Follow-Up Update', replyText);
    await runAnalysis({ overrideText: mergedText, overrideScenarioId: null });
  };

  const handleToggleChecklist = (idx) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (decoyActive) {
    return (
      <main className="decoy-screen" aria-label="Daily Tech and Campus Blog">
        <article className="decoy-card">
          <div className="section-kicker" style={{ marginBottom: '6px' }}>
            CAMPUS &amp; TECH • 4 MIN READ
          </div>
          <h1
            style={{ margin: '0 0 10px 0', fontSize: '1.35rem', cursor: 'default', userSelect: 'none' }}
            onClick={(e) => {
              if (e.detail === 3) {
                setDecoyActive(false);
              }
            }}
          >
            Morning Notes: Distributed Systems &amp; Campus Study Guide
          </h1>
          <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>
            <strong>Weather:</strong> Partly cloudy, 24°C • Light breeze 8 km/h • Humidity 52%
          </p>
          <p style={{ lineHeight: 1.65 }}>
            Modern client-side web applications increasingly rely on deterministic local state
            machines paired with asynchronous network fallbacks. Keeping core data structures
            immutable ensures predictable rendering even under intermittent campus Wi-Fi.
          </p>
          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '14px 0' }} />
          <h2 style={{ fontSize: '1rem', marginTop: 0 }}>Bookmarked Reading &amp; Lab Links</h2>
          <ul style={{ margin: 0, paddingLeft: '18px', lineHeight: 1.7 }}>
            <li>Chapter 4: Environmental Systems &amp; Water Conservation</li>
            <li>Thermodynamics Lab — Formula Summary Sheet</li>
            <li>Weekly Seminar Notes: Resilient Offline-First Design</li>
          </ul>
        </article>
      </main>
    );
  }

  return (
    <div
      data-colorblind={colorBlindSafe ? 'true' : 'false'}
      data-survival={survivalMode ? 'true' : 'false'}
    >
      <a href="#main-command-center" className="skip-link">
        Skip to main emergency workspace
      </a>

      <TopBar
        lang={lang}
        onToggleLang={() => setLang((prev) => (prev === 'en' ? 'hi' : 'en'))}
        connectivityState={connectivityState}
        colorBlindSafe={colorBlindSafe}
        onToggleColorBlindSafe={() => setColorBlindSafe((prev) => !prev)}
        survivalMode={survivalMode}
        onToggleSurvivalMode={() => setSurvivalMode((prev) => !prev)}
        onOpenVoiceOverlay={() => setVoiceOverlayOpen(true)}
        onQuickExit={() => setDecoyActive(true)}
      />

      <main id="main-command-center" className="command-center">
        <div className="column-stack">
          <ZeroFrictionTriage
            lang={lang}
            text={text}
            onTextChange={(val) => {
              setText(val);
              setActiveScenarioId(null);
            }}
            visualContext={visualContext}
            onVisualContextChange={setVisualContext}
            imageAttachment={imageAttachment}
            onImageChange={setImageAttachment}
            audioAttachment={audioAttachment}
            onAudioChange={setAudioAttachment}
            location={location}
            onRequestGps={handleRequestGps}
            gpsLoading={gpsLoading}
            landmark={landmark}
            onLandmarkChange={setLandmark}
            onAnalyze={(opts) => runAnalysis(opts)}
            onQuickSos={handleQuickSos}
            onSilentSos={handleSilentSos}
            analyzing={analyzing}
          />
        </div>

        <div className="column-stack">
          <VerifiedDialerPanel
            lang={lang}
            analysis={analysis}
            location={location}
            landmark={landmark}
            onDispatch={handleDispatch}
            onListenText={(msg) => speakText(msg, lang)}
            pendingRescue={pendingRescue}
            onReportCallOutcome={handleReportCallOutcome}
            onRetriage={() => runAnalysis()}
            onFocusFollowUp={handleFocusFollowUp}
          />

          {!analysis && !authError ? (
            <section className="card" aria-live="polite">
              <div className="section-kicker" style={{ marginBottom: '6px' }}>
                {lang === 'hi' ? 'एआई ट्रायज प्रतीक्षा' : 'AWAITING TRIAGE'}
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontWeight: 500 }}>
                {lang === 'hi'
                  ? 'AI ट्रायज, डिस्पैच तैयारी ट्रैकिंग, ऑपरेटर टेलीप्रॉम्पटर और रिस्पॉन्डर पैकेट बनाने के लिए कोई आपातकाल चुनें या लिखें।'
                  : 'Select an emergency or describe what is happening to generate AI triage, Dispatch Readiness tracking, Operator Teleprompter, and Responder Packets.'}
              </p>
            </section>
          ) : (
            <>
              <TrustAnalysisCard
                lang={lang}
                analysis={analysis}
                authError={authError}
                onListenText={(msg) => speakText(msg, lang)}
                onSubmitFollowUp={handleFollowUpSubmit}
                checkedItems={checkedItems}
                onToggleChecklistItem={handleToggleChecklist}
                onOpenApiKeyModal={() => setApiKeyModalOpen(true)}
              />

              <RoleBriefingCard
                lang={lang}
                analysis={analysis}
                location={location}
                landmark={landmark}
                practiceMode={practiceMode}
              />

              <CrisisTimeline lang={lang} events={timeline} />
            </>
          )}
        </div>
      </main>

      <footer className="footer-attribution">
        <span>
          <strong>Powered by Google Gemini API &amp; Google AI Studio</strong> • Decoupled
          Intelligence + Deterministic Indian Helpline Firewall
        </span>
        <span>
          Registry Cache: <code>lifebridge_verified_registry_v1</code> • Max Raw Upload: 10 MB
        </span>
      </footer>

      <PracticeDispatchModal
        dispatchPayload={simulatedDispatch}
        onClose={handleCloseSimulatedDispatch}
        lang={lang}
      />

      <BlindVoiceOverlay
        isOpen={voiceOverlayOpen}
        onClose={() => setVoiceOverlayOpen(false)}
        lang={lang}
        analysis={analysis}
        onRunAnalyze={() => runAnalysis()}
        onAppendDictation={(spoken) => setText((prev) => `${prev} ${spoken}`.trim())}
        onConfirmDial={handleDispatch}
      />
    </div>
  );
}
