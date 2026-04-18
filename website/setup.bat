@echo off
REM Stock Trading Website - Quick Setup Script for Windows

echo 🚀 Setting up Stock Trading ^& Portfolio Optimization Website...
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do set NODE_VERSION=%%i
echo ✓ Node.js found: %NODE_VERSION%
echo.

REM Install backend dependencies
echo 📦 Installing backend dependencies...
cd backend
call npm install
cd ..

REM Install frontend dependencies
echo 📦 Installing frontend dependencies...
cd frontend
call npm install
cd ..

echo.
echo ✅ Setup complete!
echo.
echo 🎉 To start the application:
echo.
echo    Backend (Command Prompt 1):
echo    cd website\backend
echo    npm start
echo.
echo    Frontend (Command Prompt 2):
echo    cd website\frontend
echo    npm start
echo.
echo    Access the app at: http://localhost:3000
echo    API running at: http://localhost:5000
echo.
pause
