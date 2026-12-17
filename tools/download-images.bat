@echo off
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File "download-images.ps1"
pause
