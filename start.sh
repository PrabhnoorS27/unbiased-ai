#!/bin/bash
echo "Starting Unbiased AI Toolkit..."
cd ~/Downloads/unbiased-ai-toolkit/backend
source venv/bin/activate
export GEMINI_API_KEY=your-gemini-key-here
uvicorn main:app --reload --port 8000 &
cd ~/Downloads/unbiased-ai-toolkit/frontend
npm start
