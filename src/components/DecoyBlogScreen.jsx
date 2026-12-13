import React from 'react';

export default function DecoyBlogScreen({ onRestore }) {
  return (
    <main className="decoy-screen" aria-label="Daily Tech and Campus Blog">
      <article className="decoy-card">
        <div className="section-kicker" style={{ marginBottom: '6px' }}>
          CAMPUS &amp; TECH • 4 MIN READ
        </div>
        <h1
          style={{ margin: '0 0 10px 0', fontSize: '1.35rem', cursor: 'default', userSelect: 'none' }}
          onClick={(e) => {
            if (e.detail === 3) {
              onRestore();
            }
          }}
        >
          Morning Notes: Distributed Systems &amp; Campus Study Guide
        </h1>
        <p style={{ color: 'var(--text-secondary)', marginTop: 0 }}>
          <strong>Weather:</strong> Partly cloudy, 24°C • Light breeze 8 km/h • Humidity 52%
        </p>
        <p style={{ lineHeight: 1.65 }}>
          Modern client-side web applications increasingly rely on deterministic local state
          machines paired with asynchronous network fallbacks. Keeping core data structures
          immutable ensures predictable rendering even under intermittent campus Wi-Fi.
        </p>
        <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '14px 0' }} />
        <h2 style={{ fontSize: '1rem', marginTop: 0 }}>Bookmarked Reading &amp; Lab Links</h2>
        <ul style={{ margin: 0, paddingLeft: '18px', lineHeight: 1.7 }}>
          <li>Chapter 4: Environmental Systems &amp; Water Conservation</li>
          <li>Thermodynamics Lab — Formula Summary Sheet</li>
          <li>Weekly Seminar Notes: Resilient Offline-First Design</li>
        </ul>
      </article>
    </main>
  );
}
