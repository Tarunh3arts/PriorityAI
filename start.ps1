Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  AI Work Command Center - Starting Up" -ForegroundColor Cyan  
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Start Backend (Port 4000)
Write-Host "[1/3] Starting Backend API..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\backend'; Write-Host 'Backend starting on port 4000...' -ForegroundColor Green; npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 2

# Start AI Service (Port 8000)
Write-Host "[2/3] Starting AI Service..." -ForegroundColor Yellow
$venvPath = "$PSScriptRoot\ai-service\venv\Scripts\Activate.ps1"
if (Test-Path $venvPath) {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\ai-service'; & '$venvPath'; Write-Host 'AI Service starting on port 8000...' -ForegroundColor Green; uvicorn main:app --reload --port 8000" -WindowStyle Normal
} else {
    Write-Host "  [WARN] Python venv not found. Creating..." -ForegroundColor Red
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\ai-service'; python -m venv venv; .\venv\Scripts\Activate.ps1; pip install -r requirements.txt; Write-Host 'AI Service starting on port 8000...' -ForegroundColor Green; uvicorn main:app --reload --port 8000" -WindowStyle Normal
}

Start-Sleep -Seconds 2

# Start Frontend (Port 5173)
Write-Host "[3/3] Starting Frontend..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$PSScriptRoot\frontend'; Write-Host 'Frontend starting on port 5173...' -ForegroundColor Green; npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "  All services starting!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Frontend:    http://localhost:5173" -ForegroundColor White
Write-Host "  Backend API: http://localhost:4000" -ForegroundColor White
Write-Host "  AI Service:  http://localhost:8000" -ForegroundColor White
Write-Host "  Health:      http://localhost:4000/health" -ForegroundColor White
Write-Host ""