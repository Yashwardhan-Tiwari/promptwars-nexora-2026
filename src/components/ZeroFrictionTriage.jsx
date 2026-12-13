import React, { useRef, useState } from 'react';
import { getUiStrings } from '../constants/languages.js';
import {
  blobToBase64,
  buildGoogleMapsUrl,
  compressImageToCanvas,
  formatLocationStatus,
  getSupportedAudioMimeType,
  validateMediaFile
} from '../utils/validators.js';

const COMMON_EMERGENCIES = [
  {
    id: 'medical_cardiac',
    labelEn: 'Medical / Cardiac',
    labelHi: 'चिकित्सा / हृदय',
    text: 'Medical emergency: person experiencing severe chest pain, high fever, or breathing difficulty. Need urgent 108 ambulance.'
  },
  {
    id: 'road_accident',
    labelEn: 'Road Accident',
    labelHi: 'सड़क दुर्घटना',
    text: 'Road accident on highway with vehicle collision and injured occupants. Need 112 police and 108 ambulance.'
  },
  {
    id: 'fire_gas',
    labelEn: 'Fire / Gas Leak',
    labelHi: 'आग / गैस रिसाव',
    text: 'Active fire or gas leak reported with smoke and risk of entrapment. Need 101 Fire & Rescue immediately.'
  },
  {
    id: 'flood_rescue',
    labelEn: 'Flood / Rescue',
    labelHi: 'बाढ़ / बचाव',
    text: 'Floodwater rising rapidly and people are stranded with roads blocked. Need 112 and 1078 NDMA rescue.'
  },
  {
    id: 'safety_child_women',
    labelEn: 'Safety / Child & Women',
    labelHi: 'सुरक्षा / महिला एवं बाल',
    text: 'Urgent personal safety threat involving a child or woman in distress. Need 112, 1091, or 1098 assistance.'
  }
];

const CONTEXT_CHIPS = [
  { id: 'life_threatening', labelEn: 'Life-threatening', labelHi: 'जानलेवा स्थिति' },
  { id: 'injuries_unconscious', labelEn: 'Injuries / Unconscious', labelHi: 'चोट / बेहोशी' },
  { id: 'active_hazard', labelEn: 'Active Hazard', labelHi: 'सक्रिय खतरा' },
  { id: 'people_trapped', labelEn: 'People Trapped', labelHi: 'लोग फंसे हैं' }
];

const SILENT_SOS_CARDS = [
  {
    id: 'domestic_danger',
    icon: '🏠',
    labelEn: 'Domestic Danger / Unsafe at Home',
    labelHi: 'घरेलू खतरा / घर पर असुरक्षित',
    text: 'SILENT SOS: Domestic danger / unsafe at home. Cannot speak safely. Requesting discreet 112 and 181 Women Helpline support.'
  },
  {
    id: 'intruder_threat',
    icon: '🚪',
    labelEn: 'Intruder / Threat Nearby',
    labelHi: 'घुसपैठिया / पास में खतरा',
    text: 'SILENT SOS: Intruder or immediate physical threat nearby. Cannot speak aloud. Requesting urgent 112 police dispatch.'
  },
  {
    id: 'medical_cant_speak',
    icon: '🩺',
    labelEn: 'Medical / Cannot Speak',
    labelHi: 'चिकित्सा / बोलने में असमर्थ',
    text: 'SILENT SOS: Medical emergency, caller unable to speak. Requesting 112 and 108 ambulance dispatch to shared location.'
  }
];

