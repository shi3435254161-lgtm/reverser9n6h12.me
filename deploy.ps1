# Publish helper: optional content check, commit, then push to `source`.
# GitHub Actions builds and publishes. This script never requires a VPN:
# it tries a direct push, retries briefly, and only then falls back to a
# local HTTP proxy if one happens to be listening.
#
# Usage (PowerShell, in K:\Blog):
#   .\deploy.ps1                       # commit + push
#   .\deploy.ps1 -Message "post: xxx"  # custom commit message
#   .\deploy.ps1 -Strict               # abort when content check fails
#
# Keep this file ASCII-only: PowerShell 5.1 reads UTF-8 without BOM as ANSI.

param(
    [string]$Message = "",
    [switch]$Strict
)

Set-Location $PSScriptRoot
$script:Failed = $false

# Native commands write to stderr; with ErrorActionPreference=Stop PowerShell 5.1
# turns that into a terminating NativeCommandError. Always run them through this.
function Invoke-Native {
    param(
        [Parameter(Mandatory=$true)][string]$Exe,
        [Parameter(ValueFromRemainingArguments=$true)][string[]]$ArgList
    )
    $prev = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    $lines = & $Exe @ArgList 2>&1 | ForEach-Object { $_.ToString() }
    $code = $LASTEXITCODE
    $ErrorActionPreference = $prev
    if ($lines) { $lines | ForEach-Object { Write-Host "    $_" } }
    return $code
}

function Find-Node {
    $cmd = Get-Command node -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $candidates = @(
        (Join-Path $env:LOCALAPPDATA "hermes\tools\node-26.7.0-win32-x64\node.exe"),
        "K:\nodejs\node.exe",
        "C:\Program Files\nodejs\node.exe",
        "C:\Program Files (x86)\nodejs\node.exe"
    )
    foreach ($p in $candidates) { if ($p -and (Test-Path $p)) { return $p } }
    return $null
}

function Find-Connect {
    $cmd = Get-Command connect.exe -ErrorAction SilentlyContinue
    if ($cmd) { return $cmd.Source }
    $candidates = @(
        "C:\Program Files\Git\mingw64\bin\connect.exe",
        (Join-Path $env:LOCALAPPDATA "hermes\tools\git-2.53.0+3-win32-x64\mingw64\bin\connect.exe")
    )
    foreach ($p in $candidates) { if ($p -and (Test-Path $p)) { return $p } }
    return $null
}

function Test-PortOpen([int]$Port) {
    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $iar = $client.BeginConnect("127.0.0.1", $Port, $null, $null)
        if (-not $iar.AsyncWaitHandle.WaitOne(400)) { $client.Close(); return $false }
        $client.EndConnect($iar)
        $client.Close()
        return $true
    } catch { return $false }
}

function Push-Once([string]$sshCommand) {
    if ($sshCommand) { $env:GIT_SSH_COMMAND = $sshCommand }
    else { Remove-Item Env:\GIT_SSH_COMMAND -ErrorAction SilentlyContinue }
    return (Invoke-Native -Exe "git" -ArgList @("push", "origin", "source"))
}

if (-not $Message) { $Message = "post: " + (Get-Date -Format "yyyy-MM-dd HH:mm") }

# ---------- 1/3 content check (advisory by default) ----------

Write-Host "[1/3] Content check..."
$node = Find-Node
if ($node -and (Test-Path "scripts/check-content.mjs")) {
    $code = Invoke-Native -Exe $node -ArgList @("scripts/check-content.mjs")
    if ($code -ne 0) {
        if ($Strict) {
            Write-Host "Content check failed (-Strict). Nothing was committed." -ForegroundColor Red
            exit 1
        }
        Write-Host "  WARN: issues above are not blocking, but CI may fail." -ForegroundColor Yellow
    }
} else {
    Write-Host "  SKIP: node not found, content check skipped."
}

# ---------- 2/3 commit ----------

Write-Host "[2/3] Staging and committing..."
$null = Invoke-Native -Exe "git" -ArgList @("add", "-A")
$porcelain = (& git status --porcelain | Out-String).Trim()
if ($porcelain) {
    $code = Invoke-Native -Exe "git" -ArgList @("commit", "-q", "-m", $Message)
    if ($code -ne 0) { Write-Host "  commit failed." -ForegroundColor Red; exit 1 }
    Write-Host "  committed."
} else {
    Write-Host "  working tree clean, nothing to commit."
}
$localHead = (& git rev-parse --short HEAD | Out-String).Trim()
Write-Host "  HEAD: $localHead"

# ---------- 3/3 push ----------

Write-Host "[3/3] Pushing to origin/source..."
$done = $false

if ((Push-Once $null) -eq 0) { $done = $true }

if (-not $done) {
    for ($i = 1; $i -le 2 -and -not $done; $i++) {
        Write-Host "  retry $i in 3s..."
        Start-Sleep -Seconds 3
        if ((Push-Once $null) -eq 0) { $done = $true }
    }
}

if (-not $done) {
    $proxyPort = $null
    foreach ($p in @(7890, 7897, 10808, 1080)) {
        if (Test-PortOpen $p) { $proxyPort = $p; break }
    }
    if ($proxyPort) {
        $connect = Find-Connect
        if ($connect) {
            Write-Host "  direct push failed, trying local proxy port $proxyPort ..."
            $connectArg = ($connect -replace '\\', '/')
            $sshCmd = 'ssh -o ProxyCommand="' + $connectArg + ' -H 127.0.0.1:' + $proxyPort + ' %h %p" -o StrictHostKeyChecking=no -o ConnectTimeout=15'
            if ((Push-Once $sshCmd) -eq 0) { $done = $true }
        } else {
            Write-Host "  proxy port $proxyPort is open but connect.exe was not found." -ForegroundColor Yellow
        }
    } else {
        Write-Host "  no local proxy listening on 7890/7897/10808/1080." -ForegroundColor Yellow
    }
}

if (-not $done) {
    Write-Host ""
    Write-Host "Push failed. Nothing is lost: the commit ($localHead) is kept locally." -ForegroundColor Red
    Write-Host "What to do:" -ForegroundColor Red
    Write-Host "  1. Open https://github.com in a browser. If it does not load, your proxy node is down."
    Write-Host "  2. Fix the proxy (switch node / restart client), or enable the system proxy."
    Write-Host "  3. Run:  git push origin source      (or just .\deploy.ps1 again)"
    Write-Host ""
    Write-Host "The website only changes after the push succeeds and Actions turns green."
    exit 1
}

Write-Host ""
Write-Host "Pushed. GitHub Actions needs about 1-2 minutes to build and publish." -ForegroundColor Green
Write-Host "Progress: https://github.com/shi3435254161-lgtm/reverser9n6h12.me/actions"
