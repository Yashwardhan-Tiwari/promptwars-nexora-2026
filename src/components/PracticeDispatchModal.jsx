import React from 'react';

export default function PracticeDispatchModal({ dispatchPayload, onClose, lang }) {
  if (!dispatchPayload) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="practice-dispatch-title"
    >
      <div className="modal-panel">
        <div className="card-header">
          <h2 id="practice-dispatch-title" className="card-title">
            {lang === 'hi'
              ? 'प्रैक्टिस मोड — सिमुलेटेड डिस्पैच (कोई वास्तविक कॉल नहीं)'
              : 'Practice Mode — Simulated Dispatch (No Real Call/SMS Sent)'}
          </h2>
          <button type="button" className="btn" onClick={onClose} aria-label="Close simulated modal">
            ✕
          </button>
        </div>

        <div className="alert-box alert-MODERATE">
          <strong>{dispatchPayload.isQuickSos ? 'QUICK SOS SIMULATION' : 'SAFE SIMULATION'}:</strong>{' '}
          {lang === 'hi'
            ? 'प्रैक्टिस मोड सक्रिय है। वास्तविक tel:/sms: कार्रवाई अवरुद्ध कर दी गई है।'
            : 'Practice Mode is ON. Real tel:/sms: execution was safely blocked.'}
        </div>

        <dl style={{ display: 'grid', gap: '8px', margin: '0 0 14px 0' }}>
          <div>
            <dt style={{ fontWeight: 800, fontSize: '0.8rem' }}>Channel & Verified Number</dt>
            <dd style={{ margin: 0, fontWeight: 700, fontSize: '1.1rem' }}>
              {dispatchPayload.channel.toUpperCase()} → {dispatchPayload.number} (
              {lang === 'hi' ? dispatchPayload.helplineNameHi : dispatchPayload.helplineNameEn})
            </dd>
          </div>
          <div>
            <dt style={{ fontWeight: 800, fontSize: '0.8rem' }}>Blocked System URI</dt>
            <dd style={{ margin: 0 }}>
              <code>{dispatchPayload.intendedUri}</code>
            </dd>
          </div>
          <div>
            <dt style={{ fontWeight: 800, fontSize: '0.8rem' }}>Official Source Verification</dt>
            <dd style={{ margin: 0 }}>{dispatchPayload.sourceUrl}</dd>
          </div>
          {dispatchPayload.smsBody && (
            <div>
              <dt style={{ fontWeight: 800, fontSize: '0.8rem' }}>Simulated SMS Payload</dt>
              <dd style={{ margin: 0 }} className="brief-pre">
                {dispatchPayload.smsBody}
              </dd>
            </div>
          )}
        </dl>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            {lang === 'hi' ? 'बंद करें' : 'Close Simulation'}
          </button>
        </div>
      </div>
    </div>
  );
}
