# 一键发布：提交源码并推送 source 分支
# GitHub Actions 自动构建（字体子集 / 图片优化 / Pagefind / preload）并发布到 GitHub Pages
# 用法：在 K:\Blog 下执行  .\deploy.ps1  [-Message "post: 标题"]
param(
    [string]$Message = ""
)

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

if (-not $Message) {
    $Message = 'post: ' + (Get-Date -Format 'yyyy-MM-dd HH:mm')
}

Write-Host '[1/3] 检查改动…'
git add -A
$dirty = (git status --porcelain)
if (-not $dirty) {
    Write-Host '没有改动，跳过。'
    return
}

Write-Host '[2/3] 提交…'
git commit -q -m $Message

Write-Host '[3/3] 推送 source（触发 Actions 构建发布）…'
git push origin source
if ($LASTEXITCODE -ne 0) { throw '推送失败：检查网络或 SSH key' }

Write-Host ''
Write-Host '已推送。GitHub Actions 约 1-2 分钟后完成构建并更新线上。'
Write-Host '进度：https://github.com/shi3435254161-lgtm/reverser9n6h12.me/actions'
