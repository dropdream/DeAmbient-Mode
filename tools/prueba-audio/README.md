# Prueba · Audio (spike): radio y MP3 por Web Audio con video de fondo

App aparte (id `AmbAudio001.PruebaAudio`, nombre "Prueba · Audio", icono violeta con barras naranjas). **No reemplaza** a DeAmbient (`AmbFrame01`) ni a la prueba de fondos (`AmbFond001`).
Pregunta que responde: en la TV 43" (Tizen 5.5, Chromium 69) el `<audio>` y el `<video>` se quitan el turno; **¿se puede reproducir la música por Web Audio mientras el video de fondo sigue a 60 fps?**

Fondo: recorte real del video `navidad` del catálogo (H.264 High 1080p60, `ffmpeg -c copy`), en bucle, `<video muted>`, **siempre corriendo** y sin que la app intervenga (no hay reintentos ni pausas propias).

## Preparar y empaquetar
```powershell
pip install pillow imageio-ffmpeg
python tools\prueba-audio\generar-assets.py clip         # solo si falta assets\clip-pixabay.mp4 (empaquetar.ps1 lo hace solo)
powershell -ExecutionPolicy Bypass -File tools\prueba-audio\empaquetar.ps1                    # solo empaqueta
powershell -ExecutionPolicy Bypass -File tools\prueba-audio\empaquetar.ps1 -Instalar -TvIp 192.168.1.50
```
Opciones: `-LogUrl http://<ip-pc>:5183`, `-Duracion <segundos por escena>`. Receptor de informes en la PC: `PORT=5183 node tools\log-server.js`.

## Escenas (←/→ cambian, OK reinicia)
| # | id | Qué hace |
|---|----|----------|
| 0 | `0-control-video` | Solo el video: techo de fps de la TV. |
| 1 | `1-wa-soma-mp3` | SomaFM Groove Salad MP3 por `fetch` + trozos + `decodeAudioData`. |
| 2 | `2-wa-paradise-mp3` | Radio Paradise MP3 (CORS que responde con el origen). |
| 3 | `3-wa-swiss-mp3` | Radio Swiss Jazz MP3 (dos redirecciones a `http://`). |
| 4 | `4-wa-aac` | Radio Paradise AAC-LC 128 (ADTS): ¿acepta `decodeAudioData` los trozos? |
| 5 | `5-wa-aacp` | Radio Swiss Jazz AAC+ 96 (HE-AAC): mira `desvio_ms` y `rate`. |
| 6 | `6-wa-mp3-largo` | Grieg "Air", 6:40, CC0 (archive.org): `tizen.download` a `wgt-private` y lectura por trozos de 32 KB con `FileStream.readBytes` (si falla, `Blob.slice`). |
| 7 | `7-control-audio-tag` | La misma radio por `<audio>` normal: debe reproducir el conflicto conocido. |
| 8 | `8-wa-controles` | Automática (120 s): volumen 30 % a los 15 s, pausa 35–45 s, cambios de emisora a 60/80/100 s. |

Teclas: `1` pausa/reanuda, `4`/`5` volumen −/+, `6` siguiente emisora (cambio en caliente), `3` modo automático, `7` duración 60 s ↔ 300 s, `2` oculta el HUD, Atrás sale.
Por defecto cada escena mide 300 s (5 min; la 6 dura 410 s y la 8, 120 s). En la PC: `?auto=1&dur=20&ventana=5&escena=1&log=http://127.0.0.1:5183&clip=assets/clip-pc.webm`.

