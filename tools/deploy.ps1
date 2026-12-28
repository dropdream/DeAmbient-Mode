# Packages DeAmbient Mode, installs it on the TV and launches it.
# Empaqueta DeAmbient Mode, lo instala en la TV y lo abre.
#
# Usage / Uso:
#   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
#   (or save the IP in tools\.tv-ip  /  o guarda la IP en tools\.tv-ip)
#
# Optional diagnostics / Diagnóstico opcional (no modifica el repositorio, solo el paquete):
#   -LogUrl http://192.168.1.10:5181   (the PC running: node tools\log-server.js)
#   -Autoprueba                        (self-test: on start the app walks the menu, the panel and the languages by itself
#                                       and reports to -LogUrl / la app se recorre sola al arrancar e informa a -LogUrl)
param(
  [string]$TvIp = '',
  [string]$LogUrl = '',                             # sets settings.diagnostico in the package only / activa settings.diagnostico solo en el paquete
  [switch]$Autoprueba,                              # sets settings.autoprueba in the package only / activa settings.autoprueba solo en el paquete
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

$conexion = & $sdb connect $TvIp 2>&1 | Out-String
$conexion | Out-Host
# sdb returns 0 even when it fails, so check its message / sdb devuelve 0 aunque falle
if ($conexion -notmatch 'connected to|already connected') { throw "Cannot reach the TV (on, developer mode, same network?) / No se pudo conectar con la TV (encendida, modo desarrollador, misma red?)" }

if (Test-Path $build) { Remove-Item -Recurse -Force $build }
Copy-Item -Recurse (Join-Path $raiz 'ambiente') $build
# Videos don't go in the package: the TV downloads them (js/videos.js) and older TVs reject big packages.
# Los videos no van en el paquete: la TV los descarga sola y las TV antiguas rechazan paquetes grandes.
$videosBuild = Join-Path $build 'videos'
if (Test-Path $videosBuild) { Remove-Item -Recurse -Force $videosBuild }
Get-ChildItem $build -Recurse -Include *.download, *.tmp.mp4, README.md | Remove-Item -Force

if ($LogUrl) {
  if ($LogUrl -notmatch '^https?://[^\s''"\$]+$') { throw "Invalid -LogUrl (expected http://<pc-ip>:5181) / -LogUrl invalida (se espera http://<ip-pc>:5181)" }
  $settings = Join-Path $build 'js\settings.js'
  $texto = [System.IO.File]::ReadAllText($settings)
  $nuevo = $texto -replace "diagnostico: ''", "diagnostico: '$LogUrl'"
  if ($nuevo -eq $texto) { throw 'settings.js has no diagnostico: '''' line / settings.js no tiene la linea diagnostico: ''''' }
  [System.IO.File]::WriteAllText($settings, $nuevo, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host "Diagnostics on: the app will report to $LogUrl / Diagnostico activado: la app informara a $LogUrl"
}

if ($Autoprueba) {
  if (-not $LogUrl) { Write-Warning 'Without -LogUrl the self-test has nowhere to report / Sin -LogUrl la autoprueba no tiene donde informar' }
  $settings = Join-Path $build 'js\settings.js'
  $texto = [System.IO.File]::ReadAllText($settings)
  $nuevo = $texto -replace 'autoprueba: false', 'autoprueba: true'
  if ($nuevo -eq $texto) { throw 'settings.js has no autoprueba: false line / settings.js no tiene la linea autoprueba: false' }
  [System.IO.File]::WriteAllText($settings, $nuevo, (New-Object System.Text.UTF8Encoding($false)))
  Write-Host 'Self-test on (package only): the app tests itself ~25 s after starting / Autoprueba activada (solo en el paquete): la app se prueba sola ~25 s despues de arrancar'
}

$salida = & $tz package -t wgt -s $SecurityProfile -- $build
$wgt = (Get-ChildItem $build -Filter *.wgt | Select-Object -First 1).FullName
if (-not $wgt) { $salida | Out-Host; throw 'Packaging failed (security profile / certificate?) / Fallo el empaquetado (perfil o certificado?)' }
$salida | Select-Object -Last 1 | Out-Host

& $tz install -n $wgt -s $target | Select-Object -Last 2 | Out-Host
& $tz run -p AmbFrame01.Ambiente -s $target | Select-Object -Last 1 | Out-Host
