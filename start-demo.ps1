$ErrorActionPreference = "Stop"

Write-Host "Starting FinSight Demo Environment..." -ForegroundColor Cyan

# 1. Start Backend in background jobs or new window
Write-Host "Starting FastAPI Backend on port 8000..." -ForegroundColor Yellow
$backendJob = Start-Job -ScriptBlock {
    Set-Location -Path "$using:PWD\backend"
    
    # Try to find python executable
    $pythonPath = "python"
    if (Test-Path ".\venv\Scripts\python.exe") {
        $pythonPath = ".\venv\Scripts\python.exe"
    } elseif (Test-Path ".\venv_clean\Scripts\python.exe") {
        $pythonPath = ".\venv_clean\Scripts\python.exe"
    }
    
    & $pythonPath -m uvicorn app.main:app --reload --port 8000
}

# 2. Start Frontend
Write-Host "Starting Next.js Frontend on port 3000..." -ForegroundColor Green
Set-Location -Path "$PWD\frontend"
& npm run dev

# Cleanup when frontend exits
Write-Host "Stopping Backend..." -ForegroundColor Yellow
Stop-Job $backendJob
Remove-Job $backendJob
