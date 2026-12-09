# Publish helper: optional content check, commit, then push to `source`.
# GitHub Actions builds and publishes. No VPN is required by this script;
# it simply tries direct push first and only falls back to a local proxy if one exists.
#
# Usage (PowerShell, in K:\Blog):
#   .\deploy.ps1                       # commit + push
#   .\deploy.ps1 -Message "post: xxx"  # custom commit message
#   .\deploy.ps1 -Strict               # abort when content check fails
#
# Keep this file ASCII-only: PowerShell 5.1 reads UTF-8 without BOM as ANSI,
# and non-ASCII text here breaks parsing on Chinese Windows.

param(
    [string]$Message = "",
    [switch]$Strict
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not $Message) {
    $Message = "post: " + (Get-Date -Format "yyyy-MM-dd HH:mm")
}

# ---------- helpers ----------

function Find-Node {
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $candidates = @(
        (Join-Path $env:LOCALAPPDATA "hermes\tools\node-26.7.0-win32-x64\node.exe"),
        "K:\nodejs\node.exe",
        "C:\Program Files\nodejs\node.exe",
        "C:\Program Files (x86)\nodejs\node.exe"
    )
    foreach ($p in $candidates) {
        if ($p -and (Test-Path $p)) { return $p }
    }
    return $null
}

function Find-Connect {
    $cmd = Get-Command connect.exe -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $candidates = @(
        "C:\Program Files\Git\mingw64\bin\connect.exe",
        (Join-Path $env:LOCALAPPDATA "hermes\tools\git-2.53.0+3-win32-x64\mingw64\bin\connect.exe")
    )
    foreach ($p in $candidates) {
        if ($p -and (Test-Path $p)) { return $p }
    }
    return $null
}

function Test-HttpProxy([int]$Port) {
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $iar = $client.BeginConnect("127.0.0.1", $Port, $null, $null)
        if (-not $iar.AsyncWaitHandle.WaitOne(400)) { $client.Close(); return $false }
        $client.EndConnect($iar)
        $client.Close()
        return $true
    } catch {
        return $false
    }
}

function Invoke-Push([string]$sshCommand) {
    if ($sshCommand) { $env:GIT_SSH_COMMAND = $sshCommand }
    else { Remove-Item Env:\GIT_SSH_COMMAND -ErrorAction SilentlyContinue }

    $output = & git push origin source 2>&1
    $code = $LASTEXITCODE
    $output | ForEach-Object { Write-Host "    $_" }
    return $code
}

# ---------- 1/3 content check (advisory) ----------

Write-Host "[1/3] Content check..."
$node = Find-Node
if ($node -and (Test-Path "scripts/check-content.mjs")) {
    & $node "scripts/check-content.mjs"
    if ($LASTEXITCODE -ne 0) {
        if ($Strict) { throw "Content check failed. Fix the files listed above, then re-run." }
        Write-Host "  WARN: problems above are not blocking, but the CI build may fail." -ForegroundColor Yellow
    }
} else {
    Write-Host "  SKIP: node not found (check skipped)."
}

# ---------- 2/3 commit ----------

Write-Host "[2/3] Staging and committing..."
git add -A
$dirty = git status --porcelain
if ($dirty) {
    git commit -q -m $Message
    Write-Host "  committed: $Message"
} else {
    Write-Host "  working tree clean, nothing to commit"
}

$localHead = (git rev-parse --short HEAD)
Write-Host "  HEAD: $localHead"

# ---------- 3/3 push ----------

Write-Host "[3/3] Pushing to origin/source..."

# attempt 1: direct
$code = Invoke-Push $null
if ($code -eq 0) {
    Write-Host "  pushed directly." -ForegroundColor Green
    $done = $true
} else {
    $done = $false
    # attempt 2: direct retry a couple of times (transient drops)
    for ($i = 1; $i -le 2 -and -not $done; $i++) {
        Write-Host "  retry $i in 3s..."
        Start-Sleep -Seconds 3
        if ((Invoke-Push $null) -eq 0) { $done = $true }
    }
}

# attempt 3: tunnel through a local HTTP proxy, only if one is actually listening
if (-not $done) {
    $ports = @(7890, 7897, 10808, 1080)
    $proxyPort = $null
    foreach ($p in $ports) { if (Test-HttpProxy $p) { $proxyPort = $p; break } }

    if ($proxyPort) {
        $connect = Find-Connect
        if ($connect) {
            Write-Host "  direct push failed; trying local proxy on port $proxyPort ..."
            $sshCmd = 'ssh -o ProxyCommand="' + $connect + ' -H 127.0.0.1:' + $proxyPort + ' %h %p" -o StrictHostKeyChecking=no -o ConnectTimeout=15'
            if ((Invoke-Push $sshCmd) -eq 0) {
                Write-Host "  pushed through proxy $proxyPort." -ForegroundColor Green
                $done = $true
            }
        } else {
            Write-Host "  proxy $proxyPort is listening but connect.exe was not found." -ForegroundColor Yellow
        }
    } else {
        Write-Host "  no local proxy detected on 7890/7897/10808/1080." -ForegroundColor Yellow
    }
}

if (-not $done) {
    Write-Host ""
    Write-Host "Push failed. The commit is kept locally ($localHead), nothing is lost." -ForegroundColor Red
    Write-Host "Diagnosis:" -ForegroundColor Red
    Write-Host "  - If baidu.com works but github.com does not, your proxy node is down."
    Write-Host "    Switch node / restart the proxy client, then run:  git push origin source"
    Write-Host "  - The site only updates after the push succeeds AND GitHub Actions goes green."
    exit 1
}

Write-Host ""
Write-Host "Done. GitHub Actions needs about 1-2 minutes to build and publish."
Write-Host "Progress: https://github.com/shi3435254161-lgtm/reverser9n6h12.me/actions"
