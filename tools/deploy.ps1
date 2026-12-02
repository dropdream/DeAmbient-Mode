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

& $sdb connect $TvIp | Out-Host

if (Test-Path $build) { Remove-Item -Recurse -Force $build }
Copy-Item -Recurse (Join-Path $raiz 'ambiente') $build

& $tz package -t wgt -s $SecurityProfile -- $build | Select-Object -Last 1 | Out-Host
$wgt = (Get-ChildItem $build -Filter *.wgt | Select-Object -First 1).FullName

& $tz install -n $wgt -s $target | Select-Object -Last 2 | Out-Host
& $tz run -p AmbFrame01.Ambiente -s $target | Select-Object -Last 1 | Out-Host