export default function ZeroFrictionTriage({
  lang,
  text,
  onTextChange,
  visualContext,
  onVisualContextChange,
  imageAttachment,
  onImageChange,
  audioAttachment,
  onAudioChange,
  location,
  onRequestGps,
  gpsLoading,
  landmark,
  onLandmarkChange,
  onAnalyze,
  onQuickSos,
  onSilentSos,
  analyzing
}) {
  const imageInputRef = useRef(null);
  const audioInputRef = useRef(null);
  const recorderRef = useRef(null);
  const silentPanelRef = useRef(null);

  const [selectedType, setSelectedType] = useState(null);
  const [otherOpen, setOtherOpen] = useState(false);
  const [silentOpen, setSilentOpen] = useState(false);
  const [silentPulse, setSilentPulse] = useState(false);
  const [selectedChips, setSelectedChips] = useState([]);
  const [peopleAffected, setPeopleAffected] = useState('');

  const [mediaError, setMediaError] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(0);
  const ui = getUiStrings(lang);

  const handleSelectCommon = (item) => {
    if (selectedType === item.id) {
      setSelectedType(null);
      onTextChange('');
      return;
    }
    setSelectedType(item.id);
    setOtherOpen(false);
    setSilentOpen(false);
    onTextChange(item.text);
  };

  const handleOpenOther = () => {
    if (otherOpen) {
      setOtherOpen(false);
      setSelectedType(null);
      return;
    }
    setSelectedType('other');
    setOtherOpen(true);
    setSilentOpen(false);
  };

  const toggleChip = (chipId) => {
    setSelectedChips((prev) =>
      prev.includes(chipId) ? prev.filter((c) => c !== chipId) : [...prev, chipId]
    );
  };

  const handleAnalyzeClick = () => {
    if (otherOpen) {
      const chipLabels = CONTEXT_CHIPS.filter((c) => selectedChips.includes(c.id)).map(
        (c) => c.labelEn
      );
      const parts = [
        text.trim(),
        chipLabels.length > 0 ? `Context: ${chipLabels.join(', ')}.` : '',
        peopleAffected.trim() ? `People affected: ${peopleAffected.trim()}.` : '',
        landmark.trim() ? `Landmark/Floor: ${landmark.trim()}.` : ''
      ].filter(Boolean);
      onAnalyze({ overrideText: parts.join(' ') });
      return;
    }
    onAnalyze();
  };

  const handleImageUpload = async (e) => {
    setMediaError('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageToCanvas(file);
      onImageChange(compressed);
    } catch (err) {
      setMediaError(err.message || 'Image upload failed.');
    }
    e.target.value = '';
  };

  const handleAudioUpload = async (e) => {
    setMediaError('');
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateMediaFile(file, 'audio');
    if (!check.valid) {
      setMediaError(check.error);
      e.target.value = '';
      return;
    }
    try {
      const base64 = await blobToBase64(file);
      onAudioChange({
        base64,
        mimeType: check.mimeType,
        size: file.size,
        name: file.name
      });
    } catch (err) {
      setMediaError(err.message || 'Audio upload failed.');
    }
    e.target.value = '';
  };

  const startVoiceRecording = async ({ autoStopSeconds = null } = {}) => {
    setMediaError('');
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMediaError(
        lang === 'hi'
          ? 'इस ब्राउज़र में लाइव माइक्रोफ़ोन रिकॉर्डिंग समर्थित नहीं है।'
          : 'Live microphone recording is not supported in this browser.'
      );
      return null;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = getSupportedAudioMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      const chunks = [];
      recorderRef.current = recorder;

      return await new Promise((resolve) => {
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) chunks.push(ev.data);
        };
        recorder.onstop = async () => {
          stream.getTracks().forEach((t) => t.stop());
          setIsRecording(false);
          setSosCountdown(0);
          const finalMime = (recorder.mimeType || mimeType || 'audio/webm').split(';')[0];
          const blob = new Blob(chunks, { type: finalMime });
          if (blob.size > 0) {
            const base64 = await blobToBase64(blob);
            const audioObj = {
              base64,
              mimeType: finalMime,
              size: blob.size,
              name: `voice-capture.${finalMime.includes('mp4') ? 'm4a' : 'webm'}`
            };
            onAudioChange(audioObj);
            resolve(audioObj);
          } else {
            resolve(null);
          }
        };

        setIsRecording(true);
        recorder.start();

        if (autoStopSeconds) {
          let remaining = autoStopSeconds;
          setSosCountdown(remaining);
          const iv = setInterval(() => {
            remaining -= 1;
            setSosCountdown(Math.max(0, remaining));
            if (remaining <= 0) {
              clearInterval(iv);
            }
          }, 1000);

          setTimeout(() => {
            clearInterval(iv);
            if (recorder.state === 'recording') {
              recorder.stop();
            }
          }, autoStopSeconds * 1000);
        }
      });
    } catch {
      setIsRecording(false);
      setSosCountdown(0);
      setMediaError(
        lang === 'hi'
          ? 'माइक्रोफ़ोन अनुमति अस्वीकृत या अनुपलब्ध।'
          : 'Microphone permission denied or unavailable.'
      );
      return null;
    }
  };

  const stopVoiceRecording = () => {
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
  };

  const handleQuickSosClick = async () => {
    if (onRequestGps) {
      onRequestGps();
    }
    let capturedAudio = audioAttachment;
    if (!capturedAudio && navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined') {
      capturedAudio = await startVoiceRecording({ autoStopSeconds: 2 });
    }
    onQuickSos({ capturedAudio });
  };

  const mapsUrl =
    location && typeof location.lat === 'number' && typeof location.lng === 'number'
      ? buildGoogleMapsUrl(location.lat, location.lng)
      : null;

  return (
    <section className="card" aria-labelledby="triage-input-heading">
      <div className="card-header">
        <div>
          <div className="section-kicker">
            {lang === 'hi' ? 'त्वरित आपातकालीन इनपुट' : 'EMERGENCY INTAKE'}
          </div>
          <h2 id="triage-input-heading" className="card-title">
            {ui.commonEmergencies}
          </h2>
        </div>
        <button
          type="button"
          className="btn btn-sos"
          onClick={handleQuickSosClick}
          disabled={analyzing || sosCountdown > 0}
          title="Capture GPS and 2 sec audio for immediate 112 dispatch"
        >
          {sosCountdown > 0
            ? lang === 'hi'
              ? `● SOS रिकॉर्डिंग (${sosCountdown} sec)...`
              : `● SOS Recording (${sosCountdown} sec)...`
            : ui.quickSos}
        </button>
      </div>

      {/* Silent SOS (First Position) + Common Emergencies + Other Emergency */}
      <div style={{ marginBottom: '14px' }}>
        <div className="scenario-grid">
          <button
            type="button"
            className={`scenario-pill scenario-pill-silent ${silentOpen ? 'scenario-pill-silent-active' : ''}`}
            onClick={() => {
              const nextOpen = !silentOpen;
              setSilentOpen(nextOpen);
              setOtherOpen(false);
              if (nextOpen) {
                setSilentPulse(true);
                setTimeout(() => {
                  const el = silentPanelRef.current;
                  if (el) {
                    const headerOffset = 136;
                    const y = el.getBoundingClientRect().top + window.scrollY - headerOffset;
                    window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
                  }
                }, 50);
                setTimeout(() => setSilentPulse(false), 1200);
              }
            }}
          >
            <span className="scenario-tag">STEALTH • ZERO-TYPING</span>
            <strong>{ui.silentSos}</strong>
          </button>
          {COMMON_EMERGENCIES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`scenario-pill ${selectedType === item.id ? 'scenario-pill-active' : ''}`}
              onClick={() => handleSelectCommon(item)}
            >
              <strong>{lang === 'hi' ? item.labelHi : item.labelEn}</strong>
            </button>
          ))}
          <button
            type="button"
            className={`scenario-pill scenario-pill-other ${otherOpen ? 'scenario-pill-active' : ''}`}
            onClick={handleOpenOther}
          >
            <strong>{lang === 'hi' ? '+ अन्य आपातकाल' : '+ Other Emergency'}</strong>
          </button>
        </div>
      </div>

      {/* Silent / Discreet SOS (Zero-Typing Mode) */}
      {silentOpen && (
        <div
          ref={silentPanelRef}
          className={`guided-other-panel silent-sos-target ${silentPulse ? 'silent-sos-pulse' : ''}`}
          role="region"
          aria-label="Silent SOS Zero-Typing Mode"
        >
          <div className="section-kicker" style={{ marginBottom: '6px' }}>
            {lang === 'hi'
              ? 'साइलेंट SOS — कोई आवाज़ नहीं, कोई टाइपिंग नहीं'
              : 'SILENT SOS — ZERO AUDIO, ZERO TYPING'}
          </div>
          <p style={{ margin: '0 0 10px 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            {lang === 'hi'
              ? '112 और 181 (महिला हेल्पलाइन) के लिए तुरंत साइलेंट टेक्स्ट/WhatsApp पैकेट बनाने हेतु एक कार्ड चुनें:'
              : 'Tap a quiet card to silently arm a 112 & 181 (Women Helpline) dispatch packet and switch immediately to stealth camouflage:'}
          </p>
          <p style={{ margin: '0 0 10px 0', fontSize: '11px', color: 'var(--text-secondary)' }}>
            {lang === 'hi'
              ? 'संकेत: वापस आने के लिए Ctrl+Shift+L दबाएं या ब्लॉग शीर्षक पर ट्रिपल-क्लिक करें।'
              : 'Tip: Re-enter anytime via Ctrl+Shift+L or triple-clicking the blog article title.'}
          </p>
          <div className="silent-sos-grid">
            {SILENT_SOS_CARDS.map((card) => (
              <button
                key={card.id}
                type="button"
                className="silent-sos-card"
                onClick={() => {
                  onTextChange(card.text);
                  onSilentSos?.(card);
                }}
              >
                <span aria-hidden="true" style={{ fontSize: '1.35rem' }}>{card.icon}</span>
                <strong>{lang === 'hi' ? card.labelHi : card.labelEn}</strong>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Custom Emergency Guided Panel */}
      {otherOpen && (
        <div className="guided-other-panel" role="region" aria-label="Custom Emergency Guided Panel">
          <div className="section-kicker" style={{ marginBottom: '8px' }}>
            {lang === 'hi' ? 'कस्टम आपातकालीन विवरण' : 'CUSTOM EMERGENCY GUIDED INTAKE'}
          </div>

          <div style={{ marginBottom: '10px' }}>
            <span className="form-label" style={{ fontSize: '0.82rem' }}>
              {lang === 'hi' ? 'त्वरित संदर्भ चुनें:' : 'Quick Context Chips:'}
            </span>
            <div className="context-chips-row">
              {CONTEXT_CHIPS.map((chip) => {
                const active = selectedChips.includes(chip.id);
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={active}
                    className={`context-chip ${active ? 'context-chip-active' : ''}`}
                    onClick={() => toggleChip(chip.id)}
                  >
                    {active ? '✓ ' : ''}
                    {lang === 'hi' ? chip.labelHi : chip.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
            <div>
              <label htmlFor="other-people-affected" className="form-label" style={{ fontSize: '0.8rem' }}>
                {lang === 'hi' ? 'प्रभावित लोगों की संख्या' : 'People Affected'}
              </label>
              <input
                id="other-people-affected"
                type="text"
                className="input-text"
                value={peopleAffected}
                onChange={(e) => setPeopleAffected(e.target.value)}
                placeholder={lang === 'hi' ? 'जैसे: 2 या 0' : 'e.g. 2 or 0'}
              />
            </div>
            <div>
              <label htmlFor="other-floor-landmark" className="form-label" style={{ fontSize: '0.8rem' }}>
                {lang === 'hi' ? 'सटीक लैंडमार्क / मंजिल' : 'Exact Landmark / Floor'}
              </label>
              <input
                id="other-floor-landmark"
                type="text"
                className="input-text"
                value={landmark}
                onChange={(e) => onLandmarkChange(e.target.value)}
                placeholder={lang === 'hi' ? 'जैसे: दूसरी मंजिल, लैब 3' : 'e.g. 2nd Floor, Lab 3'}
              />
            </div>
          </div>
        </div>
      )}

      {/* Main Emergency Textarea */}
      <div>
        <label htmlFor="emergency-description" className="form-label">
          {otherOpen
            ? lang === 'hi'
              ? 'क्या हो रहा है? (बिजली, रसायन, सांप काटना, भूस्खलन आदि)'
              : 'What is happening?'
            : ui.whatIsEmergency}
        </label>
        <textarea
          id="emergency-description"
          className="textarea-emergency"
          value={text}
          onChange={(e) => onTextChange(e.target.value)}
          placeholder={
            lang === 'hi'
              ? 'अंग्रेजी, हिंदी या हिंग्लिश में स्थिति लिखें (जैसे: बिजली का तार गिरा है, रासायनिक रिसाव, सांप काटना)...'
              : 'Describe what is happening in English, Hindi, or Hinglish (e.g., electrical hazard, chemical spill, snakebite, collapse)...'
          }
        />
      </div>

      {visualContext && (
        <div style={{ marginTop: '8px' }}>
          <label htmlFor="visual-context-note" className="form-label">
            {lang === 'hi' ? 'दृश्य / फोटो संदर्भ नोट' : 'Visual / Scene Context Note'}
          </label>
          <input
            id="visual-context-note"
            type="text"
            className="input-text"
            value={visualContext}
            onChange={(e) => onVisualContextChange(e.target.value)}
          />
        </div>
      )}

      {/* Multimodal Upload & Recording Controls */}
      <div className="media-row">
        <input
          ref={imageInputRef}
          id="photo-upload-input"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          className="sr-only"
          onChange={handleImageUpload}
        />
        <button
          type="button"
          className="btn"
          onClick={() => imageInputRef.current?.click()}
        >
          {lang === 'hi' ? 'फोटो / स्क्रीनशॉट जोड़ें' : 'Upload Photo / Screenshot'}
        </button>

        {!isRecording ? (
          <button
            type="button"
            className="btn"
            onClick={() => startVoiceRecording()}
          >
            {lang === 'hi' ? 'वॉइस रिकॉर्ड करें' : 'Record Voice'}
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-sos"
            onClick={stopVoiceRecording}
          >
            {lang === 'hi' ? '■ रिकॉर्डिंग रोकें' : '■ Stop Recording'}
          </button>
        )}

        <input
          ref={audioInputRef}
          id="audio-upload-input"
          type="file"
          accept="audio/*"
          className="sr-only"
          onChange={handleAudioUpload}
        />
        <button
          type="button"
          className="btn"
          onClick={() => audioInputRef.current?.click()}
        >
          {lang === 'hi' ? 'ऑडियो फ़ाइल अपलोड' : 'Upload Audio'}
        </button>
      </div>

      {mediaError && (
        <div className="alert-box alert-CRITICAL" role="alert" style={{ marginTop: '10px' }}>
          {mediaError}
        </div>
      )}

      {imageAttachment && (
        <div className="preview-box">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <img
              src={imageAttachment.dataUrl}
              alt="Compressed emergency scene preview"
              className="preview-thumb"
            />
            <div>
              <strong>
                {lang === 'hi' ? 'कम्प्रेस्ड फोटो तैयार' : 'Compressed Photo Ready'}
              </strong>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {imageAttachment.width}×{imageAttachment.height}px • JPEG 0.8 •{' '}
                {Math.round(imageAttachment.compressedSize / 1024)} KB
              </div>
            </div>
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => onImageChange(null)}
            aria-label="Remove uploaded photo"
          >
            ✕
          </button>
        </div>
      )}

      {audioAttachment && (
        <div className="preview-box">
          <div>
            <strong>
              {lang === 'hi' ? 'ऑडियो संलग्न:' : 'Audio Attached:'}
            </strong>{' '}
            {audioAttachment.name} ({Math.max(1, Math.round(audioAttachment.size / 1024))} KB,{' '}
            {audioAttachment.mimeType})
          </div>
          <button
            type="button"
            className="btn"
            onClick={() => onAudioChange(null)}
            aria-label="Remove attached audio"
          >
            ✕
          </button>
        </div>
      )}

      {/* GPS & Manual Landmark Bar */}
      <div className="gps-bar">
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '8px', alignItems: 'center' }}>
          <div>
            <div style={{ fontWeight: 800, fontSize: '0.85rem' }}>
              {formatLocationStatus(location, lang)}
            </div>
            {location && typeof location.lat === 'number' && (
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                <code>
                  {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
                </code>{' '}
                {mapsUrl && (
                  <a href={mapsUrl} target="_blank" rel="noopener noreferrer">
                    ({lang === 'hi' ? 'Google Maps खोलें' : 'Open Google Maps'})
                  </a>
                )}
              </div>
            )}
          </div>
          <button
            type="button"
            className="btn"
            onClick={onRequestGps}
            disabled={gpsLoading}
          >
            {gpsLoading
              ? lang === 'hi'
                ? 'GPS प्राप्त हो रहा है...'
                : 'Locating...'
              : lang === 'hi'
                ? 'लाइव GPS अपडेट करें'
                : 'Refresh Live GPS'}
          </button>
        </div>

        {!otherOpen && (
          <div>
            <label htmlFor="manual-landmark" className="form-label">
              {lang === 'hi'
                ? 'नजदीकी लैंडमार्क / पता (वैकल्पिक)'
                : 'Manual Landmark / Street Reference'}
            </label>
            <input
              id="manual-landmark"
              type="text"
              className="input-text"
              value={landmark}
              onChange={(e) => onLandmarkChange(e.target.value)}
              placeholder={
                lang === 'hi'
                  ? 'जैसे: मेट्रो गेट 2 के पास, मुख्य बाजार के सामने'
                  : 'e.g., Near Central School Gate, opposite Water Tank'
              }
            />
          </div>
        )}
      </div>

      {/* Primary Action */}
      <div style={{ marginTop: '14px' }}>
        <button
          type="button"
          className="btn btn-primary"
          style={{ width: '100%', minHeight: '48px', fontSize: '1rem' }}
          onClick={handleAnalyzeClick}
          disabled={analyzing || (!text.trim() && !imageAttachment && !audioAttachment)}
        >
          {analyzing
            ? lang === 'hi'
              ? 'सत्यापित विश्लेषण जारी है...'
              : 'Analyzing & Mapping Verified Helplines...'
            : ui.analyzeBtn}
        </button>
      </div>
    </section>
  );
}
