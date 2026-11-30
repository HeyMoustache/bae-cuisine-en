@echo off
rem Installs Bae best bae cuisine (English) on the Monsieur Cuisine Connect (English wizard).
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "Get-ChildItem -Recurse -LiteralPath '%~dp0tools' | Unblock-File" >nul 2>&1
start "" powershell -NoProfile -STA -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0tools\setup\installeur.ps1"
