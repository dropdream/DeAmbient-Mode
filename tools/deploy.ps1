# Packages DeAmbient Mode, installs it on the TV and launches it.
# Empaqueta DeAmbient Mode, lo instala en la TV y lo abre.
#
# Usage / Uso:
#   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
#   (or save the IP in tools\.tv-ip  /  o guarda la IP en tools\.tv-ip)
param(
  [string]$TvIp = '',
  [string]$SecurityProfile = 'ambiente',            # Tizen security profile (certificate) / perfil de seguridad
  [string]$TizenHome = 'C:\tizen-studio'
)

$ErrorActionPreference = 'Stop'
$raiz = Split-Path -Parent $PSScriptRoot

if (-not $TvIp) {
  $archivoIp = Join-Path $PSScriptRoot '.tv-ip'
  if (Test-Path $archivoIp) { $TvIp = (Get-Content $archivoIp -TotalCount 1).Trim() }
}
if (-not $TvIp) { throw 'Missing TV IP: use -TvIp <ip> or create tools\.tv-ip / Falta la IP de la TV: usa -TvIp <ip> o crea tools\.tv-ip' }

$tz  = Join-Path $TizenHome 'tools\ide\bin\tizen.bat'
$sdb = Join-Path $TizenHome 'tools\sdb.exe'
$build = Join-Path $raiz 'build'
$target = "${TvIp}:26101"

# Videos listed in settings.js that are missing (run tools\download-videos.js) / videos que faltan
$settings = Get-Content (Join-Path $raiz 'ambiente\js\settings.js') -Raw
foreach ($m in [regex]::Matches($settings, "archivo:\s*'([^']+)'")) {
  if (-not (Test-Path (Join-Path (Join-Path $raiz 'ambiente') $m.Groups[1].Value))) {
    Write-Warning ("Missing video / falta el video: " + $m.Groups[1].Value + "  (node tools\download-videos.js)")
  }
}

$conexion = & $sdb connect $TvIp 2>&1 | Out-String
$conexion | Out-Host
# sdb returns 0 even when it fails, so check its message / sdb devuelve 0 aunque falle
if ($conexion -notmatch 'connected to|already connected') { throw "Cannot reach the TV (on, developer mode, same network?) / No se pudo conectar con la TV (encendida, modo desarrollador, misma red?)" }

if (Test-Path $build) { Remove-Item -Recurse -Force $build }
Copy-Item -Recurse (Join-Path $raiz 'ambiente') $build
# Leftovers of interrupted downloads and notes don't go to the TV / no van a la TV
Get-ChildItem $build -Recurse -Include *.download, *.tmp.mp4, README.md | Remove-Item -Force

$salida = & $tz package -t wgt -s $SecurityProfile -- $build
$wgt = (Get-ChildItem $build -Filter *.wgt | Select-Object -First 1).FullName
if (-not $wgt) { $salida | Out-Host; throw 'Packaging failed (security profile / certificate?) / Fallo el empaquetado (perfil o certificado?)' }
$salida | Select-Object -Last 1 | Out-Host

& $tz install -n $wgt -s $target | Select-Object -Last 2 | Out-Host
& $tz run -p AmbFrame01.Ambiente -s $target | Select-Object -Last 1 | Out-Host
