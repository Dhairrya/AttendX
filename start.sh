#!/bin/bash

echo "🚀 Starting AttendX Smart Attendance Platform..."
echo "------------------------------------------------"

# Kill any existing node process on ports 5000 or 5173
lsof -ti:5000 | xargs kill -9 2>/dev/null
lsof -ti:5173 | xargs kill -9 2>/dev/null

echo "1️⃣ Starting Backend Server on http://0.0.0.0:5000..."
cd /Users/krishh/.gemini/antigravity/scratch/attendx/server && node server.js &

sleep 2

echo "2️⃣ Starting Frontend Client on http://0.0.0.0:5173..."
cd /Users/krishh/.gemini/antigravity/scratch/attendx/client && npm run dev -- --host 0.0.0.0

