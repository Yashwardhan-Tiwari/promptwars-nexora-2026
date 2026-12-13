# LIFEBridge AI – From Crisis to Action

**LIFEBridge AI – From Crisis to Action** is a zero-friction, production-grade React + Vite emergency coordination web application powered by the **Google Gemini API (`@google/genai`)** and built on a **Decoupled Intelligence** architecture: Gemini perceives messy multimodal emergency inputs (text, photos/screenshots, and English/Hindi voice audio), while a strict deterministic safety firewall maps outputs **only** to an auditable Indian official helpline registry, structured **TRUST** breakdowns, and Safe-to-Share responder packets.

---

## 1. The Problem
During active emergencies—floods, highway crashes, medical distress, or viral rumor panics—victims and bystanders face three compounding failures:
1. **Unstructured, Multilingual Chaos:** Real distress arrives in mixed English/Hindi/Hinglish text, shaky photos, or urgent voice clips.
2. **Hallucination Risk in Life-Safety Routing:** Unconstrained LLMs can fabricate phone numbers, miss cross-modal contradictions (e.g., calm text claiming *"we are fine"* alongside a photo showing engine smoke and a slumped occupant), or amplify unverified WhatsApp forwards.
3. **Zero-Time Friction:** Traditional forms, landing pages, and unverified numbers cost critical seconds when callers need an instant verified helpline and a crisp script for dispatchers.

---

## 2. System Architecture & Safety Pipeline

```mermaid
flowchart LR
    A["User Input (Text / Voice / Photo / GPS)"] --> B["PII Redaction & Input Sanitizer"]
    B --> C["Gemini Triage & Multilingual Engine"]
    C --> D["Deterministic Helpline Firewall (Hardcoded Indian Emergency Routing)"]
    D --> E["Offline Fallback & Role Briefing Card"]

    style A fill:#F1F5F9,stroke:#0F172A,color:#0F172A
    style B fill:#EFF6FF,stroke:#1D4ED8,color:#0F172A
    style C fill:#EFF6FF,stroke:#1D4ED8,color:#0F172A
    style D fill:#FEF2F2,stroke:#DC2626,color:#991B1B
    style E fill:#ECFDF5,stroke:#059669,color:#065F46
```

## 3. Decoupled Intelligence & LIFEBridge TRUST Layer
LIFEBridge AI separates **AI Perception** from **Deterministic Safety Execution**:
- **Perception Engine (`src/services/geminiService.js`):** Single-call multimodal `generateContent` (`responseMimeType: "application/json"`) processes text, `<canvas>`-compressed JPEG images, and voice audio (`MediaRecorder` / audio upload).
- **LIFEBridge TRUST Analysis (`src/components/TrustAnalysisCard.jsx`):**
  1. **What We Know:** Auditable source tags (`[You said]`, `[Photo shows]`, `[Voice audio]`, `[Unverified forward]`).
  2. **What's Unverified / Missing + 1 Critical Follow-Up:** Preserves uncertainty, blocks rumor amplification, and provides an inline quick-reply box that updates the live Crisis Timeline.
  3. **Immediate Safety Checklist (0–5 Min):** Actionable, checkable bilingual steps.
  - **Conflicting-Modality Escalation Guard:** Deterministically escalates urgency to `CRITICAL` if visual/sensor evidence contradicts calm text.
  - **Cascading Secondary Risks:** Flags hypothermia, road isolation, vehicle fire, or respiratory deterioration early.

---

## 4. Top-10 Disaster & Crisis Reliability Matrix

