@echo off
chcp 65001 >nul
title TISA Agent watchdog
REM Restart TISA Agent when /health stops answering. Use: tisa-watchdog.bat install | uninstall | check | status
REM Logic lives in tisa-watchdog.ps1 (per-user Task Scheduler task, no admin needed).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0tisa-watchdog.ps1" %1
