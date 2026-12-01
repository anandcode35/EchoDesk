# EchoDesk — recovered project files

This bundle contains files recovered from the ChatGPT Library on 2026-12-01.

## Included
- `EchoDesk-Frontend/` — React/Vite frontend source (App.tsx, styles, package config, README, etc.)
- `echodesk_prototype/` — original static prototype (index.html and README)
- `echodesk_standalone.html` — standalone dashboard connected to the backend health/chat routes
- `echodesk.db` — saved SQLite database file
- `start-echodesk.bat` — saved Windows launcher
- `EchoDesk_Complete_Project_Report.docx` — project report and recovered architecture notes
- `EchoDesk Neon AI Support Logo.png` — saved project logo
- Original ZIP archives are also retained.

## Important: backend source not recovered
The historical backend folder was `C:\Users\Anand\Downloads\EchoDesk-Backend`. Its recorded source files were:
`app/main.py`, `app/main_backup.py.py`, `app/database.py`, `app/hindsight_service.py`, `app/incident_service.py`, and `app/outcome_service.py`.
Those Python source files were not present in the recovered Library, so they are listed in the report/README but are not fabricated or included here. The `.env` file and virtual environment are also intentionally not included.

## Previously recorded run command
From the backend root, activate `.venv` and run:
`python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000`

Keep API credentials in a local `.env` file; never commit secrets.
