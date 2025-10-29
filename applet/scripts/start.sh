#!/bin/bash

echo "🎨 ComfyUI Workflow Studio - Setup & Start"
echo "=========================================="
echo ""

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo ""
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  Creating .env file..."
    echo "VITE_RUNCOMFY_API_KEY=15b7dce9-9747-41ad-920e-369a473b08b5" > .env
    echo "✅ .env file created"
    echo ""
fi

echo "🚀 Starting development server..."
echo "📱 Open http://localhost:3000 in your browser"
echo ""

npm run dev

