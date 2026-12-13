import React, { useState } from 'react';
import {
  AVAILABLE_MODELS,
  DEFAULT_PRIMARY_MODEL,
  SESSION_API_KEY_STORAGE,
  SESSION_MODEL_STORAGE,
  getConfiguredApiKey,
  getSelectedPrimaryModel
} from '../services/geminiService.js';

export default function ApiKeyModal({
  isOpen,
  onClose,
  onSaved,
  lang,
  practiceMode,
  onSetPracticeMode
}) {
  const initialConfig = getConfiguredApiKey();
  const [apiKeyInput, setApiKeyInput] = useState(
    initialConfig.source === 'sessionStorage' ? initialConfig.apiKey : ''
  );
  const [selectedModel, setSelectedModel] = useState(getSelectedPrimaryModel());
  const [showKey, setShowKey] = useState(false);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    try {
      const trimmed = apiKeyInput.trim();
      if (trimmed) {
        sessionStorage.setItem(SESSION_API_KEY_STORAGE, trimmed);
      } else {
        sessionStorage.removeItem(SESSION_API_KEY_STORAGE);
      }
      sessionStorage.setItem(SESSION_MODEL_STORAGE, selectedModel || DEFAULT_PRIMARY_MODEL);
    } catch {
      // Ignore storage failures
    }
    onSaved();
    onClose();
  };

  const handleClear = () => {
    setApiKeyInput('');
    try {
      sessionStorage.removeItem(SESSION_API_KEY_STORAGE);
    } catch {
      // Ignore storage failures
    }
    onSaved();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="api-key-modal-title"
    >
      <div className="modal-panel">
        <div className="card-header">
          <h2 id="api-key-modal-title" className="card-title">
            {lang === 'hi' ? 'सिस्टम सेटिंग्स' : 'System Settings'}
          </h2>
          <button type="button" className="btn" onClick={onClose} aria-label="Close settings">
            ✕
          </button>
        </div>

        <div className="alert-box alert-MODERATE">
          <strong>{lang === 'hi' ? 'सुरक्षा चेतावनी:' : 'Security Notice:'}</strong>{' '}
          {lang === 'hi'
            ? 'यह कुंजी केवल आपके ब्राउज़र के sessionStorage में सहेजी जाती है (टैब बंद होने पर मिट जाती है)। सार्वजनिक वेबसाइट पर उपयोग करते समय Google Cloud Console में HTTP Referrer प्रतिबंध अवश्य लगाएं।'
            : 'Keys entered here are stored ONLY in browser sessionStorage (cleared when the tab closes). Always restrict browser-used API keys by HTTP referrer in Google Cloud Console.'}
        </div>

        {initialConfig.source === 'env' && !apiKeyInput && (
          <p style={{ fontSize: '0.85rem', fontWeight: 700 }}>
            Local development key detected via <code>VITE_GEMINI_API_KEY</code>. Entering a key
            below overrides it for this session.
          </p>
        )}

        <form onSubmit={handleSave}>
          <div style={{ marginBottom: '12px' }}>
            <label htmlFor="gemini-api-key-input" className="form-label">
              {lang === 'hi'
                ? 'Google AI Studio / Gemini API Key'
                : 'Google AI Studio / Gemini API Key'}
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                id="gemini-api-key-input"
                type={showKey ? 'text' : 'password'}
                className="input-text"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder="AIza..."
                autoComplete="off"
              />
              <button
                type="button"
                className="btn"
                onClick={() => setShowKey((prev) => !prev)}
              >
                {showKey ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '14px' }}>
            <label htmlFor="gemini-model-select" className="form-label">
              {lang === 'hi' ? 'प्राथमिक Gemini मॉडल' : 'Primary Gemini Model'}
            </label>
            <select
              id="gemini-model-select"
              className="input-text"
              value={selectedModel}
              onChange={(e) => setSelectedModel(e.target.value)}
            >
              {AVAILABLE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label} ({m.badge})
                </option>
              ))}
            </select>
            <small style={{ display: 'block', marginTop: '4px', color: 'var(--text-secondary)' }}>
              Automatic fallback chain: Primary → <code>gemini-3.5-flash-lite</code> → Offline Demo
              Simulation (15s AbortController timeout).
            </small>
          </div>

          <div style={{ marginBottom: '14px', padding: '10px 12px', borderRadius: '10px', border: '1px solid var(--border-color)', background: 'var(--bg-subtle)' }}>
            <label htmlFor="simulation-mode-toggle" style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontWeight: 600 }}>
              <input
                id="simulation-mode-toggle"
                type="checkbox"
                checked={Boolean(practiceMode)}
                onChange={(e) => onSetPracticeMode?.(e.target.checked)}
              />
              <span>
                {lang === 'hi'
                  ? 'सिमुलेशन मोड (वास्तविक कॉल/SMS के बजाय पूर्वावलोकन दिखाएं)'
                  : 'Simulation Mode (preview dispatches instead of launching tel:/SMS)'}
              </span>
            </label>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'flex-end' }}>
            <button type="button" className="btn" onClick={handleClear}>
              {lang === 'hi' ? 'कुंजी हटाएं' : 'Clear Key'}
            </button>
            <button type="submit" className="btn btn-primary">
              {lang === 'hi' ? 'सत्र के लिए सहेजें' : 'Save for Session'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
