@echo off
title Starting AIVOA Pharmaceutical Complaint Management System
echo =========================================================================
echo             AIVOA - Pharmaceutical Complaint Management System
echo =========================================================================
echo.
echo Launching Backend FastAPI Server (Port 8001)...
start "AIVOA Backend (FastAPI)" cmd /k "cd /d "%~dp0backend" && python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001"

echo Launching Frontend Vite App (Port 5173)...
start "AIVOA Frontend (Vite)" cmd /k "cd /d "%~dp0frontend" && npm run dev"

echo.
echo Both servers are launching:
echo  - Backend API:  http://127.0.0.1:8001
echo  - Frontend App: http://127.0.0.1:5173
echo =========================================================================
