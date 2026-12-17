@echo off
title AI DIGITAL TRUST LAYER - LAUNCHER
color 0B

echo ========================================================
echo         AI DIGITAL TRUST LAYER - SYSTEM STARTUP
echo ========================================================
echo.
echo Launching FastAPI Backend on http://localhost:8000 ...
start "AI Trust Layer - Backend" cmd /k "cd /d "%~dp0backend" && python -m uvicorn main:app --reload --port 8000"

echo.
echo Launching Vite React Frontend on http://localhost:5173 ...
start "AI Trust Layer - Frontend" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo ========================================================
echo Both services are booting up!
echo - Frontend: http://localhost:5173
echo - Backend:  http://localhost:8000
echo - Swagger:  http://localhost:8000/docs
echo ========================================================
echo.
pause
