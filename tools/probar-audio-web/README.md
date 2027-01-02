# Pruebas de la música por Web Audio (PC, Chromium 69)

Comprueban la **lógica** de `ambiente/js/audio-web.js`, `musica.js` y `fondo-quieto.js` con la app real corriendo en el Chromium 69 de la PC (el mismo motor que la TV 43" Tizen 5.5), en headless y sin sonido (`--mute-audio`). **No miden rendimiento**: fps, memoria y decodificación valen solo en la TV.

## Preparar
```powershell
# Audio de prueba (ffmpeg de imageio-ffmpeg: pip install imageio-ffmpeg). Carpeta cualquiera, p. ej. $env:TEMP\audio-web
$ff = python -c "import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())"
$a = "$env:TEMP\audio-web"; mkdir $a
$s = "aevalsrc=0.3*sin(2*PI*(220+60*sin(2*PI*0.2*t))*t)+0.2*sin(2*PI*330*t)|0.3*sin(2*PI*(262+40*sin(2*PI*0.15*t))*t):s=44100:d=60"
& $ff -y -f lavfi -i $s -c:a libmp3lame -b:a 128k -write_id3v2 0 -write_xing 0 $a\radio.mp3          # la "radio": solo tramas, como un flujo en vivo
& $ff -y -f lavfi -i $s -c:a aac -b:a 128k -f adts $a\radio.aac
& $ff -y -f lavfi -i "aevalsrc=0.3*sin(2*PI*440*t)|0.3*sin(2*PI*554*t):s=44100:d=8" -c:a libmp3lame -b:a 128k $a\pista1.mp3   # "de la USB": con ID3 y Xing
& $ff -y -f lavfi -i "aevalsrc=0.3*sin(2*PI*330*t)|0.3*sin(2*PI*392*t):s=44100:d=8" -c:a libmp3lame -b:a 128k $a\pista2.mp3
# El video de fondo en la PC: tools\prueba-audio\assets\clip-pc.webm (python tools\prueba-audio\generar-assets.py clippc)
```

## Correr
```powershell
$env:AUDIO_DIR = "$env:TEMP\audio-web"
node tools\probar-audio-web\probar.js                 # todos (~7 min)
node tools\probar-audio-web\probar.js usb uniones     # solo algunos
```
Variables: `CHROMIUM` (ruta del chrome.exe 69), `TEMP_DIR` (carpeta del perfil temporal del navegador; nunca el del autor), `PUERTO` (5290; las radios simuladas usan +1).
`servidor.js` sirve la app y unas "radios" locales en otro origen (el CORS cuenta de verdad); `cdp.js` maneja el navegador por el protocolo DevTools sin dependencias (Node 22+).

## Qué cubre
| Escenario | Comprueba |
|---|---|
| `web-radio` | Radio MP3 por Web Audio: sin `<audio>`, video de fondo avanzando, 0 huecos, `Musica.estado()` |
| `web-controles` | Pausa (corta y reconecta), cambio de emisora (una sola conexión), volumen |
| `web-corte-de-red` | La emisora corta: reconecta a los 0,5 s y empalma con el colchón |
| `respaldo-sin-cors` | CORS bloqueado → `<audio>` + fotograma fijo (no negro), video suelto, vuelve al parar, emisora recordada |
| `respaldo-pausa-y-ambientes` | En respaldo: pausar/reanudar, cambiar de ambiente (video / sin video) |
| `respaldo-aurora` | Sin fotograma que capturar → aurora (sin guardarla); vuelve el video al parar |
| `arranque-con-respaldo` | Abrir la app con una emisora "normal" y un video de fondo |
| `error-repetido` | Emisora caída: reintentos y paso al `<audio>` solo por esta vez |
| `aac`, `formato-desconocido` | AAC (este Chromium no lo decodifica) y basura → respaldo |
| `usb` | MP3 por trozos, pausa que conserva la posición, siguiente pista, `.ogg` → `<audio>` |
| `decodificador-colgado`, `-lento`, `-tope-cola`, `-muerto` | `decodeAudioData` falso que no responde o tarda 10 s: se salta el trozo, la memoria queda acotada, la radio sigue; muda del todo, se reconecta; campos de diagnóstico |
| `uniones` | ID3 + Xing + MP3 troceado: sin clics en las uniones |
| `sin-web-audio` | `settings.audioWeb = false` |

Cada escenario también exige **cero errores de script** en la consola.
