# Publish helper: validate content, commit, push (GitHub Actions builds & deploys).
# Usage (in PowerShell, from K:\Blog):  .\deploy.ps1  -Message "post: title"
# Keep this file ASCII-only: PowerShell 5.1 reads UTF-8 without BOM as ANSI,
# and non-ASCII text here breaks parsing on Chinese Windows.
param(
    [string]$Message = ""
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not $Message) {
    $Message = "post: " + (Get-Date -Format "yyyy-MM-dd HH:mm")
}

Write-Host "[1/4] Checking post frontmatter..."
node scripts/check-content.mjs
if ($LASTEXITCODE -ne 0) {
    throw "Content check failed. Fix the files listed above, then run .\deploy.ps1 again. (Empty file or missing title/published will break the CI build.)"
}

Write-Host "[2/4] Staging changes..."
git add -A
$dirty = git status --porcelain
if (-not $dirty) {
    Write-Host "Nothing to commit. Working tree is clean."
    exit 0
}

Write-Host "[3/4] Committing: $Message"
git commit -q -m $Message

Write-Host "[4/4] Pushing to source branch (triggers Actions)..."
git push origin source
if ($LASTEXITCODE -ne 0) {
    Write-Host "Direct push failed. Retrying through local proxy 127.0.0.1:7890 (connect.exe tunnel)..."
    $env:GIT_SSH_COMMAND = 'ssh -o ProxyCommand="connect -H 127.0.0.1:7890 %h %p" -o StrictHostKeyChecking=no -o ConnectTimeout=15'
    git push origin source
}
if ($LASTEXITCODE -ne 0) {
    throw "Push failed: check that your proxy/VPN is running, or try again in a minute. The commit is kept locally, just run: git push origin source"
}

Write-Host ""
Write-Host "Done. GitHub Actions needs about 1-2 minutes to build and publish."
Write-Host "Progress: https://github.com/shi3435254161-lgtm/reverser9n6h12.me/actions"
