#!/bin/bash
# Stock Trading Website - Quick Setup Script

echo "🚀 Setting up Stock Trading & Portfolio Optimization Website..."
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js found: $(node --version)"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd backend
npm install --silent
cd ..

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd frontend
npm install --silent
cd ..

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎉 To start the application:"
echo ""
echo "   Backend (Terminal 1):"
echo "   cd website/backend"
echo "   npm start"
echo ""
echo "   Frontend (Terminal 2):"
echo "   cd website/frontend"
echo "   npm start"
echo ""
echo "Access the app at: http://localhost:3000"
echo "API running at: http://localhost:5000"
echo ""
