@echo off
rem Startet das CRM und oeffnet den Browser.
title Eigenes CRM
cd /d "%~dp0"
if not exist app.mjs (
  echo Bitte zuerst den ganzen Ordner entpacken: Rechtsklick auf die Zip-Datei, "Alle extrahieren".
  echo Please unpack the whole folder first: right-click the zip file, "Extract All".
  pause
  exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js fehlt. Bitte die LTS-Version von https://nodejs.org installieren und noch einmal starten.
  echo Node.js is missing. Please install the LTS version from https://nodejs.org and start again.
  pause
  exit /b 1
)
node app.mjs --oeffnen
pause
