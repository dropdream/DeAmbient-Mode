# Packages the "audio over Web Audio" spike into a .wgt and, only with -Instalar, installs it on the TV.
# Empaqueta el spike de audio por Web Audio en un .wgt y, solo con -Instalar, lo instala en la TV.
# It is a separate app (package AmbAudio001): it does NOT replace DeAmbient (AmbFrame01) nor the backgrounds spike (AmbFond001).
# Es otra app (paquete AmbAudio001): NO reemplaza a DeAmbient (AmbFrame01) ni a la prueba de fondos (AmbFond001).
#
# Usage / Uso:
#   powershell -ExecutionPolicy Bypass -File tools\prueba-audio\empaquetar.ps1                         (solo empaqueta)
#   powershell -ExecutionPolicy Bypass -File tools\prueba-audio\empaquetar.ps1 -Instalar -TvIp 192.168.1.50
#   (la IP tambien puede ir en tools\.tv-ip, igual que deploy.ps1)
#   -LogUrl cambia el servidor que recibe los informes (por defecto el de js\config.js, vacío = sin informe; p. ej. http://192.168.1.10:5183)
#   -Duracion cambia los segundos por escena (por defecto 300 = 5 min)
param(
  [switch]$Instalar,
  [string]$TvIp = '',
  [string]$LogUrl = '',
  [int]$Duracion = 0,
  [string]$SecurityProfile = 'ambiente',            # Tizen security profile (certificate) / perfil de seguridad
  [string]$TizenHome = 'C:\tizen-studio'
)

$ErrorActionPreference = 'Stop'
$origen = $PSScriptRoot
$tools = Split-Path -Parent $PSScriptRoot
$tz  = Join-Path $TizenHome 'tools\ide\bin\tizen.bat'
$sdb = Join-Path $TizenHome 'tools\sdb.exe'
$build = Join-Path $origen 'build'
$idApp = 'AmbAudio001.PruebaAudio'

# El recorte real de Pixabay no se versiona (licencia): se genera con ffmpeg -c copy desde el catalogo de DeAmbient.
if (-not (Test-Path (Join-Path $origen 'assets\clip-pixabay.mp4'))) {
  Write-Host 'Generating assets\clip-pixabay.mp4 (python generar-assets.py clip) / Generando el recorte de Pixabay...'
  & python (Join-Path $origen 'generar-assets.py') clip
  if ($LASTEXITCODE -ne 0) { throw 'Could not create clip-pixabay.mp4 (pip install pillow imageio-ffmpeg) / No se pudo crear clip-pixabay.mp4' }
}

if (Test-Path $build) { Remove-Item -Recurse -Force $build }
New-Item -ItemType Directory $build | Out-Null
foreach ($f in 'config.xml', 'icon.png', 'index.html') { Copy-Item (Join-Path $origen $f) $build }
foreach ($d in 'js', 'css', 'assets') { Copy-Item -Recurse (Join-Path $origen $d) $build }

Remove-Item -Force (Join-Path $build 'assets\clip-pc.webm') -ErrorAction SilentlyContinue   # solo para la PC (Chromium sin H.264)
$cfg = Join-Path $build 'js\config.js'
if ($LogUrl) {
  if ($LogUrl -notmatch '^https?://[^\s''"\$]+$') { throw 'Invalid -LogUrl (expected http://ip:port) / -LogUrl invalida (se espera http://ip:puerto)' }
  $txt = Get-Content $cfg -Raw
  $nuevo = $txt -replace "logUrl: '[^']*'", "logUrl: '$LogUrl'"
  if (-not $nuevo.Contains("logUrl: '$LogUrl'")) { throw 'Could not set logUrl in js\config.js / No se pudo poner logUrl en js\config.js' }
  [System.IO.File]::WriteAllText($cfg, $nuevo, (New-Object System.Text.UTF8Encoding($false)))
}
if ($Duracion -gt 0) {
  $txt = Get-Content $cfg -Raw
  $nuevo = $txt -replace 'duracion: \d+,', "duracion: $Duracion, duracionFija: true,"
  if (-not $nuevo.Contains("duracion: $Duracion, duracionFija: true,")) { throw 'Could not set duracion in js\config.js / No se pudo poner duracion en js\config.js' }
  [System.IO.File]::WriteAllText($cfg, $nuevo, (New-Object System.Text.UTF8Encoding($false)))
}

$salida = & $tz package -t wgt -s $SecurityProfile -- $build
$wgt = (Get-ChildItem $build -Filter *.wgt | Select-Object -First 1).FullName
if ($wgt) {
  # El nombre visible de la app ("Prueba · Audio") tiene espacios y un caracter no ASCII: el .wgt se renombra sin ellos.
  Rename-Item -LiteralPath $wgt -NewName 'PruebaAudio.wgt'
  $wgt = Join-Path $build 'PruebaAudio.wgt'
}
if (-not $wgt) { $salida | Out-Host; throw 'Packaging failed (security profile / certificate?) / Fallo el empaquetado (perfil o certificado?)' }
$salida | Select-Object -Last 1 | Out-Host
Write-Host ('Package ready / Paquete listo: {0}  ({1:N1} MB)' -f $wgt, ((Get-Item $wgt).Length / 1MB))

if (-not $Instalar) { Write-Host 'Not installed (use -Instalar) / No se instalo (usa -Instalar)'; return }

if (-not $TvIp) {
  $archivoIp = Join-Path $tools '.tv-ip'
  if (Test-Path $archivoIp) { $TvIp = (Get-Content $archivoIp -TotalCount 1).Trim() }
}
if (-not $TvIp) { throw 'Missing TV IP: use -TvIp <ip> or create tools\.tv-ip / Falta la IP de la TV: usa -TvIp <ip> o crea tools\.tv-ip' }
$target = "${TvIp}:26101"
$conexion = & $sdb connect $TvIp 2>&1 | Out-String
$conexion | Out-Host
if ($conexion -notmatch 'connected to|already connected') { throw 'Cannot reach the TV / No se pudo conectar con la TV' }
& $tz install -n $wgt -s $target | Select-Object -Last 2 | Out-Host
& $tz run -p $idApp -s $target | Select-Object -Last 1 | Out-Host
