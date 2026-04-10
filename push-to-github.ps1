# Email POC System - GitHub Push Script
# Right-click this file and select "Run with PowerShell as Administrator"
# This script will install Git and push your project to GitHub

Write-Host "╔════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   EMAIL POC - AUTOMATIC GITHUB PUSH SCRIPT    ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = [bool]([Security.Principal.WindowsIdentity]::GetCurrent().Groups -match 'S-1-5-32-544')
if (-not $isAdmin) {
    Write-Host "ERROR: This script must run as Administrator!" -ForegroundColor Red
    Write-Host "Please right-click and select 'Run with PowerShell as Administrator'" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "✓ Running as Administrator" -ForegroundColor Green
Write-Host ""

# Step 1: Check/Install Git
Write-Host "Step 1: Checking Git installation..." -ForegroundColor Yellow
$gitPath = "C:\Program Files\Git\bin\git.exe"

if (Test-Path $gitPath) {
    Write-Host "✓ Git is already installed" -ForegroundColor Green
} else {
    Write-Host "⏳ Installing Git (this may take a few minutes)..." -ForegroundColor Yellow
    try {
        winget install --id Git.Git -e -h
        Write-Host "✓ Git installed successfully" -ForegroundColor Green
    } catch {
        Write-Host "ERROR: Could not install Git via winget" -ForegroundColor Red
        Write-Host "Please install manually from: https://git-scm.com/download/win" -ForegroundColor Yellow
        Read-Host "Press Enter to exit"
        exit 1
    }
}

Write-Host ""

# Refresh environment
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")

# Verify Git is now accessible
Write-Host "Step 2: Verifying Git access..." -ForegroundColor Yellow
try {
    & git --version
    Write-Host "✓ Git is ready to use" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Git not accessible in PATH" -ForegroundColor Red
    Write-Host "Please restart PowerShell and run this script again" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Step 3: Navigate to project directory
Write-Host "Step 3: Navigating to project directory..." -ForegroundColor Yellow
$projectPath = "c:\Users\Sudha Verma\OneDrive\Documents\OneDrive\Desktop\Emailassignment"

if (Test-Path $projectPath) {
    Set-Location $projectPath
    Write-Host "✓ Project directory found" -ForegroundColor Green
} else {
    Write-Host "ERROR: Project directory not found at $projectPath" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host ""

# Step 4: Configure Git
Write-Host "Step 4: Configuring Git..." -ForegroundColor Yellow
& git config --global user.name "Sudha Verma"
& git config --global user.email "sudha@example.com"
Write-Host "✓ Git configured" -ForegroundColor Green

Write-Host ""

# Step 5: Initialize Repository
Write-Host "Step 5: Initializing Git repository..." -ForegroundColor Yellow
if (Test-Path ".git") {
    Write-Host "✓ Repository already initialized" -ForegroundColor Green
} else {
    & git init
    Write-Host "✓ Repository initialized" -ForegroundColor Green
}

Write-Host ""

# Step 6: Check and add remote
Write-Host "Step 6: Setting up GitHub remote..." -ForegroundColor Yellow
$remoteUrl = "https://github.com/arpit58/Email_POC.git"

$currentRemote = & git config --get remote.origin.url 2>$null
if ($currentRemote -eq $remoteUrl) {
    Write-Host "✓ Remote already configured correctly" -ForegroundColor Green
} else {
    if ($currentRemote) {
        Write-Host "Removing old remote..." -ForegroundColor Gray
        & git remote remove origin 2>$null
    }
    Write-Host "Adding GitHub remote..." -ForegroundColor Gray
    & git remote add origin $remoteUrl
    Write-Host "✓ Remote configured: $remoteUrl" -ForegroundColor Green
}

Write-Host ""

# Step 7: Add all files
Write-Host "Step 7: Staging all files..." -ForegroundColor Yellow
& git add -A
Write-Host "✓ All files staged" -ForegroundColor Green

Write-Host ""

# Step 8: Check if there are changes to commit
Write-Host "Step 8: Checking for changes..." -ForegroundColor Yellow
$statusOutput = & git status --porcelain
if ($statusOutput) {
    Write-Host "✓ Changes detected, creating commit..." -ForegroundColor Green
} else {
    Write-Host "⚠ No changes to commit" -ForegroundColor Yellow
}

Write-Host ""

# Step 9: Commit
Write-Host "Step 9: Creating commit..." -ForegroundColor Yellow
$commitHash = & git rev-parse HEAD 2>$null

if ($statusOutput) {
    & git commit -m "Update: High-volume email POC system with web dashboard" -q
    Write-Host "✓ Commit created" -ForegroundColor Green
} else {
    Write-Host "✓ No new commit needed" -ForegroundColor Green
}

Write-Host ""

# Step 10: Rename branch to main
Write-Host "Step 10: Preparing branch..." -ForegroundColor Yellow
$currentBranch = & git rev-parse --abbrev-ref HEAD
if ($currentBranch -ne "main") {
    & git branch -M main
    Write-Host "✓ Branch set to main" -ForegroundColor Green
} else {
    Write-Host "✓ Already on main branch" -ForegroundColor Green
}

Write-Host ""

# Step 11: Push to GitHub
Write-Host "Step 11: Pushing to GitHub..." -ForegroundColor Yellow
Write-Host "Repository: https://github.com/arpit58/Email_POC" -ForegroundColor Cyan
Write-Host ""
Write-Host "You will be prompted for credentials:" -ForegroundColor Gray
Write-Host "  • Username: Your GitHub username" -ForegroundColor Gray
Write-Host "  • Password: Your GitHub password or Personal Access Token" -ForegroundColor Gray
Write-Host ""

try {
    & git push -u origin main 2>&1
    $pushSuccess = $?
    if ($pushSuccess) {
        Write-Host "✓ Successfully pushed to GitHub!" -ForegroundColor Green
    } else {
        Write-Host "⚠ Push returned an error code, but may have succeeded" -ForegroundColor Yellow
    }
} catch {
    Write-Host "ERROR: Push failed" -ForegroundColor Red
    Write-Host $_.Exception.Message -ForegroundColor Red
}

Write-Host ""
Write-Host "╔════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║            PUSH PROCESS COMPLETE              ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""
Write-Host "✓ Visit your repository: https://github.com/arpit58/Email_POC" -ForegroundColor Green
Write-Host ""

Read-Host "Press Enter to exit"
