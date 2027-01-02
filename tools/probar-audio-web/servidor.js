// Servidor de las pruebas de la música por Web Audio (ver probar.js). Dos puertos:
//   PUERTO     la app (ambiente/) tal cual; /videos/<id>.mp4 devuelve el recorte WebM (CLIP) porque el Chromium 69 de la PC no trae H.264;
//              /musica/<archivo> sirve los MP3 de AUDIO_DIR (los "de la USB").
//   PUERTO + 1 las "radios" (otro origen, así el CORS cuenta de verdad), siempre en tiempo real a 128 kbps tras una ráfaga inicial:
//              /mp3 (CORS ok) · /mp3-colchon (ráfaga de 10 s, como las emisoras reales) · /mp3-sin-cors · /aac (ADTS) · /basura · /cortada (se corta a los 7 s la primera vez) · /404
// Control (en PUERTO): /_estado (conexiones de las radios) · /_ctl?colgar=<id> (ese video no responde) · /_ctl?reset
const http = require('http');
const fs = require('fs');
const path = require('path');

const PUERTO = Number(process.env.PUERTO) || 5290;
const RAIZ = path.join(__dirname, '..', '..', 'ambiente');
const AUDIO = process.env.AUDIO_DIR;
const CLIP = process.env.CLIP || path.join(__dirname, '..', 'prueba-audio', 'assets', 'clip-pc.webm');
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp3': 'audio/mpeg', '.webm': 'video/webm' };

const conexiones = [];
let colgados = {};
let cortadaYaCortada = false;

function archivo(req, res, file, tipo) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('no encontrado'); }
    const ctype = tipo || tipos[path.extname(file).toLowerCase()] || 'application/octet-stream';
    const r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (r && (r[1] || r[2])) {
      let a, b;
      if (!r[1]) { a = Math.max(0, st.size - Number(r[2])); b = st.size - 1; } else { a = Number(r[1]); b = r[2] ? Math.min(Number(r[2]), st.size - 1) : st.size - 1; }
      if (a >= st.size || a > b) { res.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); return res.end(); }
      res.writeHead(206, { 'Content-Type': ctype, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${a}-${b}/${st.size}`, 'Content-Length': b - a + 1 });
      return fs.createReadStream(file, { start: a, end: b }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': ctype, 'Accept-Ranges': 'bytes', 'Content-Length': st.size });
    fs.createReadStream(file).pipe(res);
  });
}

// La app
http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  const q = new URL(req.url, 'http://x').searchParams;
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (rel === '/_estado') { res.setHeader('Content-Type', 'application/json'); return res.end(JSON.stringify(conexiones)); }
  if (rel === '/_ctl') {
    if (q.has('reset')) { conexiones.length = 0; colgados = {}; cortadaYaCortada = false; }
    if (q.get('colgar')) colgados[q.get('colgar')] = true;
    return res.end('ok');
  }
  const m = /^\/videos\/([a-z0-9-]+)\.mp4$/.exec(rel);
  if (m) {
    if (colgados[m[1]]) return;                       // nunca responde: el video no llega a arrancar
    return archivo(req, res, CLIP, 'video/webm');
  }
  if (rel.indexOf('/musica/') === 0 && AUDIO) return archivo(req, res, path.join(AUDIO, path.basename(rel)));
  rel = rel.replace(/^\/+/, '') || 'index.html';
  const file = path.join(RAIZ, rel);
  if (file !== RAIZ && !file.startsWith(RAIZ + path.sep)) { res.writeHead(403); return res.end(); }
  archivo(req, res, file);
}).listen(PUERTO, '127.0.0.1', () => console.log('app en http://127.0.0.1:' + PUERTO));

// Las radios
function emitir(req, res, nombre, tipo, opciones) {
  const datos = fs.readFileSync(path.join(AUDIO, nombre));
  const c = { ruta: req.url, t: Date.now(), cerrada: null, bytes: 0 };
  conexiones.push(c);
  res.writeHead(200, Object.assign({ 'Content-Type': tipo, 'Cache-Control': 'no-cache', 'icy-name': 'prueba' }, opciones.cors === false ? {} : { 'Access-Control-Allow-Origin': '*' }));
  let pos = 0, t = 0;
  const BYTES_POR_TICK = 1600;                         // 16000 B/s = 128 kbps, en ticks de 100 ms
  const enviar = (n) => {
    const out = Buffer.alloc(n);
    for (let i = 0; i < n; i++) { out[i] = datos[pos]; pos = (pos + 1) % datos.length; }
    c.bytes += n;
    res.write(out);
  };
  enviar(opciones.rafaga || 48000);                    // ráfaga inicial (3 s), como los servidores Icecast
  const id = setInterval(() => {
    t += 100;
    enviar(BYTES_POR_TICK);
    if (opciones.cortarA && t >= opciones.cortarA) { clearInterval(id); c.cerrada = 'cortada'; req.socket.destroy(); }
  }, 100);
  res.on('close', () => { clearInterval(id); if (!c.cerrada) c.cerrada = 'cliente'; });
}

http.createServer((req, res) => {
  const ruta = req.url.split('?')[0];
  if (!AUDIO) { res.writeHead(500); return res.end('falta AUDIO_DIR'); }
  if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': '*' }); return res.end(); }
  if (ruta === '/mp3') return emitir(req, res, 'radio.mp3', 'audio/mpeg', {});
  if (ruta === '/mp3-colchon') return emitir(req, res, 'radio.mp3', 'audio/mpeg', { rafaga: 160000 });
  if (ruta === '/mp3-sin-cors') return emitir(req, res, 'radio.mp3', 'audio/mpeg', { cors: false });
  if (ruta === '/aac') return emitir(req, res, 'radio.aac', 'audio/aac', {});
  if (ruta === '/cortada') {
    const corta = !cortadaYaCortada; cortadaYaCortada = true;
    return emitir(req, res, 'radio.mp3', 'audio/mpeg', corta ? { cortarA: 7000 } : {});
  }
  if (ruta === '/basura') {
    const c = { ruta: req.url, t: Date.now(), cerrada: null, bytes: 0 }; conexiones.push(c);
    res.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Access-Control-Allow-Origin': '*' });
    const id = setInterval(() => { const b = Buffer.alloc(8000); for (let i = 0; i < b.length; i++) b[i] = (i * 31 + 7) & 0x7E; c.bytes += b.length; res.write(b); }, 100);
    res.on('close', () => { clearInterval(id); c.cerrada = 'cliente'; });
    return;
  }
  conexiones.push({ ruta: req.url, metodo: req.method, origen: req.headers.origin || req.headers.referer || null, t: Date.now(), cerrada: 'status', bytes: 0 });
  res.writeHead(404, { 'Access-Control-Allow-Origin': '*' });
  res.end('no');
}).listen(PUERTO + 1, '127.0.0.1', () => console.log('radios en http://127.0.0.1:' + (PUERTO + 1)));
