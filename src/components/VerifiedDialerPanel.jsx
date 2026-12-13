import React, { useMemo, useState } from 'react';
import { VERIFIED_HELPLINES } from '../data/verifiedHelplines.js';
import { computeReadiness } from '../lib/readiness.js';
import ReadinessMeter from './ReadinessMeter.jsx';

export default function VerifiedDialerPanel({
  lang,
  analysis,
  location,
  landmark,
  onDispatch,
  onListenText,
  pendingRescue,
  onReportCallOutcome,
  onRetriage,
  onFocusFollowUp
}) {
  const [whyOpen, setWhyOpen] = useState(false);

  const hasGps = Boolean(
    location && typeof location.lat === 'number' && typeof location.lng === 'number'
  );
  const readiness = useMemo(
    () =>
      computeReadiness(
        analysis ? { ...analysis, landmark } : { landmark },
        hasGps
      ),
    [analysis, landmark, hasGps]
  );

  const contacts =
    analysis?.verified_contacts?.length > 0
      ? analysis.verified_contacts
      : [VERIFIED_HELPLINES[0]];

  const handleDialClick = (contact, channel = 'call') => {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(120);
      } catch {
        // Ignore vibration restrictions
      }
    }
    onDispatch({
      channel,
      number: contact.number,
      smsBody:
        channel === 'sms'
          ? analysis?.operator_script?.[lang] ||
            `Emergency at ${landmark || 'shared GPS'} (${location?.lat || ''}, ${location?.lng || ''})`
          : ''
    });
  };

  const coordsLabel =
    location && typeof location.lat === 'number' && typeof location.lng === 'number'
      ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
      : lang === 'hi'
        ? 'जीपीएस उपलब्ध नहीं'
        : 'GPS unavailable';

  const teleprompterBullets = [
    lang === 'hi'
      ? `स्थान: ${landmark || coordsLabel} (GPS: ${coordsLabel})`
      : `Location: ${landmark || coordsLabel} (GPS: ${coordsLabel})`,
    lang === 'hi'
      ? `स्थिति: ${analysis?.operator_script?.hi || 'तत्काल आपातकालीन सहायता की आवश्यकता है।'}`
      : `Hazard: ${analysis?.operator_script?.en || 'Immediate emergency dispatch requested.'}`,
    lang === 'hi'
      ? `गंभीरता: ${analysis?.urgency || 'HIGH'} | संपर्क: ${contacts.map((c) => c.number).join(', ')}`
      : `Severity: ${analysis?.urgency || 'HIGH'} | Verified Route: ${contacts.map((c) => c.number).join(', ')}`
  ];

  return (
    <section className="card" aria-labelledby="verified-dialer-heading">
      {analysis && (
        <ReadinessMeter
          readiness={readiness}
          lang={lang}
          onFocusFollowUp={onFocusFollowUp}
        />
      )}

      <div className="card-header">
        <div>
          <h2 id="verified-dialer-heading" className="card-title">
            {lang === 'hi'
              ? 'सत्यापित आधिकारिक भारतीय हेल्पलाइन'
              : 'Verified Official Indian Helplines'}
          </h2>
          <small style={{ color: 'var(--text-secondary)' }}>
            {lang === 'hi'
              ? 'डिटरमिनिस्टिक सेफ्टी फ़ायरवॉल द्वारा सत्यापित — कोई अनजान नंबर नहीं'
              : 'Filtered strictly by deterministic safety firewall — zero unverified numbers'}
          </small>
        </div>
        <button
          type="button"
          className="btn"
          aria-expanded={whyOpen}
          onClick={() => setWhyOpen((prev) => !prev)}
        >
          {lang === 'hi' ? 'ये नंबर क्यों?' : 'Why these contacts?'}
        </button>
      </div>

      {whyOpen && (
        <div className="alert-box alert-MODERATE" style={{ marginBottom: '12px' }}>
          <strong>{lang === 'hi' ? 'फ़ायरवॉल नियम:' : 'Firewall Routing Rule:'}</strong>{' '}
          {analysis?.why_these_contacts?.[lang] ||
            (lang === 'hi'
              ? '112 ERSS पूरे भारत में पुलिस, आग, एम्बुलेंस और आपदा सहायता के लिए प्राथमिक राष्ट्रीय हेल्पलाइन है।'
              : '112 ERSS is retained as the primary unified Indian emergency route across Police, Fire, Medical, and Disaster services.')}
        </div>
      )}

      <div className="dialer-grid">
        {contacts.map((contact) => (
          <div key={contact.number} className="dialer-card">
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'space-between' }}>
              <span className="badge badge-verified">■ VERIFIED OFFICIAL</span>
              <span className="badge">Verified Dec 2026</span>
            </div>

            <button
              type="button"
              className="dial-btn-72"
              onClick={() => handleDialClick(contact, 'call')}
            >
              <span>
                {lang === 'hi' ? `कॉल करें ${contact.number}` : `Call ${contact.number}`}
              </span>
              <span style={{ fontSize: '0.82rem', fontWeight: 700 }}>
                {lang === 'hi' ? contact.nameHi : contact.nameEn}
              </span>
            </button>

            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              {lang === 'hi' ? contact.descriptionHi : contact.descriptionEn}
              <div style={{ marginTop: '4px' }}>
                <strong>Jurisdiction:</strong> {contact.jurisdiction} •{' '}
                <a href={contact.sourceUrl} target="_blank" rel="noopener noreferrer">
                  {contact.sourceUrl.replace(/^https?:\/\//, '')}
                </a>
              </div>
            </div>

            <button
              type="button"
              className="btn"
              onClick={() => handleDialClick(contact, 'sms')}
            >
              {lang === 'hi'
                ? `SMS अलर्ट भेजें (${contact.number})`
                : `Send SMS Brief (${contact.number})`}
            </button>
          </div>
        ))}
      </div>

      {/* 15-Second Operator Teleprompter Card (revealed after triage completes) */}
      {analysis && (
        <div className="teleprompter-card" aria-live="polite">
          <div className="card-header" style={{ marginBottom: '8px' }}>
            <h3 className="card-title" style={{ fontSize: '0.98rem' }}>
              {lang === 'hi'
                ? '15-सेकंड ऑपरेटर टेलीप्रॉम्पटर (कॉल पर पढ़ें)'
                : '15-Second Operator Teleprompter (Read Aloud to Dispatcher)'}
            </h3>
            <button
              type="button"
              className="btn"
              onClick={() => onListenText(teleprompterBullets.join('. '))}
            >
              {lang === 'hi' ? 'सुनें' : 'Listen Aloud'}
            </button>
          </div>
          <ol style={{ margin: 0, paddingLeft: '20px', display: 'grid', gap: '6px' }}>
            {teleprompterBullets.map((line, idx) => (
              <li key={idx} style={{ fontWeight: 600 }}>
                {line}
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* Return-to-Rescue Loop: After Your Call — Report Outcome */}
      {pendingRescue && (
        <div
          className="alert-box alert-HIGH"
          role="region"
          aria-labelledby="after-call-outcome-heading"
          style={{ marginTop: '14px', marginBottom: 0 }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <h3 id="after-call-outcome-heading" className="card-title" style={{ fontSize: '0.98rem' }}>
              {lang === 'hi'
                ? 'कॉल के बाद — परिणाम रिपोर्ट करें'
                : 'After Your Call — Report Outcome'}
            </h3>
            <span className="badge">
              {pendingRescue.practice ? 'Practice Call' : 'Live Call'} • {pendingRescue.helpline}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
            <button
              type="button"
              className="btn btn-verified"
              onClick={() => onReportCallOutcome('connected')}
            >
              {lang === 'hi' ? '✓ जुड़ गया (Connected)' : '✓ Connected'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onReportCallOutcome('could_not_connect')}
            >
              {lang === 'hi' ? '✕ कॉल नहीं लगा (Could not connect)' : '✕ Could not connect'}
            </button>
            <button
              type="button"
              className="btn btn-sos"
              onClick={() => onReportCallOutcome('escalating')}
            >
              {lang === 'hi' ? '▲ स्थिति बिगड़ रही है (Getting worse)' : '▲ Situation getting worse'}
            </button>
          </div>

          {pendingRescue.lastOutcome === 'could_not_connect' && (
            <p style={{ margin: '10px 0 0 0', fontWeight: 600 }}>
              {lang === 'hi'
                ? 'सत्यापित हेल्पलाइन (112) ऊपर सक्रिय हैं। आप नीचे "भूमिका-आधारित रिस्पॉन्डर पैकेट" से SMS/WhatsApp द्वारा ब्रीफ साझा कर सकते हैं।'
                : 'Verified helplines (112, etc.) remain highlighted above. Consider sharing the Responder Brief below via SMS or WhatsApp.'}
            </p>
          )}

          {pendingRescue.lastOutcome === 'escalating' && (
            <div style={{ marginTop: '10px', display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <strong style={{ color: 'var(--critical-text)' }}>
                {lang === 'hi'
                  ? 'तत्काल खतरे का पुनर्मूल्यांकन आवश्यक है:'
                  : 'Immediate danger reassessment recommended:'}
              </strong>
              <button type="button" className="btn btn-primary" onClick={onRetriage}>
                {lang === 'hi' ? 'त्वरित री-ट्रायज करें' : 'Re-Triage Now'}
              </button>
              <button
                type="button"
                className="btn btn-sos"
                onClick={() => onDispatch({ channel: 'call', number: pendingRescue.helpline || '112' })}
              >
                {lang === 'hi'
                  ? `पुनः कॉल करें (${pendingRescue.helpline || '112'})`
                  : `Re-Dial ${pendingRescue.helpline || '112'}`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
