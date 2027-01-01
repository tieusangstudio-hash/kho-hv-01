@echo off
chcp 65001 >nul
title Dung TISA Agent
echo Dang tim va tat TISA Agent...
REM Logic giet nam trong stop-tisa.ps1 (giet theo dung python cua venv + chu port 7777).
REM KHONG dung timeout o day: chay an qua VBS se loi "Input redirection is not supported".
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0stop-tisa.ps1"
REM Don cua so CMD den "TISA Agent" kieu cu con sot (flow moi chay an, khong tao cua so nay).
taskkill /F /FI "IMAGENAME eq cmd.exe" /FI "WINDOWTITLE eq TISA BOT*" >nul 2>&1
taskkill /F /FI "IMAGENAME eq cmd.exe" /FI "WINDOWTITLE eq TISA Agent*" >nul 2>&1
echo Xong.
exit /b 0
