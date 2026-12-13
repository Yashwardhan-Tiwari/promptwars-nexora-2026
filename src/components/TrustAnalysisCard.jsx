import React, { useState } from 'react';

const URGENCY_SHAPES = {
  CRITICAL: '▲ CRITICAL',
  HIGH: '◆ HIGH',
  MODERATE: '● MODERATE',
  LOW: '■ LOW'
};

const FIRST_AID_GUIDES = {
  medical: {
    titleEn: '60s Cardiac / Breathing First-Aid',
    titleHi: '60-सेकंड प्राथमिक चिकित्सा (हृदय / सांस)',
    query: 'St John Ambulance CPR hands only first aid tutorial',
    steps: [
      { labelEn: 'Check responsiveness & breathing', icon: 'check' },
      { labelEn: 'Keep airway clear; sit upright if conscious', icon: 'airway' },
      { labelEn: 'Push hard & fast center of chest if unresponsive', icon: 'cpr' }
    ]
  },
  accident: {
    titleEn: '60s Road Trauma & Bleeding Control',
    titleHi: '60-सेकंड रक्तस्राव और ट्रॉमा सहायता',
    query: 'Red Cross severe bleeding pressure first aid tutorial',
    steps: [
      { labelEn: 'Apply firm direct pressure with clean cloth', icon: 'pressure' },
      { labelEn: 'Do not move neck/spine unless fire threatens', icon: 'spine' },
      { labelEn: 'Keep victim warm and monitor breathing', icon: 'check' }
    ]
  },
  fire: {
    titleEn: '60s Burns & Smoke Inhalation',
    titleHi: '60-सेकंड जलने और धुएं से बचाव',
    query: 'St John Ambulance burns first aid cool water tutorial',
    steps: [
      { labelEn: 'Move low under smoke to fresh air', icon: 'airway' },
      { labelEn: 'Cool burn under running water for 20 mins', icon: 'water' },
      { labelEn: 'Cover loosely with clean non-fluffy cloth', icon: 'pressure' }
    ]
  },
  flood_disaster: {
    titleEn: '60s Flood & Hypothermia Safety',
    titleHi: '60-सेकंड बाढ़ और हाइपोथर्मिया सुरक्षा',
    query: 'Red Cross flood hypothermia first aid tutorial',
    steps: [
      { labelEn: 'Move to highest dry floor away from power', icon: 'check' },
      { labelEn: 'Remove wet clothes; wrap in dry blankets', icon: 'pressure' },
      { labelEn: 'Avoid walking through moving floodwater', icon: 'spine' }
    ]
  },
  women_safety: {
    titleEn: '60s Personal Safety & Safe Space',
    titleHi: '60-सेकंड व्यक्तिगत सुरक्षा मार्गदर्शन',
    query: 'personal safety emergency response 112 181',
    steps: [
      { labelEn: 'Move to a locked room or lit public area', icon: 'check' },
      { labelEn: 'Keep phone silent; share live GPS discreetly', icon: 'airway' },
      { labelEn: 'Call 112 / 181 when safe to speak', icon: 'pressure' }
    ]
  },
  default: {
    titleEn: '60s General Emergency First-Aid',
    titleHi: '60-सेकंड सामान्य प्राथमिक चिकित्सा',
    query: 'St John Ambulance basic first aid recovery position',
    steps: [
      { labelEn: 'Ensure scene safety before approaching', icon: 'check' },
      { labelEn: 'Place breathing unconscious person on side', icon: 'airway' },
      { labelEn: 'Apply firm pressure to any active bleeding', icon: 'pressure' }
    ]
  }
};

function FirstAidIcon({ type }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {type === 'cpr' || type === 'pressure' ? (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 8v8M8 12h8" />
        </>
      ) : type === 'water' ? (
        <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
      ) : type === 'airway' ? (
        <>
          <path d="M3 12h18" />
          <path d="M15 6l6 6-6 6" />
        </>
      ) : (
        <>
          <circle cx="12" cy="12" r="9" />
          <path d="M9 12l2 2 4-4" />
        </>
      )}
    </svg>
  );
}

