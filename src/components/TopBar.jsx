import React from 'react';
import { SUPPORTED_LANGUAGES, getUiStrings } from '../constants/languages.js';

export default function TopBar({
  lang,
  onSelectLang,
  connectivityState,
  colorBlindSafe,
  onToggleColorBlindSafe,
  survivalMode,
  onToggleSurvivalMode,
  onOpenVoiceOverlay,
  onQuickExit
}) {
  const ui = getUiStrings(lang);
  const statusMeta =
    connectivityState === 'survival'
      ? {
          cls: 'pill pill-status-survival',
          label: lang === 'hi' ? '● सर्वाइवल मोड' : '● Survival Mode'
        }
      : connectivityState === 'limited'
        ? {
            cls: 'pill pill-status-limited',
            label:
              lang === 'hi'
                ? '◆ सीमित नेटवर्क (कैश सक्रिय)'
                : '◆ Limited Connectivity (Cached)'
          }
        : {
            cls: 'pill pill-status-connected',
            label: lang === 'hi' ? '■ कनेक्टेड' : '■ Connected'
          };

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="brand-group">
          <div className="brand-mark" aria-hidden="true">
            LB
          </div>
          <div>
            <h1 className="brand-title">LIFEBridge AI</h1>
            <p className="brand-subtitle">{ui.subtitle}</p>
          </div>
        </div>

        <nav className="topbar-controls" aria-label="Primary controls">

          <select
            aria-label="Select Language"
            className="pill pill-select"
            value={lang}
            onChange={(e) => onSelectLang(e.target.value)}
          >
            {SUPPORTED_LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.nativeLabel}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="pill"
            onClick={onToggleColorBlindSafe}
            aria-pressed={colorBlindSafe}
          >
            {lang === 'hi' ? 'कलर-ब्लाइंड सुरक्षित' : 'Color-Blind Safe'}
          </button>

          <button type="button" className="pill" onClick={onOpenVoiceOverlay}>
            {lang === 'hi' ? 'ब्लाइंड वॉइस मोड' : 'Blind Voice Mode'}
          </button>

          <button
            type="button"
            className="pill"
            onClick={onToggleSurvivalMode}
            aria-pressed={survivalMode}
          >
            {lang === 'hi' ? 'सर्वाइवल मोड' : 'Survival Mode'}
          </button>

          <button
            type="button"
            className="pill"
            onClick={onQuickExit}
            title="Press Esc to mask screen immediately"
          >
            {ui.quickExit}
          </button>

          <span className={statusMeta.cls} aria-label="Connectivity status">
            {statusMeta.label}
          </span>
        </nav>
      </div>
    </header>
  );
}
