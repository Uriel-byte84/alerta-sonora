param(
  [switch]$ConClasificador,
  [switch]$Lan
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$csApiDir = Join-Path $root "csharp-api"
$publishedExe = Join-Path $csApiDir "publish\AlertaSonora.Api.exe"
$localDotnet = Join-Path $env:LOCALAPPDATA "Microsoft\dotnet"

$bindHost = if ($Lan) { "0.0.0.0" } else { "127.0.0.1" }
$apiUrl = "http://${bindHost}:5050"

# 1) API C# (.NET 8 + SQLite) en :5050
if (-not (Get-NetTCPConnection -LocalPort 5050 -ErrorAction SilentlyContinue)) {
  if (Test-Path $publishedExe) {
    Start-Job -Name "AlertaSonora-API" -ScriptBlock {
      param($dir, $exe, $url)
      Set-Location $dir
      & $exe --urls $url 2>&1
    } -ArgumentList $csApiDir, $publishedExe, $apiUrl | Out-Null
  } else {
    Start-Job -Name "AlertaSonora-API" -ScriptBlock {
      param($dir, $url, $dotnetRoot)
      if (Test-Path $dotnetRoot) {
        $env:DOTNET_ROOT = $dotnetRoot
        $env:PATH = "$dotnetRoot;$env:PATH"
      }
      Set-Location $dir
      dotnet run --no-restore --urls $url 2>&1
    } -ArgumentList $csApiDir, $apiUrl, $localDotnet | Out-Null
  }
}

# 2) Servidor Node / PWA en :3000
if (-not (Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue)) {
  Start-Job -Name "AlertaSonora-Web" -ScriptBlock {
    param($dir)
    Set-Location $dir
    node .\server.js 2>&1
  } -ArgumentList $root | Out-Null
}

# 3) Clasificador Python opcional en :8765
if ($ConClasificador) {
  $pyClassifier = Get-ChildItem $root -Recurse -Filter "classifier.py" -ErrorAction SilentlyContinue | Select-Object -First 1
  if ($pyClassifier -and -not (Get-NetTCPConnection -LocalPort 8765 -ErrorAction SilentlyContinue)) {
    Start-Job -Name "AlertaSonora-IA" -ScriptBlock {
      param($dir)
      Set-Location $dir
      python .\classifier.py 2>&1
    } -ArgumentList $pyClassifier.DirectoryName | Out-Null
  }
}

Start-Sleep -Seconds 2
Get-Job | Format-Table Id, Name, State -AutoSize

try {
  $health = Invoke-RestMethod -Uri "http://127.0.0.1:5050/health" -TimeoutSec 3
  Write-Host "API :5050 -> $($health.estado) ($($health.servicio))" -ForegroundColor Green
} catch {
  Write-Host "API :5050 aún iniciando..." -ForegroundColor Yellow
}
Write-Host "PWA :3000 -> http://localhost:3000" -ForegroundColor Cyan
if ($Lan) {
  Write-Host "LAN habilitado -> http://192.168.1.37:3000 y http://192.168.1.37:5050" -ForegroundColor Cyan
}
