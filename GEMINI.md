# GEMINI.md — Mandatory Engineering & Safety Standards for LIFEBridge AI

These rules are non-negotiable across every file, prompt, and component in **LIFEBridge AI – From Crisis to Action**.

## 1. Repository & Bundle Budget
- Keep total repository size well under **10 MB**.
- Maintain a `.gitignore` excluding `node_modules/`, `dist/`, `.env`, `.env.local`, and test caches (`.vitest/`, `coverage/`) **before** running `npm install`.
- Single-branch (`main`) workflow.

## 2. Efficiency & Resilience
- **Client-side Image Compression:** Compress all uploaded images on an HTML5 `<canvas>` (max `1024px` width, JPEG `0.8` quality) before base64-encoding for the Google Gemini API.
- **Bounded API Latency:** Wrap every Gemini API call in an `AbortController` with a strict **15-second timeout** (`15000ms`) so the UI never hangs during network degradation.
- **Versioned Offline Caching:** Cache verified helplines in versioned `localStorage` under key `lifebridge_verified_registry_v1`.

## 3. Security, Privacy & Secrets
- **Zero Hardcoded API Keys:** Never commit or embed API keys in source files.
- **Safe Session Storage:** Support session-only API key entry via the top-bar **"API Key Settings"** modal stored in `sessionStorage` (primary safe path for public repos), displaying a clear warning to restrict keys by HTTP referrer in Google Cloud Console.
- **Local Dev Env Support:** Optionally read `import.meta.env.VITE_GEMINI_API_KEY` for local development only (provide `.env.example`, never commit `.env`).
- **Strict File Validation:** Validate all uploaded file MIME types and file sizes (max **10 MB** raw).
- **Explicit User Consent:** Never auto-place phone calls, send SMS, or silently transmit user location/media without explicit user action and confirmation.

## 4. Code Quality & Decoupled Intelligence Architecture
- Clean modular separation across:
  - `src/data/` — Immutable verified helpline registry and fictional judge demo scenarios
  - `src/services/` — `@google/genai` multimodal triage integration and fallback chain
  - `src/utils/` — Deterministic safety firewall, input/file/location validators, and voice assistant
  - `src/components/` — Zero-friction accessible React UI
  - `tests/` — Deterministic offline Vitest suite
- **Zero `// TODO` stubs or placeholder logic.** Every feature and fallback must be complete and production-grade.
- **Deterministic Safety Firewall:** Gemini perceives messy multimodal inputs; the deterministic firewall maps results ONLY to `src/data/verifiedHelplines.js`, strips unverified numbers, forces `112` fallback when needed, and enforces Practice Mode at the component/handler level.

## 5. Accessibility (WCAG AA/AAA)
- Semantic HTML5 landmarks (`<header>`, `<main>`, `<section>`).
- Explicit `<label>` elements for all form controls.
- Full keyboard navigation (`Tab`, `Enter`, `Space`, Left/Right arrow keys on `role="tablist"`).
- Live regions: `aria-live="polite"` for timeline/teleprompter updates and `aria-live="assertive"` for critical alerts.
- **Color-Blind Safe Mode:** Okabe-Ito color-blind-safe palette (`#0072B2`, `#D55E00`, `#F0E442`, `#009E73`) paired with geometric severity badges (`▲ CRITICAL`, `◆ HIGH`, `● MODERATE`, `■ VERIFIED`).
- **Bilingual Support:** Instant `EN` / `हिंदी` voice (`speechSynthesis` / `SpeechRecognition`) and UI text support.

## 6. Google Services Attribution & Documentation
- Clearly display **"Powered by Google Gemini API & Google AI Studio"** in the application UI.
- Document architecture, model lifecycle choices (avoiding retired 2.5 models; using `gemini-3.8-flash` primary, `gemini-3.5-flash-lite` fallback, optional `gemini-4-hydrogen`), and a **15-second judge demo script** in `README.md`.
