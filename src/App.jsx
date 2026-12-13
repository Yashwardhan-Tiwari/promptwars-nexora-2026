import React, { useEffect, useState } from 'react';
import BlindVoiceOverlay from './components/BlindVoiceOverlay.jsx';
import CrisisTimeline from './components/CrisisTimeline.jsx';
import DecoyBlogScreen from './components/DecoyBlogScreen.jsx';
import ImmediateSafetyCard from './components/ImmediateSafetyCard.jsx';
import PracticeDispatchModal from './components/PracticeDispatchModal.jsx';
import RoleBriefingCard from './components/RoleBriefingCard.jsx';
import TopBar from './components/TopBar.jsx';
import TrustAnalysisCard from './components/TrustAnalysisCard.jsx';
import VerifiedDialerPanel from './components/VerifiedDialerPanel.jsx';
import ZeroFrictionTriage from './components/ZeroFrictionTriage.jsx';
import { useEmergencyConnectivity } from './hooks/useEmergencyConnectivity.js';
import { getUiStrings } from './constants/languages.js';
import { analyzeEmergency } from './services/geminiService.js';
import { executeSafeDispatch } from './utils/dispatchHandler.js';
import { speakText } from './utils/voiceAssistant.js';

const PENDING_RESCUE_KEY = 'lifebridge_pending_rescue';

export default function App() {
  const [lang, setLang] = useState('en');
  const [practiceMode] = useState(false);
  const [decoyActive, setDecoyActive] = useState(false);
  const [colorBlindSafe, setColorBlindSafe] = useState(false);
  const [survivalMode, setSurvivalMode] = useState(false);
  const { isOnline, connectivityState } = useEmergencyConnectivity(survivalMode);

  const [voiceOverlayOpen, setVoiceOverlayOpen] = useState(false);

  const [text, setText] = useState('');
  const [visualContext, setVisualContext] = useState('');
  const [imageAttachment, setImageAttachment] = useState(null);
  const [audioAttachment, setAudioAttachment] = useState(null);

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

  useEffect(() => {
    document.title = decoyActive
      ? 'Daily Tech & Campus Blog — Morning Notes'
      : 'LIFEBridge AI — Emergency Triage & Dispatch Assistant';
  }, [decoyActive]);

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
        setLocation((prev) => (prev ? { ...prev, isLive: false } : prev));
        appendTimelineEvent(
          'GPS Fallback',
          'Live GPS permission denied or unavailable; retained Last Known Good Location / manual landmark.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 30000 }
    );
  };

  const runAnalysis = async ({
    overrideText,
    overrideVisualContext,
    overrideGps,
    overrideLandmark
  } = {}) => {
    const activeText = overrideText !== undefined ? overrideText : text;
    const activeVisual =
      overrideVisualContext !== undefined ? overrideVisualContext : visualContext;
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
      forceOffline: survivalMode || !isOnline,
      targetLanguage: lang
    });

    setAnalyzing(false);

    if (result.authError) {
      setAuthError(result.authError);
      appendTimelineEvent('Service Alert', result.authError.message);
      return;
    }

    setAnalysis(result);
    appendTimelineEvent(
      result.isSimulated ? 'Offline Triage' : 'Gemini Live Triage',
      `${result.urgency} (${result.primary_category.replace('_', ' ')}) -> Verified routes: ${result.recommended_contact_ids.join(', ')}`
    );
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
      res.blockedRealExecution ? 'Simulated Dispatch' : 'Live Dispatch Triggered',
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
    setDecoyActive(true);
    if (navigator.geolocation) {
      handleRequestGps();
    }
    appendTimelineEvent('Silent SOS Armed', `Silent SOS armed (${card.labelEn}) -> 112 & 181`);
    void runAnalysis({
      overrideText: `${card.text} Route to 112 and 181 Women Helpline.`
    });
  };

  const handleFollowUpSubmit = async (replyText) => {
    const mergedText = `${text}\nUpdate: ${replyText}`.trim();
    setText(mergedText);
    appendTimelineEvent('Follow-Up Update', replyText);
    await runAnalysis({ overrideText: mergedText });
  };

  const handleToggleChecklist = (idx) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  if (decoyActive) {
    return <DecoyBlogScreen onRestore={() => setDecoyActive(false)} />;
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
        onSelectLang={setLang}
        connectivityState={connectivityState}
        colorBlindSafe={colorBlindSafe}
        onToggleColorBlindSafe={() => setColorBlindSafe((prev) => !prev)}
        survivalMode={survivalMode}
        onToggleSurvivalMode={() => setSurvivalMode((prev) => !prev)}
        onOpenVoiceOverlay={() => setVoiceOverlayOpen(true)}
        onQuickExit={() => setDecoyActive(true)}
      />

      <main id="main-command-center" className="command-center-2col">
        {/* Left Column: Intake + Verified Calling Panel directly below */}
        <div className="column-stack">
          <ZeroFrictionTriage
            lang={lang}
            text={text}
            onTextChange={setText}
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
        </div>

        {/* Right Column: Immediate Safety Checklist at top, Triage & Crisis Timeline in bottom-right */}
        <div className="column-stack">
          <ImmediateSafetyCard
            lang={lang}
            analysis={analysis}
            checkedItems={checkedItems}
            onToggleChecklistItem={handleToggleChecklist}
          />

          {!analysis && !authError ? (
            <section className="card" aria-live="polite">
              <div className="section-kicker" style={{ marginBottom: '6px' }}>
                {lang === 'hi' ? 'एआई ट्रायज प्रतीक्षा' : 'AWAITING TRIAGE'}
              </div>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontWeight: 500 }}>
                {getUiStrings(lang).awaitingTriage}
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
        <span>{getUiStrings(lang).footerDisclaimer}</span>
        <span>
          <a
            href="https://github.com/Yashwardhan-Tiwari/promptwars-nexora-2026"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub Repository
          </a>
          {' • '}
          <a
            href="https://github.com/Yashwardhan-Tiwari/promptwars-nexora-2026#readme"
            target="_blank"
            rel="noopener noreferrer"
          >
            README.md
          </a>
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
