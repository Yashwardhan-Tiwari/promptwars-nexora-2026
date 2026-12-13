# LIFEBridge AI

**Zero-Friction Multilingual Emergency Triage & Deterministic Indian Helpline Firewall**

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-059669?style=for-the-badge)](https://yashwardhan-tiwari.github.io/promptwars-nexora-2026/)
[![Deploy to GitHub Pages](https://github.com/yashwardhan-tiwari/promptwars-nexora-2026/actions/workflows/deploy.yml/badge.svg)](https://github.com/yashwardhan-tiwari/promptwars-nexora-2026/actions/workflows/deploy.yml)
[![React 18](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Google Gemini API](https://img.shields.io/badge/Google_Gemini_API-%40google%2Fgenai-1D4ED8?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Web Speech API](https://img.shields.io/badge/Web_Speech_API-Voice_Triage-D97706?style=for-the-badge)](src/utils/voiceAssistant.js)
[![Vitest](https://img.shields.io/badge/Vitest-13_Tests_Passing-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](tests/lifebridge.test.js)

---

## 1. Executive Summary & Problem-Solution Architecture

Traditional multi-field emergency forms break down under acute stress, panic, or low literacy, while raw LLM chatbots introduce unacceptable life-safety risks: hallucinated phone numbers, dropped network requests, or downgrading severe visual/contextual danger when a victim's text is calm.

**LIFEBridge AI** solves this with **Decoupled Intelligence**:
- **Multimodal Perception (`src/services/geminiService.js`):** Google Gemini (`@google/genai`) synthesizes messy text, `<canvas>`-compressed photos, voice audio, and GPS into structured triage, 60-second first-aid steps, and multilingual summaries.
- **Deterministic Indian Helpline Firewall (`src/utils/deterministicFirewall.js`, `src/data/verifiedHelplines.js`):** A strict, rule-based guardrail strips any unverified numbers, locks routing **exclusively** to verified Indian official helplines (`112`, `108`, `181`, `1098`, `1930`, `101`, `100`, `1078`, `1070`, `1091`, `102`), and deterministically escalates severity when visual/contextual cues contradict calm text.

---

## 2. End-to-End System Architecture

```mermaid
flowchart TD
    A["Multi-Modal Inputs: Category Cards, QUICK SOS 3 sec, Silent SOS No-Type"] --> B["Decoy Screen, Blind Mode Voice Assistant, Universal Language Selector"]
    B --> C["Dual-Layer Triage Engine: geminiService.js and deterministicFirewall.js"]
    C --> D["useEmergencyConnectivity.js: Offline Cache and Survival Fallback"]
    C --> E["One-Tap Verified Dialer: 112, 108, 181, 1098, 1930, 101"]
    C --> F["Safe-to-Share Privacy-Masked Responder Packet"]
    C --> G["Echo-Suppressed Multilingual Voice Readout"]
```

---

## 3. Safety, Privacy & Accessibility Engineering

- **Blind Mode with Echo-Loop Suppression (`src/utils/voiceAssistant.js`, `src/components/BlindVoiceOverlay.jsx`):** Immediately aborts `SpeechRecognition` before `window.speechSynthesis.speak(...)` and restarts recognition only after a `250ms` buffer on `onend`, while gating `onresult` on `event.resultIndex` + `isFinal` and deduplicating consecutive transcripts within `2000ms`.
- **Silent SOS & Decoy Camouflage (`src/components/DecoyBlogScreen.jsx`, `src/components/ZeroFrictionTriage.jsx`):** Zero-typing panic cards silently capture GPS, arm `112` & `181` dispatch packets, and switch in the same click to an innocuous **Daily Tech & Campus Blog** decoy screen (re-entry via `Ctrl+Shift+L` or triple-clicking the article title).
- **Privacy-Masked Responder Packets (`src/components/RoleBriefingCard.jsx`, `src/utils/validators.js`):** One-tap redaction of personal names and phone numbers before sharing incident briefs via WhatsApp, SMS, or Native Share.
- **Okabe–Ito Color-Blind Safe Palette & Practice Mode Safety Guard (`src/index.css`, `src/components/PracticeDispatchModal.jsx`):** Vermilion Orange (`#D55E00`) & Deep Cobalt Blue (`#0072B2`) with `▲`/`✓`/`◆` geometric signifiers, plus optional Simulation Mode to prevent accidental `tel:`/`sms:` execution during testing.

---

## 4. Top-10 Crisis Scenario Reliability Matrix

| Scenario | Input Mode | AI Triage & Escalation | Deterministic Helpline Lock | Offline / Edge Fallback |
| :--- | :--- | :--- | :--- | :--- |
| **1. Cardiac Arrest** | `QUICK SOS 3 sec` / Medical Card | Prioritizes chest-pain/breathing cues + 60s CPR visual steps | `112`, `108` | 15s `AbortController` + offline CPR SVG guide |
| **2. Road Accident** | Photo + Calm Text | Escalates conflicting modality (smoke/slumped person) to `CRITICAL` | `112`, `108`, `101`, `100` | Primary → `gemini-3.5-flash-lite` → offline rules |
| **3. Domestic Abuse / Silent SOS** | `Silent SOS (No-Type)` | Arms discreet `112`/`181` packet + instant decoy blog camouflage | `112`, `181`, `1091` | Zero audio, zero speech prompts, instant `Esc` mask |
| **4. Child in Distress** | Forwarded Screenshot / Text | Flags `[Unverified forward]` + asks 1 critical verification question | `112`, `1098` | Strips unverified phone numbers from briefs |
| **5. Cyber Financial Fraud** | Text / Guided `+ Other` | Categorizes financial/OTP fraud & preserves transaction evidence | `112`, `1930` | Instant deterministic `1930` routing |
| **6. Fire Hazard** | Photo / Fire Card | Flags entrapment & smoke inhalation; outputs 60s burn-care steps | `112`, `101`, `108` | Offline `101` Fire & Rescue fallback |
| **7. Visually Impaired Emergency** | Blind Mode Voice Assistant | Speech-to-triage with Confirm-Before-Dial + echo-loop suppression | `112`, `108` | `250ms` TTS/mic buffer + `isFinal` gating |
| **8. Non-English Regional Speaker** | Universal Language Selector | Translates UI & AI triage into Hindi, Bengali, Tamil, Marathi, etc. | `112` + category specialist | Exact helpline digits never translated/altered |
| **9. Poor / Offline Network** | Survival Mode / Offline | Activates cached `localStorage` (`lifebridge_verified_registry_v1`) | `112` (Guaranteed) | Zero external network dependency |
| **10. Accidental Tap Recovery** | Toggle-to-Unselect Card | Clicking an active category card unselects it cleanly | No premature dispatch | Instant state reset without page reload |

---

## 5. Automated Verification & Test Coverage

Run the deterministic offline test suite with `npm test` (`vitest run`):
- **`tests/lifebridge.test.js` (10 tests):** Validates category-to-helpline mapping, registry `sourceUrl`/`lastVerified` integrity, malformed/low-confidence `112` fallback, conflicting-modality escalation, Practice Mode `tel:`/`sms:` blocking (including Quick SOS), PII redaction, Google Maps URL formatting, stale GPS labeling, versioned `localStorage` caching, and dual-model failure simulation fallback.
- **`tests/readiness.test.js` (3 tests):** Validates `computeReadiness` across 5/5 full reports, 0/5 empty reports, and explicit `"0"` / `"none"` edge cases.

---

## 6. Repository Structure & Local Setup

```text
├── .github/workflows/deploy.yml     # GitHub Pages CI/CD with VITE_GEMINI_API_KEY
├── src/
│   ├── App.jsx                      # Top-level layout & state orchestrator
│   ├── main.jsx                     # React entry point
│   ├── index.css                    # Civic-Tech UI, Okabe-Ito & Survival Mode styles
│   ├── components/
│   │   ├── BlindVoiceOverlay.jsx    # Voice-first modal with echo-loop suppression
│   │   ├── CrisisTimeline.jsx       # Chronological event log & freshness indicator
│   │   ├── DecoyBlogScreen.jsx      # Stealth decoy camouflage view
│   │   ├── PracticeDispatchModal.jsx# Optional simulation dispatch preview
│   │   ├── ReadinessMeter.jsx       # 5-point SVG Dispatch Readiness Meter
│   │   ├── RoleBriefingCard.jsx     # Tabbed responder packets + WhatsApp/Share
│   │   ├── TopBar.jsx               # Header, Universal Language Selector, Quick Exit
│   │   ├── TrustAnalysisCard.jsx    # TRUST breakdown + 60s Visual First-Aid Guide
│   │   ├── VerifiedDialerPanel.jsx  # One-tap 112 dialer, Teleprompter, Return-to-Rescue
│   │   └── ZeroFrictionTriage.jsx   # Silent SOS, Common Emergencies, + Other Guided Intake
│   ├── constants/languages.js       # 11-language selector & UI translation dictionary
│   ├── data/
│   │   ├── sampleScenarios.js       # Offline simulation scenarios
│   │   └── verifiedHelplines.js     # Immutable Indian official helpline registry
│   ├── hooks/useEmergencyConnectivity.js # Online/offline & registry cache hook
│   ├── lib/readiness.js             # 5-point dispatch readiness scorer
│   ├── services/geminiService.js    # @google/genai multimodal client & fallback chain
│   └── utils/
│       ├── deterministicFirewall.js # Helpline registry filter & escalation guard
│       ├── dispatchHandler.js       # Safe Call/SMS/Quick SOS dispatcher
│       ├── validators.js            # Canvas compression, PII redaction, GPS formatting
│       └── voiceAssistant.js        # SpeechSynthesis & SpeechRecognition helpers
└── tests/
    ├── lifebridge.test.js           # 10-test firewall, privacy & resilience suite
    └── readiness.test.js            # 3-test dispatch readiness suite
```

### Local Setup
```bash
npm install
```
Create a `.env` file (excluded via `.gitignore`):
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```
Run locally, test, or build for production:
```bash
npm run dev     # Start Vite development server
npm test        # Run 13-test offline Vitest suite
npm run build   # Build production bundle into dist/
```

---

## 7. Ethical & AI Safety Disclaimer

> **Disclaimer:** LIFEBridge AI uses artificial intelligence for rapid triage and can occasionally make mistakes. We are not medical, legal, or emergency professionals—our platform helps connect you to verified human experts and official responders in time.
