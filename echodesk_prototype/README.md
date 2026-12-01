# EchoDesk AI Prototype

A responsive, interactive frontend prototype for EchoDesk AI.

## Run
Open `index.html` in a modern browser. No build step is required.

## Included
- Overview dashboard
- AI support chat demonstration
- Customer directory and profile
- Tickets table
- Memory Explorer with RETAIN / RECALL / REFLECT demo interactions
- Incident Intelligence
- Analytics
- Responsive layout and subtle animations

## Important implementation note
This is a frontend demonstration using illustrative synthetic data and simulated AI responses. It does NOT yet connect to a live FastAPI backend, Groq, SQLite, or Hindsight. The Memory Explorer labels its operations as demonstrations. Connect the frontend to real backend endpoints before representing those operations as live integrations.

## Suggested next integration steps
1. Build FastAPI endpoints for customers, tickets, chat, memory and incidents.
2. Add SQLite models for customers, tickets, interactions and resolution outcomes.
3. Integrate Hindsight retain / recall / reflect on the backend.
4. Integrate Groq server-side; never expose API keys in browser code.
5. Replace the demo chat handler and simulated memory buttons with API calls.
