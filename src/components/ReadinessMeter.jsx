import React from 'react';

export default function ReadinessMeter({ readiness, lang = 'en', onFocusFollowUp }) {
  const { score = 0, max = 5, items = [] } = readiness || {};
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const progress = max > 0 ? Math.min(1, Math.max(0, score / max)) : 0;
  const dashOffset = circumference * (1 - progress);

  const summaryLabel =
    score === 5
      ? lang === 'hi'
        ? '5 में से 5 विवरण एकत्रित (स्व-रिपोर्टेड, सत्यापित नहीं)'
        : '5 of 5 details collected (self-reported, not verified)'
      : lang === 'hi'
        ? `${max} में से ${score} विवरण एकत्रित`
        : `${score} of ${max} details collected`;

  return (
    <div className="readiness-meter" aria-label={summaryLabel}>
      <div className="readiness-ring-row">
        <svg
          width="56"
          height="56"
          viewBox="0 0 56 56"
          role="progressbar"
          aria-valuenow={score}
          aria-valuemin="0"
          aria-valuemax="5"
          aria-label={summaryLabel}
          className="readiness-svg"
        >
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="var(--border-color)"
            strokeWidth="5"
          />
          <circle
            cx="28"
            cy="28"
            r={radius}
            fill="none"
            stroke="var(--verified-border)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            transform="rotate(-90 28 28)"
          />
          <text
            x="28"
            y="32"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill="var(--text-primary)"
          >
            {score}/{max}
          </text>
        </svg>

        <div>
          <div className="section-kicker">
            {lang === 'hi' ? 'डिस्पैच तैयारी मीटर' : 'DISPATCH READINESS METER'}
          </div>
          <div className="readiness-summary-text">{summaryLabel}</div>
        </div>
      </div>

      <div className="readiness-chips">
        {items.map((item) => {
          if (item.done) {
            return (
              <span key={item.key} className="readiness-chip readiness-chip-done">
                <span aria-hidden="true">●</span> {item.label}
              </span>
            );
          }
          return (
            <button
              key={item.key}
              type="button"
              className="readiness-chip readiness-chip-missing"
              onClick={() => onFocusFollowUp?.()}
              title="Click to add missing detail in follow-up input"
            >
              <span aria-hidden="true">○</span> {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
