# LIFEBridge AI — Zero-Friction Multilingual Emergency Triage & Deterministic Helpline Firewall

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-059669?style=for-the-badge)](https://yashwardhan-tiwari.github.io/promptwars-nexora-2026/)
[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/CSS-Civic_Tech_Design-0F172A?style=for-the-badge)](src/index.css)
[![Google Gemini API](https://img.shields.io/badge/Google_Gemini_API-%40google%2Fgenai-1D4ED8?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![Web Speech API](https://img.shields.io/badge/Web_Speech_API-Bilingual_Voice-D97706?style=for-the-badge)](src/utils/voiceAssistant.js)

> **PromptWars × NEXORA 2026 Submission** — **Live Deployment:** [https://yashwardhan-tiwari.github.io/promptwars-nexora-2026/](https://yashwardhan-tiwari.github.io/promptwars-nexora-2026/)

---

## 1. Problem Statement & Core Innovation

In high-stress emergencies—cardiac arrest, road trauma, domestic danger, or flood entrapment—traditional multi-field forms fail because victims cannot type calmly, and **pure LLM routing is unsafe** because unconstrained models can hallucinate phone numbers or downgrade severe visual/audio hazards.

**LIFEBridge AI** solves this with a **Decoupled Intelligence + Deterministic Indian Helpline Firewall** architecture:
- **AI Perception (`geminiService.js`):** Google Gemini (`@google/genai`) processes messy multimodal inputs (text, `<canvas>`-compressed photos, voice audio, and GPS) in 10+ languages, extracting structured facts, conflicting-modality alerts, and 60-second first-aid guidance.
- **Deterministic Helpline Firewall (`deterministicFirewall.js`):** A strict, rule-based guardrail strips any unverified or fabricated numbers and locks routing **exclusively** to an immutable registry of verified Indian official helplines (`112`, `108`, `181`, `1098`, `1930`, `101`, `100`, `1078`, `1070`, `1091`, `102`).

---

## 2. System Architecture

```mermaid
flowchart TD
    A["Multi-Modal Inputs: Category Cards, QUICK SOS 3 sec, Silent SOS No-Type"] --> B["Blind Mode Voice Assistant and Universal Language Selector"]
    B --> C["PII Redaction and Input Sanitizer"]
    C --> D["Triage Engine: geminiService.js and Deterministic Helpline Firewall"]
    D --> E["Verified Indian Helpline Registry: 112, 108, 181, 1098, 1930, 101"]
    D --> F["Instant One-Tap Dialing and 15-Second Operator Teleprompter"]
    D --> G["Structured Responder Briefs: WhatsApp and Native Share"]
    D --> H["Multilingual Voice Readout with Echo-Loop Suppression"]
```

---

## 3. Accessibility & Safety-First Engineering

- **Blind Mode & Echo-Loop Suppression (`BlindVoiceOverlay.jsx`):** Hardware-level microphone muting (`SpeechRecognition.abort()`) before `window.speechSynthesis.speak(...)`, restarting recognition only after a `250ms` buffer on `onend`, combined with `event.resultIndex` + `isFinal` transcript gating and `2000ms` deduplication to prevent TTS feedback loops.
- **Silent SOS (No-Type) & Quick Exit (`ZeroFrictionTriage.jsx`, `DecoyBlogScreen.jsx`):** Zero-typing panic cards (**Domestic Danger / Unsafe at Home**, **Intruder / Threat Nearby**, **Medical / Cannot Speak**) silently capture GPS, arm `112` & `181` dispatch packets, and switch in the same click to an innocuous **Daily Tech & Campus Blog** decoy screen (re-entry via `Ctrl+Shift+L` or triple-clicking the article title).
- **Universal Multilingual Support (`languages.js`):** Instant UI and AI response localization across English, Hindi, Bengali, Tamil, Telugu, Marathi, Urdu, Arabic, Spanish, French, plus Auto-Detect.
- **Okabe–Ito Color-Blind Safe Mode & Survival Mode (`index.css`):** Vermilion Orange (`#D55E00`) & Deep Cobalt Blue (`#0072B2`) paired with geometric badges (`▲`, `✓`, `◆`), high-contrast borders, and zero-animation Survival Mode.
- **Consumer AI Safety Disclaimer:** LIFEBridge AI uses artificial intelligence for rapid triage and can occasionally make mistakes. It is not a medical, legal, or emergency professional—it connects users to verified human experts and official responders in time.

---

## 4. Top-10 Crisis Scenario Reliability Matrix

| Scenario | Input Mode | AI Triage Action | Deterministic Helpline Guarantee | Latency / Fallback |
| :--- | :--- | :--- | :--- | :--- |
| **1. Cardiac Arrest** | `QUICK SOS 3 sec` / Medical Card | Prioritizes chest-pain/breathing cues + 60s CPR visual steps | `112`, `108` | 15s `AbortController` + offline CPR SVG guide |
| **2. Road Accident** | Photo + Calm Text | Escalates conflicting modality (smoke/slumped person) to `CRITICAL` | `112`, `108`, `101`, `100` | Primary → `gemini-3.5-flash-lite` → offline rules |
| **3. Domestic Abuse / Silent SOS** | `Silent SOS (No-Type)` | Arms discreet `112`/`181` packet + instant decoy blog camouflage | `112`, `181`, `1091` | Zero audio, zero speech prompts, instant `Esc` mask |
| **4. Child in Distress** | Forwarded Screenshot / Text | Flags `[Unverified forward]` + asks 1 critical verification question | `112`, `1098` | Strips unverified phone numbers from briefs |
| **5. Cyber Financial Fraud** | Text / Guided `+ Other` | Categorizes financial/OTP fraud & preserves transaction evidence | `112`, `1930` | Instant deterministic `1930` routing |
| **6. Fire Hazard** | Photo / Fire Card | Flags entrapment & smoke inhalation; outputs 60s burn-care steps | `112`, `101`, `108` | Offline `101` Fire & Rescue fallback |
| **7. Visually Impaired Medical Emergency** | Blind Mode Voice Assistant | Speech-to-triage with Confirm-Before-Dial + echo-loop suppression | `112`, `108` | `250ms` TTS/mic buffer + `isFinal` gating |
| **8. Non-English Regional Speaker** | Universal Language Selector | Translates UI & AI triage into Hindi, Bengali, Tamil, Marathi, etc. | `112` + category specialist | Exact helpline digits never translated/altered |
| **9. Poor / Offline Network Fallback** | Survival Mode / Offline | Activates cached `localStorage` (`lifebridge_verified_registry_v1`) | `112` (Guaranteed) | Zero external network dependency |
| **10. Accidental Tap Recovery** | Toggle-to-Unselect Card | Clicking an active category card unselects it cleanly | No premature dispatch | Instant state reset without page reload |

---

## 5. Project Structure & Local Setup

```text
src/
├── App.jsx                          # Top-level layout & state orchestrator
├── main.jsx                         # React entry point
├── index.css                        # Civic-Tech UI, Okabe-Ito & Survival Mode styles
├── components/
│   ├── BlindVoiceOverlay.jsx        # Voice-first modal with echo-loop suppression
│   ├── CrisisTimeline.jsx           # Chronological event log & freshness indicator
│   ├── DecoyBlogScreen.jsx          # Stealth decoy camouflage view
│   ├── PracticeDispatchModal.jsx    # Optional simulation dispatch preview
│   ├── ReadinessMeter.jsx           # 5-point SVG Dispatch Readiness Meter
│   ├── RoleBriefingCard.jsx         # Tabbed responder packets + WhatsApp/Share
│   ├── TopBar.jsx                   # Header, Universal Language Selector, Quick Exit
│   ├── TrustAnalysisCard.jsx        # TRUST breakdown + 60s Visual First-Aid Guide
│   ├── VerifiedDialerPanel.jsx      # One-tap 112 dialer, Teleprompter, Return-to-Rescue
│   └── ZeroFrictionTriage.jsx       # Silent SOS, Common Emergencies, + Other Guided Intake
├── constants/
│   └── languages.js                 # 11-language selector & UI translation dictionary
├── data/
│   ├── sampleScenarios.js           # Offline simulation scenarios
│   └── verifiedHelplines.js         # Immutable Indian official helpline registry
├── hooks/
│   └── useEmergencyConnectivity.js  # Online/offline & registry cache hook
├── lib/
│   └── readiness.js                 # 5-point dispatch readiness scorer
├── services/
│   └── geminiService.js             # @google/genai multimodal client & fallback chain
└── utils/
    ├── deterministicFirewall.js     # Helpline registry filter & escalation guard
    ├── dispatchHandler.js           # Safe Call/SMS/Quick SOS dispatcher
    ├── validators.js                # Canvas compression, PII redaction, GPS formatting
    └── voiceAssistant.js            # SpeechSynthesis & SpeechRecognition helpers
```

### Local Setup
```bash
npm install
```

Create a `.env` file (never commit it—`.env` and `.env.*` are in `.gitignore`):
```env
VITE_GEMINI_API_KEY=your_gemini_api_key_here
```

Run locally, test, or build for production:
```bash
npm run dev     # Start Vite development server
npm test        # Run 13-test offline Vitest suite
npm run build   # Build production bundle into dist/
```
