$ErrorActionPreference = "SilentlyContinue"

Get-Job | Stop-Job -PassThru | Remove-Job -Force

foreach ($port in @(5050, 3000, 8765)) {
  $conns = Get-NetTCPConnection -LocalPort $port
  if ($conns) {
    $conns.OwningProcess | Select-Object -Unique | ForEach-Object {
      Stop-Process -Id $_ -Force
    }
  }
}

Write-Host "Servicios de Alerta Sonora detenidos (:5050, :3000, :8765)." -ForegroundColor Green
