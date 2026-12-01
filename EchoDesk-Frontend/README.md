# EchoDesk Frontend

A React + TypeScript + Vite frontend for the existing EchoDesk FastAPI backend.

## Included working integrations

- `GET /health` — backend connection status
- `POST /api/chat` — Groq chat with Hindsight customer memory
- `GET /api/incidents` — detected incident patterns
- `POST /api/incidents/report` — submit an issue report
- `POST /api/outcomes` — record a customer outcome

The Customer Memory page displays `memory_used` returned by successful chat calls. The supplied backend does not expose a separate memory-list endpoint. The supplied API also does not expose an outcome-history read endpoint, so the frontend intentionally does not invent customer records, historical outcomes, or analytics.

## Requirements

- Node.js 18 or newer
- Your existing EchoDesk FastAPI backend and its Python dependencies
- Existing backend `.env` configured with Groq and Hindsight credentials

## Run the frontend

1. Extract this ZIP.
2. Open a terminal in the extracted `EchoDesk-Frontend` folder.
3. Install packages:

   ```bash
   npm install
   ```

4. Copy `.env.example` to `.env` (optional if using the default local API URL).
5. If your backend runs somewhere else, set `VITE_API_BASE_URL` in `.env`, for example:

   ```env
   VITE_API_BASE_URL=http://127.0.0.1:8000
   ```

6. Start the frontend:

   ```bash
   npm run dev
   ```

7. Open the Vite URL shown in the terminal (normally `http://127.0.0.1:5173`).

## Run the backend in a separate terminal

From the backend project root, with your virtual environment activated:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The backend CORS configuration supplied with the project already allows `http://127.0.0.1:5173` and `http://localhost:5173`.

## Important backend file still required

Your supplied `main.py` imports `app.outcome_service`. Make sure the backend project contains `app/outcome_service.py`; it was not included in the files provided for this frontend integration. Do not replace your existing backend files with the frontend files.

## Production build

```bash
npm run build
```

Vite writes the static production build to `dist/`. Configure your deployment host to serve this directory and set `VITE_API_BASE_URL` to your deployed HTTPS backend URL before building.