| Scenario & Severity | AI Triage & Multilingual Action | Deterministic Helpline Routed | PII & Privacy Protection | Offline / Low-Signal Survival Behavior |
| :--- | :--- | :--- | :--- | :--- |
| **1. Medical Emergency (CRITICAL)** | Detects cardiac/respiratory distress in 10+ languages; outputs 60s CPR/airway guide | `112`, `108` | Redacts caller phone & name in responder packets | Cached `lifebridge_verified_registry_v1` + offline CPR SVG steps |
| **2. Fire / Smoke (CRITICAL)** | Identifies smoke/entrapment; escalates calm text if photo shows flames | `112`, `101`, `108` | Strips personal numbers while keeping `112`/`101` | Survival Mode pure B&W zero-animation checklist |
| **3. Domestic / Women's Safety (CRITICAL)** | Silent SOS (No-Type) arms discreet packet + instant decoy blog camouflage | `112`, `181`, `1091` | Zero audio, zero speech prompts, `Esc` / `Ctrl+Shift+L` | Works 100% offline with cached `181`/`112` & GPS |
| **4. Child Distress / Missing (HIGH)** | Flags `[Unverified forward]` rumors; asks 1 critical verification question | `112`, `1098` | Redacts guardian/reporter PII from shareable briefs | Deterministic category fallback routes to `1098` |
| **5. Road Accident (CRITICAL)** | Conflicting-modality guard escalates minor text + severe crash photo | `112`, `108`, `101`, `100` | Safe-to-Share brief redacts personal phones/names | Preserves Google Maps link & `Last Known Good Location` |
| **6. Earthquake / Structural Collapse (CRITICAL)** | Extracts entrapment count & floor/landmark; generates rescue brief | `112`, `1078`, `101` | Strips personal identifiers before NGO/shelter share | Offline deterministic heuristic + local checklist |
| **7. Flood / Severe Weather (CRITICAL)** | Flags hypothermia & road-isolation secondary risks | `112`, `1078`, `1070`, `108` | Redacts personal contact info; keeps GPS coordinates | Cached NDMA (`1078`) & Control Room (`1070`) |
| **8. Gas / Chemical Leak (HIGH)** | Guided `+ Other Emergency` captures active hazard & people affected | `112`, `101`, `108` | Sanitizes raw text & validates max 10 MB uploads | Instant offline triage rules if Gemini unreachable |
| **9. Silent Threat / Intrusion (CRITICAL)** | 1-tap Silent SOS card switches to `Daily Tech & Campus Blog` | `112`, `181`, `100` | Hides active emergency UI; no visible unlock button | Silent GPS capture + offline `112` packet |
| **10. Zero-Connectivity Offline Mode (HIGH)** | Activates `DEMO SIMULATION` / offline deterministic triage rules | `112` (Guaranteed) | Zero external transmission; local-only processing | Full `localStorage` helpline cache + Survival Mode |

## 5. Auditable Indian Helpline Firewall (`src/data/verifiedHelplines.js` & `src/utils/deterministicFirewall.js`)
The deterministic firewall strictly filters every AI recommendation against an immutable registry of **11 verified Indian official helplines**:
- `112` — ERSS Unified National Emergency (Police, Fire, Medical, Disaster) (`https://ners.in`)
- `100` — Police Emergency Control Room (`https://mha.gov.in`)
- `101` — Fire & Rescue Services (`https://mha.gov.in`)
- `108` — Emergency Medical & Disaster Ambulance (`https://nhm.gov.in`)
- `102` — Maternal & Basic Ambulance Service (`https://nhm.gov.in`)
- `1078` — NDMA National Disaster Management Helpline (`https://ndma.gov.in`)
- `1070` — National / State Disaster Control Room (`https://ndmindia.mha.gov.in`)
- `1098` — Childline India (`https://www.childlineindia.org`)
- `1091` — Women Helpline (Police) (`https://ncw.nic.in`)
- `181` — Women & Domestic Distress Helpline (`https://wcd.nic.in`)
- `1930` — National Cyber Crime Helpline (`https://cybercrime.gov.in`)

Any fabricated or unknown number is stripped and logged in `why_these_contacts`. Low-confidence or malformed outputs force a conservative **`112` fallback**. All verified helplines are cached offline in versioned `localStorage` (`lifebridge_verified_registry_v1`).

---

