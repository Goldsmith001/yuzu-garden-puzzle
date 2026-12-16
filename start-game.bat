@echo off
cd /d "%~dp0"
py start-game.py
if errorlevel 1 python start-game.py
pause
