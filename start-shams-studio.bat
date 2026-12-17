@echo off
title Shams Studio Launcher
cd /d "k:\VibeCoding Projects\ShamsStudio"

netstat -ano | findstr ":3000" | findstr "LISTENING" >nul
if %errorlevel%==0 (
    start "" "http://localhost:3000"
    exit /b 0
)

start "Shams Studio Server" /min cmd /k "npm.cmd run dev"
timeout /t 3 /nobreak >nul
start "" "http://localhost:3000"
