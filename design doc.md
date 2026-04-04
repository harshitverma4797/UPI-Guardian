Here is a comprehensive Design Document for **UPI Guardian**, mapping your PRD’s functional requirements to the premium, intelligent aesthetic of the Infynyte Club Dribbble reference. 

The document is explicitly structured with modular component breakdowns and state definitions, making it highly optimized for rapid, AI-assisted development workflows.

***

# UI/UX Design Document: UPI Guardian

## 1. Design Vision & Aesthetic
Inspired by modern, intelligent portfolio management systems, the UI will communicate trust, advanced technology, and real-time security. 

* **Theme**: Dark Mode Fintech with high-contrast, glowing accents.
* **Color Palette**:
    * **Background**: `#040401` (Deep Space Black) - provides a premium canvas.
    * **Surface/Cards**: `#1A1A1A` with subtle glassmorphism (translucency) to create depth.
    * **Primary Accent**: `#D0F716` (Neon Lime) - Used for primary actions, secure states, and "Allow" paths.
    * **Secondary/Text Colors**: `#F8FBE0` (Off-white for primary text), `#A6A896` (Muted grey-green for metadata/secondary text).
    * **Intervention Colors**: 
        * *Medium Risk*: `#FFB020` (Amber) 
        * *High Risk/Block*: `#FF4842` (Vibrant Red)
* **Typography**: Clean, geometric sans-serif (e.g., *Inter* or *Plus Jakarta Sans*). Font weights should heavily contrast (e.g., Bold for numbers, Regular for labels) to ensure legibility for the Elderly and Distracted personas.

## 2. Core Screen Architecture

### Screen 1: Initiation (The Payment Hub)
A familiar but elevated transaction interface.
* **Layout**: Vertical stack.
* **Components**:
    * `ReceiverHeader`: Avatar placeholder, receiver name, and VPA.
    * `AmountDisplay`: Oversized, glowing numeric display (`#F8FBE0`).
    * `ContextInput`: A minimal, single-line text field for the transaction note.
    * `ActionCTA`: Fixed at the bottom. Full-width button in `#D0F716` with dark text: **"Pay Securely"**.

### Screen 2: Interception (The "Magic" State)
The crucial <500ms transition where the ML engine does its work.
* **Layout**: Semi-transparent dark overlay over the Initiation screen.
* **Components**:
    * `ScannerAnimation`: A horizontal or circular scanning line in `#D0F716`, accompanied by a subtle pulse effect.
    * `StatusText`: "Analyzing transaction security..." (pulsing opacity).
    * *UX Note*: This must feel highly technical and instantaneous. 

### Screen 3: Adaptive Intervention UI (Dynamic Engine)
The UI dynamically renders one of three states based on the backend ML `risk_score`.

**State A: Low Risk (0 - 30)**
* **UI Response**: Seamless pass-through.
* **Components**: Native UPI PIN bottom sheet slides up. A tiny `#D0F716` shield icon appears next to the amount indicating "Verified Safe."

**State B: Medium Risk (31 - 70) - The Friction Layer**
* **UI Response**: A bottom sheet slides up, halting the immediate flow.
* **Components**:
    * `WarningHeader`: Amber yield icon with "Caution Advised".
    * `TriggerBentoBox`: A grid of small pill-shaped tags showing the ML flags (e.g., `[New Receiver]`, `[Unusual Time]`).
    * `AcknowledgmentBox`: A prominent checkbox: *"I have verified this receiver and understand the risks."*
    * `ProceedCTA`: Initially disabled/greyed out. Becomes active (Amber) only after the checkbox is ticked.

**State C: High Risk (71 - 100) - The Hard Stop**
* **UI Response**: Full-screen modal overlay (blocks the background entirely to snap the user out of autopilot).
* **Components**:
    * `DangerGraphic`: A pulsing Red shield or stop icon.
    * `Headline`: "🚨 Transaction Blocked for Your Safety" (Bold, Red).
    * `ExplanationCard`: A dark grey surface detailing the exact scam pattern matched (e.g., *"This transaction matches patterns of known 'Refund/Lottery' scams. Velocity checks failed."*).
    * `SafeCTA`: A large `#D0F716` button saying **"Return to Safety"** (Closes the payment flow).

## 3. Data & State Payload Structure
To ensure smooth integration between the frontend interface and the Python/FastAPI backend, the application state should be structured around these core objects:

**Outbound (Frontend -> Backend)**
```json
{
  "user_id": "usr_demo_123",
  "receiver_vpa": "unknown@upi",
  "amount_inr": 15000,
  "transaction_note": "Urgent refund fee",
  "timestamp": "2026-04-04T14:00:00Z"
}
```

**Inbound (Backend -> Frontend)**
```json
{
  "risk_score": 88,
  "risk_level": "HIGH",
  "triggers": [
    "Keyword Match: 'Urgent refund'",
    "Anomaly: Amount 5x higher than historical average",
    "First-time interaction"
  ],
  "recommended_action": "BLOCK"
}
```

## 4. Hackathon Demo Strategy
To maximize the impact during a live pitch:
1.  **Build a "Happy Path" and a "Scam Path"**: Hardcode two different receiver VPAs. One triggers a known, safe historical baseline (Score: 12), and the other uses high-risk keywords and amounts (Score: 88).
2.  **Highlight the Interception**: Deliberately slow the `Analyzing` loading state to ~800ms during the demo so the judges can physically see the "Guardian" stepping in before the block screen appears.