$ErrorActionPreference = "Stop"

Set-Location $PSScriptRoot\..

Write-Host "`nChecking TERRAVANT frontend deployment configuration..." -ForegroundColor Cyan

if (!(Test-Path "frontend\package.json")) {
    throw "Frontend package.json not found. Deployment cancelled."
}

$rootConfig = Get-Content "vercel.json" -Raw | ConvertFrom-Json
$frontendConfig = Get-Content "frontend\vercel.json" -Raw | ConvertFrom-Json

if ($rootConfig.framework -ne "fastapi") {
    throw "Root Vercel configuration is not FastAPI. Review vercel.json."
}

if ($frontendConfig.framework -ne "vite") {
    throw "Frontend Vercel configuration is not Vite. Deployment cancelled."
}

$projectInfo = (& cmd.exe /c "vercel.cmd project inspect terravant 2>&1" | Out-String)

if ($LASTEXITCODE -ne 0) {
    throw "Could not inspect Vercel project settings."
}

if ($projectInfo -notmatch '(?m)^\s*Root Directory\s+\.\s*$') {
    throw "Vercel Root Directory is not repository root (.). Deployment cancelled."
}

if ($projectInfo -notmatch '(?m)^\s*Framework Preset\s+Vite\s*$') {
    throw "Vercel Framework Preset is not Vite. Deployment cancelled."
}

Write-Host "Configuration verified." -ForegroundColor Green
Write-Host "Deploying frontend only..." -ForegroundColor Cyan

& cmd.exe /c "vercel.cmd deploy frontend --prod"

if ($LASTEXITCODE -ne 0) {
    throw "Frontend deployment failed."
}

Write-Host "`nFrontend deployment completed." -ForegroundColor Green
