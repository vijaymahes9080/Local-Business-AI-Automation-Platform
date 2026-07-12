# Local Business AI Automation Platform (Open-Source Prototyping Hub)

This is an open-source, lightweight, and highly extensible **Local Business AI Automation Innovation Platform**. It automates customer communication, business operations, scheduling, lead collection, and follow-ups across multiple communication channels (WhatsApp, Web Chat, and Voice Calls) using a 100% free and open-source stack.

---

## Key Features

The platform provides a unified, glassmorphic dark-theme command dashboard split into 8 interactive panels:

1. **Innovation Dashboard**: Track business metrics, growth trends using custom inline SVG charts, chronological logs, and calendar schedules.
2. **Automation Studio**: Design message-to-action pipelines using drag-and-drop nodes (Triggers, Conditions, Actions) on a custom coordinate-mapped grid canvas with visual execution highlighting.
   
   ![Automation Studio Node Canvas](src/assets/automation_studio_preview.png)

3. **AI Control Center**: Fine-tune LLM engines (Ollama, Gemini, GPT), tone parameters, system prompt personas, and index local knowledge documents (RAG context).
4. **Voice Agent & Campaign Studio**: Configure custom acoustic personas, record/process voice clones, and launch auto-dial outbound call campaigns.
   
   ![AI Voice Agent Avatar](src/assets/ai_voice_avatar.png)

5. **Analytics Console**: Monitor customer satisfaction (CSAT) rings, sentiment analyzer breakdowns, and system latency metrics.
   
   ![Analytics Dashboard Console](src/assets/analytics_dashboard_preview.png)

6. **Simulator Portal**: Test AI responses inside simulated WhatsApp chats, Web Chat widgets, and a voice SIP call interface utilizing the browser's native Speech Synthesis (Web Speech API).
   
   ![Simulator Portal Channels](src/assets/simulator_portal_preview.png)

7. **Mobile Companion App**: A simulated smartphone screen representing the merchant app, supporting unified inbox logs, notifications, and manual operator overrides.
8. **Integrations Hub**: Manage API keys, webhook logs, and simulate POST webhooks from external gateways (Stripe, HubSpot CRM) to test automation triggers.

---

## Tech Stack

- **Frontend**: Vite + React + TypeScript + Vanilla CSS (No Tailwind CSS, fully custom visual system)
- **Backend API Layer**: Node.js + Express (serving routes on port `5000` for conversational queries, log tracking, and database actions)
- **Database**: In-memory database with local JSON backup persistence (`server/db.json`)
- **Voice System**: HTML5 Web Speech API (free client-side text-to-speech)

---

## Quick Start Guide

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18 or higher recommended).

### 1. Install Dependencies
Run the following command in the project root to install packages:
```bash
npm install
```

### 2. Run Concurrently (Client + Server)
Start the Vite developer frontend server and Express backend server in parallel:
```bash
npm run dev
```

### 3. Open the Dashboard
Navigate to the local frontend URI in your browser:
```
http://localhost:3000
```

---

## How to Test and Verify

### A. Simulating WhatsApp/Web Booking
1. Go to the **Simulator Portal** tab.
2. Under **WhatsApp Sim** or **Web Chatbot**, type: *"I need to book an oil change for tomorrow."*
3. The AI receptionist will detect the intent, retrieve services from the knowledge base, and suggest tomorrow's open slots.
4. Respond with a slot choice (e.g., *"11:00"*) along with email/phone details.
5. Once confirmed, check the **Dashboard** or **Mobile App** tab—you will observe that a new scheduled block is rendered in the active calendar, and metrics like revenue/lead conversions have updated.

### B. Simulating Voice AI Calls
1. Select the **Voice AI Assistant** inside the **Simulator Portal**.
2. Click **Dial Receptionist (Inbound)**.
3. The call connects, and a wave spectrum visualizes amplitude. The receptionist will greet you using browser synthesis audio.
4. Type or speak a request (e.g., *"What is your location?"*), hit **Speak**, and watch the AI transcribe, analyze intent, and speak back the correct response.

### C. Webhook Telemetry Verification
1. Go to the **Integrations** tab.
2. Scroll to the bottom to monitor the **API Telemetry Logs Console**.
3. Under **Webhook Simulation**, click **POST Stripe Webhook** or **POST CRM Webhook**.
4. The terminal console immediately records the incoming Stripe charge event, marking customer transactions as PAID in the background.

---

## License

This project is licensed under the MIT License - see the [LICENSE](file:///d:/current%20project/Local%20Business%20AI%20Automation%20Platform/LICENSE) file for details.

