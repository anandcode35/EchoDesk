@echo off
title EchoDesk Intelligent Support Platform
echo =======================================================
echo          Starting EchoDesk Enterprise Platform
echo =======================================================
echo.

set PATH=C:\Users\Anand\AppData\Local\Programs\nodejs;%PATH%

echo [1/2] Starting EchoDesk FastAPI Backend on http://127.0.0.1:8000 ...
start "EchoDesk-Backend" /min cmd /c "cd /d C:\Users\Anand\Downloads\EchoDesk-Backend && .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000"

timeout /t 2 /nobreak >nul

echo [2/2] Starting EchoDesk Web Application on http://localhost:5173 ...
start "EchoDesk-Frontend" /min cmd /c "cd /d C:\Users\Anand\.gemini\antigravity\scratch\echodesk && npm run preview -- --port 5173 --host"

timeout /t 2 /nobreak >nul

echo.
echo Launching EchoDesk in your default browser...
start http://localhost:5173/

echo.
echo =======================================================
echo EchoDesk is running!
echo Frontend: http://localhost:5173/
echo Backend:  http://127.0.0.1:8000/
echo Swagger:  http://127.0.0.1:8000/docs
echo =======================================================
pause
