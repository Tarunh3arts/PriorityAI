@echo off
echo Starting AI Work Command Center...

start cmd /k "cd backend && npm run dev"
start cmd /k "cd frontend && npm run dev"
start cmd /k "cd ai-service && .\venv\Scripts\activate.bat && uvicorn main:app --reload --port 8000"

echo All services started in separate windows!
echo Backend API: http://localhost:4000
echo Frontend App: http://localhost:5173
echo AI Service: http://localhost:8000
pause