## 4. Accessibility Suite (WCAG AA/AAA)
- **Zero-Landing-Page Command Center:** Opens straight into 2-column triage (stacks cleanly on mobile) with semantic `<header>`, `<main>`, `<section>`, explicit `<label>`s, and `aria-live` polite/assertive regions.
- **Okabe-Ito Color-Blind Safe Mode:** `#0072B2`, `#D55E00`, `#F0E442`, `#009E73` paired with geometric badges (`▲ CRITICAL`, `◆ HIGH`, `● MODERATE`, `■ VERIFIED`).
- **Blind Voice Mode (`src/components/BlindVoiceOverlay.jsx`):** Bilingual (`EN` / `हिंदी`) `speechSynthesis` + `SpeechRecognition` with strict **Confirm-Before-Dial** (`"Calling 112, National Emergency. Say Yes to confirm or click Confirm"`).
- **Survival Mode:** Strips all animations/transitions into pure high-contrast black & white.
- **Full Keyboard Navigation:** Arrow keys (`ArrowLeft`/`ArrowRight`/`Home`/`End`) on `role="tablist"` responder packet tabs.

---

## 5. Security, Privacy & Model Lifecycle
- **Hard-Enforced Practice Mode (ON by default):** Persistent safety banner prevents real `tel:` / `sms:` triggers across all dial buttons and Quick SOS unless the user explicitly confirms turning Practice Mode OFF.
- **Session-Only API Keys:** Entered via the top-bar **"API Key Settings"** modal into `sessionStorage` only (with Google Cloud HTTP referrer restriction warning). Optional `VITE_GEMINI_API_KEY` for local `.env` development only (never committed).
- **Safe-to-Share Privacy Toggles:** Redacts personal phone numbers and names from Rescue, Medical, and NGO responder briefs while preserving official short codes and Google Maps links.
- **Bounded Efficiency:** `<canvas>` image compression (max `1024px` width, JPEG `0.8`), 10 MB raw upload cap, and `15,000ms` `AbortController` timeout on every Gemini call.
- **Model Lifecycle Choices:** Uses modern Gemini models (`gemini-3.8-flash` default primary, `gemini-3.5-flash-lite` fast fallback, optional `gemini-4-hydrogen` selector; avoids retired 2.5 models). Invalid keys (`401`/`403`) raise a visible configuration alert; primary + fallback outages trigger the clearly badged **`DEMO SIMULATION — Offline Fallback, Not Live AI`** mode.

---

## 6. Google Services & Attribution
**Powered by Google Gemini API & Google AI Studio** (`@google/genai`), integrated with Google Maps coordinate links (`https://www.google.com/maps?q=lat,lng`).

---

## 7. Local Setup & Testing (`npm test`)
```bash
npm install
npm test
npm run dev
```
The 10-test offline Vitest suite (`tests/lifebridge.test.js`) validates category routing, registry integrity, malformed-JSON `112` fallback, conflicting-modality escalation, Practice Mode blocking (including Quick SOS), privacy redaction, Google Maps formatting, stale GPS labeling, versioned `localStorage` caching, and dual-model failure simulation fallback.

---

## 8. 15-Second Judge Demo Script
1. **(0–3s)** Point to the persistent **Practice Mode ON** banner and open directly into the 2-column command center (no landing page).
2. **(3–7s)** Click **"2. Highway Crash (Conflicting Modality)"** (fictional preset): show calm text (*"Minor fender bender, we are fine"*) vs severe visual context (*engine smoke, slumped person*) triggering automatic **`▲ CRITICAL`** escalation and routing strictly to **`112`**, **`108`**, **`101`**.
3. **(7–11s)** Click **"Why these contacts?"**, switch to **Safe-to-Share Responder Packets** (`Hide Phone Numbers` / `Hide Personal Names`), and read the **15-Second Operator Teleprompter**.
4. **(11–15s)** Click **`Call 112`** (or **Quick SOS**) to show Practice Mode blocking real `tel:` execution with the simulated dispatch modal, then toggle **EN / हिंदी** & **Color-Blind Safe**!
