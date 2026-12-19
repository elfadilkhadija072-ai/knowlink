@echo off
echo === Build du frontend Mentora (React + Vite) ===
cd /d "%~dp0frontend"
call npm install
if errorlevel 1 (
    echo [ERREUR] npm install a echoue.
    exit /b 1
)
call npm run build
if errorlevel 1 (
    echo [ERREUR] npm run build a echoue.
    exit /b 1
)
echo === Build termine avec succes dans frontend\dist ===
