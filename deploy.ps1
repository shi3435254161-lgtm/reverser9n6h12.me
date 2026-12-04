# Firefly 博客一键发布：构建 -> 同步产物 -> 推送 GitHub Pages
# 用法：在 K:\Blog 下执行  .\deploy.ps1
$SRC = $PSScriptRoot
$DST = Join-Path $PSScriptRoot '.deploy-repo'

$ErrorActionPreference = 'Stop'

if (-not (Test-Path (Join-Path $SRC 'package.json'))) { throw "源码目录不存在：$SRC" }

Write-Host '[1/4] 构建（pnpm build，Firefly 专用构建链）…'
Push-Location $SRC
try {
    pnpm build
    if ($LASTEXITCODE -ne 0) { throw '构建失败，已中止发布' }
} finally { Pop-Location }

$dist = Join-Path $SRC 'dist'
$idx = Join-Path $dist 'index.html'
if (-not (Test-Path $idx)) { throw '没有 dist/index.html，构建未产出，已中止' }
if ((Get-Item $idx).Length -lt 50000) { throw 'index.html 异常偏小（疑似空构建），已中止' }

Write-Host '[2/4] 同步产物到部署仓库 …'
robocopy $dist $DST /MIR /XD .git /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { throw "robocopy 同步失败，退出码 $LASTEXITCODE" }

Write-Host '[3/4] 提交 …'
git -C $DST add -A
git -C $DST diff --cached --quiet
if ($LASTEXITCODE -eq 0) {
    Write-Host '产物没有变化，跳过推送。'
    return
}
git -C $DST commit -q -m ('deploy: ' + (Get-Date -Format 'yyyy-MM-dd HH:mm'))

Write-Host '[4/4] 推送 …'
git -C $DST push origin master
if ($LASTEXITCODE -ne 0) {
    throw '推送失败。remote 走 ssh.github.com:443，正常不需要代理；若线路异常，再开 Clash 重试。'
}

Write-Host '已发布：https://reverser9n6h12.me （GitHub Pages 约 1 分钟后生效）'
