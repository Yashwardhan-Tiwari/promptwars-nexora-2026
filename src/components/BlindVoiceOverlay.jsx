import React, { useEffect, useRef, useState } from 'react';
import {
  detectVoiceCapabilities,
  parseVoiceCommand,
  speakText,
  stopSpeaking
} from '../utils/voiceAssistant.js';

export default function BlindVoiceOverlay({
  isOpen,
  onClose,
  lang,
  analysis,
  onRunAnalyze,
  onAppendDictation,
  onConfirmDial
}) {
  const [capabilities] = useState(() => detectVoiceCapabilities());
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [pendingDial, setPendingDial] = useState(null);
  const [voiceNotice, setVoiceNotice] = useState('');
  const recognitionRef = useRef(null);
  const isSpeakingRef = useRef(false);
  const wantListeningRef = useRef(false);
  const lastTranscriptRef = useRef({ text: '', time: 0 });

  const speakSafely = (msg) => {
    isSpeakingRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore abort errors
      }
    }
    setListening(false);
    speakText(msg, lang, {
      onEnd: () => {
        isSpeakingRef.current = false;
        if (isOpen && wantListeningRef.current) {
          setTimeout(() => {
            if (isOpen && wantListeningRef.current && !isSpeakingRef.current) {
              startRecognitionInstance();
            }
          }, 250);
        }
      },
      onError: () => {
        isSpeakingRef.current = false;
      }
    });
  };

  useEffect(() => {
    if (!isOpen) {
      wantListeningRef.current = false;
      isSpeakingRef.current = false;
      stopSpeaking();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore stop errors
        }
      }
      setListening(false);
      setInterimTranscript('');
      setPendingDial(null);
      return;
    }

    const intro =
      lang === 'hi'
        ? 'ब्लाइंड वॉइस मोड सक्रिय है। आप कह सकते हैं: Call 112, Call Ambulance, Read Summary, या अपनी स्थिति बोलें।'
        : 'Blind Voice Mode active. Commands: Call 112, Call Ambulance, Read Summary, Analyze, or speak your emergency.';
    setVoiceNotice(intro);
    speakSafely(intro);
  }, [isOpen, lang]);

  if (!isOpen) return null;

  const handleParsedCommand = (rawText) => {
    setTranscript(rawText);
    const cmd = parseVoiceCommand(rawText);

    if (cmd.type === 'REQUEST_DIAL') {
      setPendingDial(cmd);
      const prompt = lang === 'hi' ? cmd.confirmPromptHi : cmd.confirmPromptEn;
      setVoiceNotice(prompt);
      speakSafely(prompt);
      return;
    }

    if (cmd.type === 'CONFIRM_DIAL' && pendingDial) {
      const target = pendingDial;
      setPendingDial(null);
      onConfirmDial({ channel: 'call', number: target.number });
      return;
    }

    if (cmd.type === 'CANCEL_DIAL') {
      setPendingDial(null);
      const msg = lang === 'hi' ? 'कॉल रद्द कर दी गई।' : 'Dial request cancelled.';
      setVoiceNotice(msg);
      speakSafely(msg);
      return;
    }

    if (cmd.type === 'READ_SUMMARY') {
      const summary =
        analysis?.bilingual_summary?.[lang] ||
        (lang === 'hi'
          ? 'अभी कोई विश्लेषण उपलब्ध नहीं है।'
          : 'No analysis summary is available yet.');
      setVoiceNotice(summary);
      speakSafely(summary);
      return;
    }

    if (cmd.type === 'ANALYZE') {
      onRunAnalyze();
      const msg = lang === 'hi' ? 'आपातकालीन विश्लेषण शुरू किया जा रहा है।' : 'Running emergency triage analysis.';
      setVoiceNotice(msg);
      speakSafely(msg);
      return;
    }

    if (cmd.type === 'DICTATION') {
      onAppendDictation(cmd.text);
      const msg =
        lang === 'hi'
          ? `टेक्स्ट जोड़ा गया: ${cmd.text}`
          : `Added to emergency report: ${cmd.text}`;
      setVoiceNotice(msg);
      speakSafely(msg);
    }
  };

  const startRecognitionInstance = () => {
    if (!capabilities.speechRecognitionSupported || isSpeakingRef.current) return;

    const RecognitionCtor = capabilities.RecognitionCtor;
    const recognition = new RecognitionCtor();
    recognition.lang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      if (isSpeakingRef.current) return;
      let interim = '';

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        const chunk = String(res?.[0]?.transcript || '').trim();
        if (!chunk) continue;

        if (!res.isFinal) {
          interim += `${chunk} `;
          continue;
        }

        // Strip accidental TTS echo phrases
        const cleaned = chunk.replace(/^added to emergency report[:\s]*/i, '').trim();
        if (!cleaned) continue;

        // Deduplicate identical consecutive transcripts within 2 seconds
        const now = Date.now();
        if (
          lastTranscriptRef.current.text.toLowerCase() === cleaned.toLowerCase() &&
          now - lastTranscriptRef.current.time < 2000
        ) {
          continue;
        }
        lastTranscriptRef.current = { text: cleaned, time: now };
        setInterimTranscript('');
        handleParsedCommand(cleaned);
      }

      if (interim.trim()) {
        setInterimTranscript(interim.trim());
      }
    };
    recognition.onerror = () => {
      setListening(false);
      if (!isSpeakingRef.current) {
        setVoiceNotice(
          lang === 'hi'
            ? 'वॉइस पहचान में समस्या आई। कृपया पुनः प्रयास करें।'
            : 'Speech recognition encountered an issue. Please try again or use buttons below.'
        );
      }
    };
    recognition.onend = () => {
      setListening(false);
      setInterimTranscript('');
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const toggleListening = () => {
    if (!capabilities.speechRecognitionSupported) return;
    if (listening && recognitionRef.current) {
      wantListeningRef.current = false;
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    wantListeningRef.current = true;
    startRecognitionInstance();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blind-voice-title"
    >
      <div className="modal-panel">
        <div className="card-header">
          <h2 id="blind-voice-title" className="card-title">
            {lang === 'hi' ? 'ब्लाइंड वॉइस असिस्टेंट मोड' : 'Blind Voice Assistant Mode'}
          </h2>
          <button
            type="button"
            className="btn"
            onClick={() => {
              stopSpeaking();
              onClose();
            }}
            aria-label="Close Voice Mode"
          >
            ✕
          </button>
        </div>

        <div className="alert-box alert-MODERATE" aria-live="polite">
          <strong>{lang === 'hi' ? 'स्थिति:' : 'Voice Status:'}</strong> {voiceNotice}
        </div>

        {!capabilities.speechRecognitionSupported && (
          <div className="alert-box alert-HIGH" role="status">
            {lang === 'hi'
              ? 'इस ब्राउज़र में SpeechRecognition उपलब्ध नहीं है। आप नीचे दिए गए Confirm-Before-Dial वॉइस कमांड बटन का उपयोग कर सकते हैं।'
              : 'SpeechRecognition is unavailable in this browser. You can still use SpeechSynthesis readout and accessible Confirm-Before-Dial command buttons below.'}
          </div>
        )}

        {pendingDial && (
          <div className="alert-box alert-CRITICAL" role="alert" aria-live="assertive">
            <p style={{ margin: '0 0 10px 0', fontWeight: 800 }}>
              {lang === 'hi' ? pendingDial.confirmPromptHi : pendingDial.confirmPromptEn}
            </p>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-sos"
                onClick={() => {
                  const target = pendingDial;
                  setPendingDial(null);
                  onConfirmDial({ channel: 'call', number: target.number });
                }}
              >
                {lang === 'hi' ? 'पुष्टि करें (Confirm Dial)' : 'Confirm'}
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => handleParsedCommand('Cancel')}
              >
                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
            </div>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
          {capabilities.speechRecognitionSupported && (
            <button type="button" className="btn btn-primary" onClick={toggleListening}>
              {listening
                ? lang === 'hi'
                  ? '■ सुनना रोकें'
                  : '■ Stop Listening'
                : lang === 'hi'
                  ? 'वॉइस कमांड बोलें'
                  : 'Start Voice Command'}
            </button>
          )}
          <button
            type="button"
            className="btn"
            onClick={() => handleParsedCommand('Call 112')}
          >
            {lang === 'hi' ? '"Call 112" बोलें/सिमुलेट करें' : 'Voice Command: "Call 112"'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => handleParsedCommand('Call Ambulance')}
          >
            {lang === 'hi' ? '"Call Ambulance"' : 'Voice Command: "Call Ambulance"'}
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => handleParsedCommand('Read Summary')}
          >
            {lang === 'hi' ? 'सारांश सुनें' : 'Read Summary'}
          </button>
        </div>

        {interimTranscript && (
          <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
            Listening: &ldquo;{interimTranscript}&rdquo;
          </p>
        )}

        {transcript && (
          <p style={{ fontSize: '0.88rem' }}>
            <strong>{lang === 'hi' ? 'सुना गया:' : 'Heard:'}</strong> "{transcript}"
          </p>
        )}
      </div>
    </div>
  );
}
