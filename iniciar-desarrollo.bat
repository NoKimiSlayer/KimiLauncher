@echo off
rem Abre el Kimi Launcher en modo desarrollo (sin instalar). Doble clic para usarlo.
cd /d "%~dp0"
call npm start
if errorlevel 1 pause
