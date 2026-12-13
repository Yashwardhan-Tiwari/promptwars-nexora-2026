import React, { useEffect, useRef, useState } from 'react';
import { buildGoogleMapsUrl, formatResponderBrief } from '../utils/validators.js';

const ROLES = [
  { key: 'rescue_police', labelEn: 'Rescue / Police', labelHi: 'बचाव / पुलिस' },
  { key: 'medical', labelEn: 'Medical / Ambulance', labelHi: 'चिकित्सा / एम्बुलेंस' },
  { key: 'ngo_shelter', labelEn: 'NGO / Shelter', labelHi: 'एनजीओ / आश्रय' }
];

export default function RoleBriefingCard({
  lang,
  analysis,
  location,
  landmark,
  practiceMode = true
}) {
  const [activeTab, setActiveTab] = useState(0);
  const [hidePhones, setHidePhones] = useState(true);
  const [hideNames, setHideNames] = useState(true);
  const [copyFeedback, setCopyFeedback] = useState('');
  const [sharePreview, setSharePreview] = useState(null);
  const tabRefs = useRef([]);

  useEffect(() => {
    const category = String(analysis?.primary_category || '').toLowerCase();
    setActiveTab(category === 'medical' ? 1 : 0);
  }, [analysis]);

  const currentRole = ROLES[activeTab];
  const mapsUrl =
    location && typeof location.lat === 'number' && typeof location.lng === 'number'
      ? buildGoogleMapsUrl(location.lat, location.lng)
      : null;

  const formattedBrief = analysis
    ? formatResponderBrief({
        roleKey: currentRole.key,
        roleLabel: lang === 'hi' ? currentRole.labelHi : currentRole.labelEn,
        analysis,
        location,
        landmark,
        privacyOptions: { hidePhones, hideNames }
      })
    : lang === 'hi'
      ? 'विश्लेषण चलाने के बाद भूमिका-विशिष्ट प्रतिक्रिया ब्रीफ यहाँ तैयार होगा।'
      : 'Run an analysis to generate role-specific responder packets with Safe-to-Share privacy controls.';

  const handleTabKeyDown = (e, idx) => {
    let nextIdx = idx;
    if (e.key === 'ArrowRight') {
      nextIdx = (idx + 1) % ROLES.length;
    } else if (e.key === 'ArrowLeft') {
      nextIdx = (idx - 1 + ROLES.length) % ROLES.length;
    } else if (e.key === 'Home') {
      nextIdx = 0;
    } else if (e.key === 'End') {
      nextIdx = ROLES.length - 1;
    } else {
      return;
    }
    e.preventDefault();
    setActiveTab(nextIdx);
    tabRefs.current[nextIdx]?.focus();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedBrief);
      setCopyFeedback(lang === 'hi' ? 'कॉपी हो गया!' : 'Copied Brief + Maps Link!');
      setTimeout(() => setCopyFeedback(''), 2500);
    } catch {
      setCopyFeedback(lang === 'hi' ? 'क्लिपबोर्ड अनुपलब्ध' : 'Clipboard unavailable');
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([formattedBrief], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lifebridge-${currentRole.key}-brief.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(formattedBrief)}`;

  const handlePrepareWhatsApp = () => {
    if (!analysis) return;
    if (practiceMode) {
      setSharePreview({
        channel: 'WhatsApp (Practice Simulation)',
        url: whatsappUrl,
        payload: formattedBrief
      });
      return;
    }
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  const handleShareBrief = async () => {
    if (!analysis) return;
    if (practiceMode) {
      setSharePreview({
        channel: 'Native Share Sheet (Practice Simulation)',
        url: whatsappUrl,
        payload: formattedBrief
      });
      return;
    }

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'LIFEBridge Emergency Brief',
          text: formattedBrief
        });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }

    // Fallback on unsupported desktop browsers
    const opened = window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    if (!opened) {
      await handleCopy();
    }
  };

  return (
    <section className="card" aria-labelledby="role-brief-heading">
      <div className="card-header">
        <h2 id="role-brief-heading" className="card-title">
          {lang === 'hi'
            ? 'भूमिका-आधारित रिस्पॉन्डर पैकेट'
            : 'Role-Based Responder Packets'}
        </h2>
        {mapsUrl && (
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer" className="badge badge-verified">
            {lang === 'hi' ? 'Google Maps लिंक' : 'Google Maps Link ↗'}
          </a>
        )}
      </div>

      {/* Keyboard-Accessible Tabs */}
      <div className="tablist" role="tablist" aria-label="Responder packet roles">
        {ROLES.map((role, idx) => {
          const selected = activeTab === idx;
          return (
            <button
              key={role.key}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              id={`role-tab-${role.key}`}
              aria-selected={selected}
              aria-controls={`role-panel-${role.key}`}
              tabIndex={selected ? 0 : -1}
              className="tab-btn"
              onClick={() => setActiveTab(idx)}
              onKeyDown={(e) => handleTabKeyDown(e, idx)}
            >
              {lang === 'hi' ? role.labelHi : role.labelEn}
            </button>
          );
        })}
      </div>

      {/* Safe-to-Share Privacy Toggles */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '14px',
          marginBottom: '12px',
          padding: '8px 10px',
          borderRadius: '8px',
          background: 'var(--bg-subtle)',
          border: '1.5px solid var(--border-color)'
        }}
      >
        <strong style={{ fontSize: '0.85rem' }}>
          {lang === 'hi' ? 'सुरक्षित-साझा गोपनीयता:' : 'Safe-to-Share Privacy:'}
        </strong>
        <label htmlFor="privacy-hide-phones" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
          <input
            id="privacy-hide-phones"
            type="checkbox"
            checked={hidePhones}
            onChange={(e) => setHidePhones(e.target.checked)}
          />
          <span>{lang === 'hi' ? 'फोन नंबर छुपाएं' : 'Hide Phone Numbers'}</span>
        </label>
        <label htmlFor="privacy-hide-names" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
          <input
            id="privacy-hide-names"
            type="checkbox"
            checked={hideNames}
            onChange={(e) => setHideNames(e.target.checked)}
          />
          <span>{lang === 'hi' ? 'व्यक्तिगत नाम छुपाएं' : 'Hide Personal Names'}</span>
        </label>
      </div>

      {/* Active Tab Panel */}
      <div
        role="tabpanel"
        id={`role-panel-${currentRole.key}`}
        aria-labelledby={`role-tab-${currentRole.key}`}
      >
        <pre className="brief-pre">{formattedBrief}</pre>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center', marginTop: '12px' }}>
        <button type="button" className="btn btn-primary" onClick={handleCopy} disabled={!analysis}>
          {lang === 'hi' ? 'ब्रीफ + मैप्स लिंक कॉपी करें' : 'Copy Brief + Maps Link'}
        </button>
        <button type="button" className="btn btn-verified" onClick={handlePrepareWhatsApp} disabled={!analysis}>
          {lang === 'hi' ? 'WhatsApp संदेश तैयार करें' : 'Prepare WhatsApp Message'}
        </button>
        <button type="button" className="btn btn-verified" onClick={handleShareBrief} disabled={!analysis}>
          {lang === 'hi' ? 'ब्रीफ साझा करें' : 'Share Brief'}
        </button>
        <button type="button" className="btn" onClick={handleDownloadTxt} disabled={!analysis}>
          {lang === 'hi' ? '.TXT डाउनलोड करें' : 'Download .TXT'}
        </button>
        {copyFeedback && (
          <span role="status" aria-live="polite" style={{ fontWeight: 800, color: 'var(--verified-text)' }}>
            {copyFeedback}
          </span>
        )}
      </div>

      {sharePreview && (
        <div className="alert-box alert-MODERATE" role="status" style={{ marginTop: '12px', marginBottom: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <strong>PRACTICE MODE — {sharePreview.channel}</strong>
            <button type="button" className="btn" onClick={() => setSharePreview(null)} aria-label="Close share preview">
              ✕
            </button>
          </div>
          <p style={{ margin: '6px 0', fontSize: '0.84rem' }}>
            External <code>wa.me</code> / Share Sheet launch blocked in Practice Mode. Privacy-redacted payload preview:
          </p>
          <pre className="brief-pre" style={{ margin: 0 }}>{sharePreview.payload}</pre>
        </div>
      )}
    </section>
  );
}
