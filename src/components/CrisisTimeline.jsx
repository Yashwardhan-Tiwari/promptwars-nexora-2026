import React, { useEffect, useState } from 'react';
import { formatTimeHHMM } from '../utils/validators.js';

export default function CrisisTimeline({ lang, events }) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const latestEvent = events[0];
  let freshnessBadge = lang === 'hi' ? 'कोई रिपोर्ट नहीं' : 'No report yet';
  let freshnessClass = 'badge';

  if (latestEvent) {
    const ageMs = Math.max(0, nowMs - new Date(latestEvent.timestamp).getTime());
    const ageMins = Math.floor(ageMs / 60000);
    if (ageMins < 5) {
      freshnessBadge =
        ageMins === 0
          ? lang === 'hi'
            ? '■ अभी प्राप्त (Just received)'
            : '■ Just received'
          : lang === 'hi'
            ? `■ ${ageMins} मिनट पहले अपडेट`
            : `■ ${ageMins}m ago — Fresh`;
      freshnessClass = 'badge badge-verified';
    } else {
      freshnessBadge =
        lang === 'hi'
          ? `◆ ${ageMins}+ मिनट पुराना — स्थिति की दोबारा जांच करें`
          : `◆ 5+ mins old (${ageMins}m) — verify conditions`;
      freshnessClass = 'badge badge-sim';
    }
  }

  return (
    <section className="card" aria-labelledby="timeline-heading" aria-live="polite">
      <div className="card-header">
        <h2 id="timeline-heading" className="card-title">
          {lang === 'hi' ? 'संकट समयरेखा (Crisis Timeline)' : 'Crisis Timeline'}
        </h2>
        <span className={freshnessClass}>{freshnessBadge}</span>
      </div>

      {events.length === 0 ? (
        <p style={{ color: 'var(--text-secondary)', margin: 0 }}>
          {lang === 'hi'
            ? 'घटनाओं और फॉलो-अप अपडेट का कालानुक्रमिक लॉग यहाँ दिखाई देगा।'
            : 'Chronological updates, triage analyses, and follow-up clarifications appear here.'}
        </p>
      ) : (
        <ol style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '8px' }}>
          {events.map((ev) => (
            <li
              key={ev.id}
              style={{
                padding: '8px 10px',
                border: '1.5px solid var(--border-color)',
                borderRadius: '8px',
                background: 'var(--bg-subtle)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', fontWeight: 800 }}>
                <span>{ev.type}</span>
                <span>{formatTimeHHMM(ev.timestamp)}</span>
              </div>
              <div style={{ marginTop: '3px', fontSize: '0.9rem' }}>{ev.message}</div>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
