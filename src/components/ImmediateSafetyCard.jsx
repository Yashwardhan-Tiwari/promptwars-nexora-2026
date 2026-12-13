import React from 'react';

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

export default function ImmediateSafetyCard({
  lang,
  analysis,
  checkedItems,
  onToggleChecklistItem
}) {
  const guide =
    FIRST_AID_GUIDES[analysis?.primary_category] || FIRST_AID_GUIDES.default;
  const tutorialUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    guide.query
  )}`;
  const checklist = analysis?.user_action_checklist || [
    {
      en: 'Move to a safe, visible location away from immediate physical hazards.',
      hi: 'तत्काल खतरे से दूर किसी सुरक्षित स्थान पर जाएं।'
    },
    {
      en: 'Call 112 immediately and share your exact landmark or GPS.',
      hi: 'तुरंत 112 पर कॉल करें और अपना सटीक स्थान साझा करें।'
    }
  ];

  return (
    <section className="card" aria-labelledby="immediate-safety-heading">
      <div className="checklist-companion-grid">
        <div>
          <h3 id="immediate-safety-heading" className="card-title" style={{ fontSize: '0.98rem', marginBottom: '8px' }}>
            {lang === 'hi'
              ? 'तत्काल सुरक्षा चेकलिस्ट (0–5 मिनट)'
              : 'Immediate Safety Checklist (0–5 Min)'}
          </h3>
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '8px' }}>
            {checklist.map((item, idx) => {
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
      </div>
    </section>
  );
}
