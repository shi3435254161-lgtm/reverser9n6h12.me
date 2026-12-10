# Publish helper: commit everything and push to `source`.
# GitHub Actions builds and publishes. Direct push only - no proxy tricks.
#
# Usage (PowerShell, in K:\Blog):
#   .\deploy.ps1
#   .\deploy.ps1 -Message "post: xxx"
#
# Keep this file ASCII-only: PowerShell 5.1 reads UTF-8 without BOM as ANSI.

param(
    [string]$Message = ""
)

Set-Location $PSScriptRoot

if (-not $Message) {
    $Message = "post: " + (Get-Date -Format "yyyy-MM-dd HH:mm")
}

# Optional safety net (never blocks publishing): warns about broken post headers
# that would make the CI build fail. Skipped silently when node is unavailable.
if (Get-Command node -ErrorAction SilentlyContinue) {
    if (Test-Path "scripts/check-content.mjs") {
        node scripts/check-content.mjs
    }
}

Write-Host "[1/3] Staging all changes..."
git add -A

Write-Host "[2/3] Committing..."
$dirty = git status --porcelain
if (-not $dirty) {
    Write-Host "  working tree clean, nothing to commit."
} else {
    git commit -q -m $Message
    Write-Host "  committed: $Message"
}

Write-Host "[3/3] Pushing to origin/source..."

$prev = $ErrorActionPreference
$ErrorActionPreference = "Continue"

$pushed = $false
for ($i = 1; $i -le 3; $i++) {
    & git push origin source
    if ($LASTEXITCODE -eq 0) { $pushed = $true; break }
    if ($i -lt 3) {
        Write-Host "  push failed, retry $i/2 in 3s..."
        Start-Sleep -Seconds 3
    }
}

$ErrorActionPreference = $prev

if ($pushed) {
    Write-Host ""
    Write-Host "Pushed. GitHub Actions needs about 1-2 minutes to build and publish."
    Write-Host "Progress: https://github.com/shi3435254161-lgtm/reverser9n6h12.me/actions"
    exit 0
}

Write-Host ""
Write-Host "Push failed. Your commit is kept locally, nothing is lost."
Write-Host "Check that https://github.com opens in your browser, then run again:"
Write-Host "  git push origin source"
exit 1