## Cómo funciona el reproductor (`js/reproductor.js`)
1. `Fuentes.red()`: `fetch` + `ReadableStream` (sin cabecera `Icy-MetaData`, así no hay metadatos intercalados). Si el `fetch` falla se sondea con `mode:'no-cors'` para distinguir **CORS bloqueado** de **sin red**. Alternativa: XHR con `x-user-defined`.
2. `Troceador`: busca tramas MP3 (capa III, MPEG-1/2/2.5, VBR) o ADTS, **confirma cada trama con el encabezado de la siguiente**, y corta en trozos de ~1,5 s **en límite de trama**. Cada trozo repite al inicio las últimas 3 tramas del anterior (el depósito de bits hace que las primeras salgan mal) y el reproductor las salta con `start(t, offset)`.
3. `decodeAudioData` por trozo (en orden, aunque terminen desordenados) → `AudioBufferSourceNode.start(t)` encadenados con un colchón de 2,5 s. Contrapresión: si hay más de 12 s por delante no se lee más red.
4. Si un trozo llega tarde y lo programado se agotó, se cuenta un **hueco** (`huecos`, `hueco_ms`).

## Cómo leer los resultados (líneas JSON, `ev`)
- `ventana` (cada 10 s): `video_fps` (cuadros decodificados por segundo del `<video>`), `video_caidos`, `video_avance` (1,00 = el reloj del video corre en tiempo real), `video_pausas`, `video_waiting`, `raf_fps`, `lag_max_ms` (hilo principal), `mem_mb` y el bloque `audio`: `adelante_s`, `huecos`, `decod_ms_por_s_audio` (ms de decodificación por segundo de audio; ≪ 1000 = sobra margen), `js_ms_por_s` (CPU de JS del reproductor), `desvio_ms` (|duración decodificada − esperada| por trozo), `kbps`, `deriva` (reloj de audio / reloj real; 1,00 bien).
- `audio` (eventos): `inicio`, `abierta` (CORS, `via`, `status`, `tipo`, redirección), `primer_byte`, `primer_trozo` (tasa, canales, desvío), `arranca`, `suena`, `hueco`, `decode_error`, `pausa`/`pausa_ok`, `reanuda_ok`/`reanuda_audible` (latencia), `volumen`, `cambio`, `error`, `fin`.
- `video` (eventos): `pause`, `waiting`, `stalled`, `error`, `emptied`, `playing`, cada uno con el estado del audio. El `waiting` justo en el salto del bucle (t≈0) se informa como `waiting_bucle` y no cuenta.
- `resumen` (fin de cada escena): medias y `veredicto` = `{ sin_cortes, video_ok, arranque_ok, cumple }`.
  - `sin_cortes`: 0 huecos, 0 errores de decodificación, sin error y deriva ≥ 0,97.
  - `video_ok`: media de fps ≥ 55 **y** 0 pausas, 0 errores, 0 waiting.
  - `arranque_ok`: del pedido al primer sonido < 3 s.
- En la escena 7 (control), `conflicto: true` indica pausas/waiting en el video o en el `<audio>`.
- `tanda_fin`: una línea por escena.

Limitaciones honestas: no hay API de CPU en la TV; `decod_ms_por_s_audio` es tiempo de reloj de pared de `decodeAudioData` (otro hilo) y `js_ms_por_s` es solo lo que gasta nuestro JS. Los **clics** en las uniones solo se juzgan de oído (ver `prueba-uniones.html` para la comprobación objetiva en la PC). Al pausar una radio con `AudioContext.suspend()`, al reanudar suena lo que había en el colchón (hasta 12 s atrás): para "pausa" real de una emisora en vivo conviene reconectar.

## Pruebas sin TV
```powershell
node tools\prueba-audio\serve.js                                        # http://127.0.0.1:5192  (PORT=... para otro)
npm i acorn --prefix <carpeta-temporal>; node tools\prueba-audio\probar-es5.js <carpeta-temporal>\node_modules\acorn
python tools\prueba-audio\generar-assets.py clippc                       # clip-pc.webm: el Chromium 69 de la PC no trae H.264
```
`prueba-uniones.html` (PC): decodifica el MP3 largo entero y por trozos y compara muestra a muestra para comprobar las uniones.