export default function TrustAnalysisCard({
  lang,
  analysis,
  authError,
  onListenText,
  onSubmitFollowUp,
  checkedItems,
  onToggleChecklistItem,
  onOpenApiKeyModal
}) {
  const [followUpDraft, setFollowUpDraft] = useState('');

  if (authError) {
    return (
      <section className="card" aria-live="assertive">
        <div className="alert-box alert-CRITICAL" role="alert">
          <h2 className="card-title" style={{ marginBottom: '6px' }}>
            ▲ CONFIGURATION ALERT — Gemini API Authentication Failed
          </h2>
          <p style={{ margin: '0 0 10px 0' }}>{authError.message}</p>
          <button type="button" className="btn btn-primary" onClick={onOpenApiKeyModal}>
            {lang === 'hi' ? 'API Key Settings खोलें' : 'Open API Key Settings'}
          </button>
        </div>
      </section>
    );
  }

  if (!analysis) {
    return (
      <section className="card" aria-labelledby="trust-empty-heading">
        <h2 id="trust-empty-heading" className="card-title">
          {lang === 'hi' ? 'LIFEBridge TRUST विश्लेषण' : 'LIFEBridge TRUST Layer'}
        </h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>
          {lang === 'hi'
            ? 'त्वरित विश्लेषण शुरू करने के लिए बाईं ओर एक काल्पनिक डेमो परिदृश्य चुनें या अपनी स्थिति लिखें।'
            : 'Select a 1-click fictional preset or enter an emergency situation on the left to inspect verified facts, missing info, secondary risks, and action checklists.'}
        </p>
      </section>
    );
  }

  const urgency = analysis.urgency || 'HIGH';
  const urgencyBadge = URGENCY_SHAPES[urgency] || `◆ ${urgency}`;
  const summaryText = analysis.bilingual_summary?.[lang] || analysis.bilingual_summary?.en || '';

  const handleFollowUpSubmit = (e) => {
    e.preventDefault();
    const trimmed = followUpDraft.trim();
    if (!trimmed) return;
    onSubmitFollowUp(trimmed);
    setFollowUpDraft('');
  };

  return (
    <section className="card" aria-labelledby="trust-analysis-heading">
      <div className="card-header">
        <h2 id="trust-analysis-heading" className="card-title">
          {lang === 'hi' ? 'LIFEBridge TRUST विश्लेषण' : 'LIFEBridge TRUST Analysis'}
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
          {analysis.isSimulated && (
            <span className="badge badge-sim">
              DEMO SIMULATION — Offline Fallback, Not Live AI
            </span>
          )}
          <span className="badge" title="Active engine">
            {analysis.modelUsed}
          </span>
        </div>
      </div>

      {/* High-Contrast Urgency Banner */}
      <div
        className={`alert-box alert-${urgency}`}
        aria-live={urgency === 'CRITICAL' ? 'assertive' : 'polite'}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
          <strong style={{ fontSize: '1.1rem' }}>{urgencyBadge}</strong>
          <button
            type="button"
            className="btn"
            onClick={() => onListenText(summaryText)}
          >
            {lang === 'hi' ? 'सारांश सुनें' : 'Listen Aloud'}
          </button>
        </div>
        <p style={{ margin: '8px 0 0 0', fontWeight: 600 }}>{summaryText}</p>
      </div>

      {/* Conflicting Modality Alert */}
      {analysis.conflicting_modality_alert && (
        <div className="alert-box alert-CRITICAL" role="alert" aria-live="assertive">
          <strong>▲ {lang === 'hi' ? 'विरोधाभासी संकेत चेतावनी:' : 'CONFLICTING MODALITY ALERT:'}</strong>{' '}
          {analysis.conflicting_modality_alert}
        </div>
      )}

      {/* Cascading Secondary Risks */}
      {analysis.secondary_risks?.length > 0 && (
        <div className="alert-box alert-HIGH">
          <strong>
            {lang === 'hi' ? '◆ द्वितीयक जोखिम (Secondary Risks):' : '◆ Cascading Secondary Risks:'}
          </strong>
          <ul style={{ margin: '6px 0 0 0', paddingLeft: '18px' }}>
            {analysis.secondary_risks.map((risk, idx) => (
              <li key={idx}>{risk}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 3 Auditable TRUST Boxes */}
      <div className="trust-grid">
        {/* Box 1: What We Know */}
        <div className="trust-box">
          <h3 className="card-title" style={{ fontSize: '0.95rem', marginBottom: '8px' }}>
            {lang === 'hi' ? '1. हमें क्या पता है' : '1. What We Know'}
          </h3>
          <ul style={{ margin: 0, paddingLeft: '16px', display: 'grid', gap: '6px' }}>
            {(analysis.confirmed_facts || []).map((fact, idx) => (
              <li key={idx}>
                <span className="source-tag">[{fact.source_tag}]</span>
                <span>{fact.text}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Box 2: What's Unverified / Missing + 1 Critical Follow-Up */}
        <div className="trust-box">
          <h3 className="card-title" style={{ fontSize: '0.95rem', marginBottom: '8px' }}>
            {lang === 'hi' ? '2. असत्यापित / गायब जानकारी' : "2. What's Unverified / Missing"}
          </h3>

          {analysis.unverified_claims?.length > 0 && (
            <div style={{ marginBottom: '8px' }}>
              <strong style={{ fontSize: '0.82rem' }}>
                {lang === 'hi' ? 'असत्यापित दावे:' : 'Unverified Claims:'}
              </strong>
              <ul style={{ margin: '4px 0 0 0', paddingLeft: '16px' }}>
                {analysis.unverified_claims.map((claim, idx) => (
                  <li key={idx}>{claim}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.missing_information?.length > 0 && (
            <div style={{ marginBottom: '10px' }}>
              <strong style={{ fontSize: '0.82rem' }}>
                {lang === 'hi' ? 'गायब विवरण:' : 'Missing Details:'}
              </strong>
              <ul style={{ margin: '4px 0 0 0', paddingLeft: '16px' }}>
                {analysis.missing_information.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          <form onSubmit={handleFollowUpSubmit} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px' }}>
            <label htmlFor="follow-up-reply-input" className="form-label" style={{ fontSize: '0.84rem' }}>
              {lang === 'hi' ? 'महत्वपूर्ण अनुवर्ती प्रश्न:' : 'One Critical Follow-Up Question:'}
              <div style={{ fontWeight: 600, marginTop: '3px' }}>
                {analysis.follow_up_question?.[lang] || analysis.follow_up_question?.en}
              </div>
            </label>
            <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
              <input
                id="follow-up-reply-input"
                type="text"
                className="input-text"
                value={followUpDraft}
                onChange={(e) => setFollowUpDraft(e.target.value)}
                placeholder={lang === 'hi' ? 'यहाँ त्वरित उत्तर लिखें...' : 'Add quick update...'}
              />
              <button type="submit" className="btn btn-primary">
                {lang === 'hi' ? 'अपडेट' : 'Update'}
              </button>
            </div>
          </form>
        </div>

        {/* Box 3: Two-Column Immediate Safety Checklist + 60-Second Visual First-Aid Companion */}
        <div className="trust-box trust-box-wide">
          <div className="checklist-companion-grid">
            <div>
              <h3 className="card-title" style={{ fontSize: '0.95rem', marginBottom: '8px' }}>
                {lang === 'hi' ? '3. तत्काल सुरक्षा चेकलिस्ट (0–5 मिनट)' : '3. Immediate Safety Checklist (0–5 Min)'}
              </h3>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '8px' }}>
                {(analysis.user_action_checklist || []).map((item, idx) => {
                  const id = `checklist-item-${idx}`;
                  const checked = Boolean(checkedItems[idx]);
                  return (
                    <li key={idx}>
                      <label htmlFor={id} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}>
                        <input
                          id={id}
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleChecklistItem(idx)}
                          style={{ marginTop: '4px', width: '18px', height: '18px' }}
                        />
                        <span style={{ textDecoration: checked ? 'line-through' : 'none' }}>
                          {lang === 'hi' ? item.hi : item.en}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            {(() => {
              const guide =
                FIRST_AID_GUIDES[analysis.primary_category] || FIRST_AID_GUIDES.default;
              const tutorialUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
                guide.query
              )}`;
              return (
                <div className="first-aid-companion">
                  <div className="section-kicker" style={{ marginBottom: '6px' }}>
                    {lang === 'hi'
                      ? '60-सेकंड विज़ुअल प्राथमिक चिकित्सा (ऑफ़लाइन)'
                      : '60-SECOND VISUAL FIRST-AID & TUTORIAL GUIDE'}
                  </div>
                  <strong style={{ display: 'block', marginBottom: '8px', fontSize: '0.9rem' }}>
                    {lang === 'hi' ? guide.titleHi : guide.titleEn}
                  </strong>
                  <div className="first-aid-steps">
                    {guide.steps.map((st, idx) => (
                      <div key={idx} className="first-aid-step-card">
                        <FirstAidIcon type={st.icon} />
                        <span style={{ fontSize: '0.82rem', fontWeight: 600 }}>
                          {idx + 1}. {st.labelEn}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div style={{ marginTop: '10px' }}>
                    <a
                      href={tutorialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn"
                      style={{ fontSize: '0.82rem', textDecoration: 'none' }}
                    >
                      Watch 60s Official First-Aid Guide ↗
                    </a>
                  </div>
                </div>
              );
            })()}
          </div>
        </div>
      </div>
    </section>
  );
}
