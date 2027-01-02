// Pruebas de "Descargar contenido" (js/descargas.js y su menú) en un navegador de la PC, sin TV.
// Levanta la app (tools/serve.js) y un servidor de archivos de prueba (fixtures/) y dirige el navegador por CDP.
// Corre dos veces: como PC (descarga por XHR a Blob) y como TV simulada (tizen-mock.js: tizen.download,
// filesystem y systeminfo con la forma de Tizen 4.0+). Con Chromium 69 comprueba, además, que nada usa
// sintaxis o APIs posteriores. NO sustituye la prueba en la TV real.
//
//   CHROME="C:\Users\enria\chromium-69\chrome-win32\chrome.exe" node tools/probar-descargas/probar-descargas.js
//   (siempre en --headless: no abre ninguna ventana)  ·  Necesita Node 22+ (WebSocket integrado).
'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');

const RAIZ = path.join(__dirname, '..', '..');
const FIX = path.join(__dirname, 'fixtures');
const PUERTO_APP = 5196, PUERTO_FIX = 5197, PUERTO_CDP = 9337;
const CHROME = process.env.CHROME || 'C:\\Users\\enria\\chromium-69\\chrome-win32\\chrome.exe';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const GEN = fs.mkdtempSync(path.join(os.tmpdir(), 'deambient-gen-'));   // fotos grandes que se dibujan en la prueba

// ---------- servidor de archivos de prueba ----------
const TIPOS = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.gif': 'image/gif', '.mp4': 'video/mp4',
  '.json': 'application/json', '.html': 'text/html', '.js': 'text/javascript' };
const RUTAS = {
  '/disfrazado.jpg': { file: 'video.mp4', tipo: 'image/jpeg' },        // un video con nombre de foto
  '/foto-sin-extension': { file: 'foto.jpg', tipo: 'application/octet-stream' },
  '/uc': { file: 'foto.png', tipo: 'text/plain' },                       // como Google Drive: sin extensión ni tipo
  '/falso.mp4': { file: 'pagina.html', tipo: 'video/mp4' },              // una página con nombre de video
  '/lento.png': { file: 'foto.png', tipo: 'image/png', lento: true }
};
let HTML_ACTIVO = false;   // /__html/1: las direcciones con «s=r» contestan una página HTML con código 200 (como Drive o un cortafuegos); /__html/0 lo quita
let SIN_RED = false;   // /__sinred/1 corta la red de los fixtures (la conexión se destruye); /__sinred/0 la devuelve
function servidorFixtures() {
  const atender = (req, res) => {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Range', 'Access-Control-Expose-Headers': 'Content-Length, Content-Range' };
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/__sinred/1' || u === '/__sinred/0') { SIN_RED = u.endsWith('1'); res.writeHead(200, cors); return res.end('ok'); }
    if (u === '/__html/1' || u === '/__html/0') { HTML_ACTIVO = u.endsWith('1'); res.writeHead(200, cors); return res.end('ok'); }
    if (SIN_RED) { req.socket.destroy(); return; }
    if (HTML_ACTIVO && /s=r(&|$)/.test(req.url)) { res.writeHead(200, Object.assign({ 'Content-Type': 'image/jpeg' }, cors)); return res.end('<!doctype html><title>Aviso</title><p>Demasiadas descargas</p>'); }
    const r = RUTAS[u] || { file: u.replace(/^\//, '') };
    const esArchivo = (x) => { try { return fs.statSync(x).isFile(); } catch (e) { return false; } };   // M10: «/» es una carpeta (EISDIR)
    let f = path.join(FIX, path.basename(r.file));
    if (!esArchivo(f)) f = path.join(GEN, path.basename(r.file));
    if (!esArchivo(f) || r.file.indexOf('..') >= 0) { res.writeHead(404, cors); return res.end('no'); }
    const datos = fs.readFileSync(f);
    const tipo = r.tipo || TIPOS[path.extname(f)] || 'application/octet-stream';
    if (r.lento) {
      res.writeHead(200, Object.assign({ 'Content-Type': tipo, 'Content-Length': datos.length }, cors));
      let i = 0;
      const paso = () => { if (i >= datos.length) return res.end(); res.write(datos.subarray(i, i + 100)); i += 100; setTimeout(paso, 120); };
      return paso();
    }
    const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    if (m) {
      const a = Number(m[1]), b = m[2] ? Math.min(Number(m[2]), datos.length - 1) : datos.length - 1;
      res.writeHead(206, Object.assign({ 'Content-Type': tipo, 'Content-Range': `bytes ${a}-${b}/${datos.length}`, 'Content-Length': b - a + 1 }, cors));
      return res.end(datos.subarray(a, b + 1));
    }
    res.writeHead(200, Object.assign({ 'Content-Type': tipo, 'Content-Length': datos.length }, cors));
    res.end(datos);
  };
  return http.createServer((req, res) => { if (/s=slow/.test(req.url)) setTimeout(() => atender(req, res), 250); else atender(req, res); });
}

async function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0;
  const pend = new Map();
  ws.onmessage = (m) => { const msg = JSON.parse(m.data); if (msg.id && pend.has(msg.id)) { pend.get(msg.id)(msg); pend.delete(msg.id); } };
  const send = (method, params = {}) => new Promise((ok, fail) => {
    const n = ++id;
    pend.set(n, (msg) => (msg.error ? fail(new Error(method + ': ' + msg.error.message)) : ok(msg.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  return { send, close: () => ws.close() };
}

let fallos = 0, aciertos = 0;
function ok(cond, nombre, detalle) {
  if (cond) { aciertos++; console.log('   ✓ ' + nombre); } else { fallos++; console.log('   ✗ ' + nombre + (detalle !== undefined ? '  →  ' + JSON.stringify(detalle) : '')); }
}

async function main() {
  if (!fs.existsSync(CHROME)) throw new Error('Falta el navegador: CHROME=ruta\\chrome.exe');
  const app = spawn(process.execPath, [path.join(RAIZ, 'tools', 'serve.js')], { env: Object.assign({}, process.env, { PORT: String(PUERTO_APP) }), stdio: 'ignore' });
  const fix = servidorFixtures().listen(PUERTO_FIX, '127.0.0.1');
  const perfil = fs.mkdtempSync(path.join(os.tmpdir(), 'deambient-dl-'));
  const nav = spawn(CHROME, ['--headless', '--disable-gpu', `--remote-debugging-port=${PUERTO_CDP}`, `--user-data-dir=${perfil}`, '--window-size=1920,1080',
    '--mute-audio', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  try {
    let objetivo;
    for (let i = 0; i < 60 && !objetivo; i++) {
      await wait(250);
      try { objetivo = (await (await fetch(`http://127.0.0.1:${PUERTO_CDP}/json`)).json()).find((t) => t.type === 'page'); } catch (e) { /* arrancando */ }
    }
    if (!objetivo) throw new Error('No se pudo conectar con el navegador');
    const c = await cdp(objetivo.webSocketDebuggerUrl);
    await c.send('Page.enable'); await c.send('Runtime.enable');
    await c.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    const run = async (expr) => {
      const r = await c.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails));
      return r.result.value;
    };
    const ua = await run('navigator.userAgent');
    console.log('Navegador: ' + ua.replace(/.*(Chrome|HeadlessChrome)\//, '$1/').slice(0, 40));
    const BASE = `http://127.0.0.1:${PUERTO_FIX}/`;
    // Fotos grandes de prueba, dibujadas aquí mismo (no se versionan): se sirven desde una carpeta temporal.
    const generar = async (nombre, w, h, tipo, calidad, alfa) => {
      const b64 = await run(`(function () {
        var c = document.createElement('canvas'); c.width = ${w}; c.height = ${h};
        var x = c.getContext('2d', { alpha: ${alfa ? 'true' : 'false'} });
        var g = x.createLinearGradient(0, 0, ${w}, ${h}); g.addColorStop(0, '#c33'); g.addColorStop(.5, '#3c9'); g.addColorStop(1, '#33c');
        x.fillStyle = g; x.fillRect(0, 0, ${w}, ${h});
        for (var i = 0; i < 4000; i++) { x.fillStyle = 'rgba(' + (i * 37 % 256) + ',' + (i * 91 % 256) + ',' + (i * 53 % 256) + ',.8)'; x.fillRect((i * 7919) % ${w}, (i * 104729) % ${h}, 40 + i % 160, 40 + i % 120); }
        ${alfa ? `x.clearRect(0, 0, ${Math.floor(w / 3)}, ${h});` : ''}
        var u = c.toDataURL('${tipo}', ${calidad}); c.width = 0; c.height = 0; return u.slice(u.indexOf(',') + 1);
      })()`);
      fs.writeFileSync(path.join(GEN, nombre), Buffer.from(b64, 'base64'));
      return fs.statSync(path.join(GEN, nombre)).size;
    };
    // Colecciones de 8 fotos (cada una con direcciones distintas) para la caché rotativa, y un índice de 150 entradas.
    ['a', 'b', 'c', 'd'].forEach((k) => fs.writeFileSync(path.join(GEN, `rot-${k}.json`), JSON.stringify({ format: 'deambient-collection', version: 1, title: 'Rotativa ' + k.toUpperCase(),
      items: Array.from({ length: 8 }, (_, i) => ({ url: `foto.jpg?s=${k}&n=${i + 1}`, type: 'photo', title: `${k.toUpperCase()} ${i + 1}` })) })));
    const fotosDe = (k, n) => Array.from({ length: n }, (_, i) => ({ url: `foto.jpg?s=${k}&n=${i + 1}`, type: 'photo', title: `${k.toUpperCase()} ${i + 1}` }));
    const coleccionDe = (titulo, items) => JSON.stringify({ format: 'deambient-collection', version: 1, title: titulo, items });
    // N1: una colección que comparte 8 obras con la «A» y 3 con unas sueltas; N8: videos HEVC sin `type`; N4: un índice de la colección de 36
    fs.writeFileSync(path.join(GEN, 'mezcla.json'), coleccionDe('Mezcla', fotosDe('a', 8).concat(fotosDe('q', 6))));
    fs.writeFileSync(path.join(GEN, 'hevc.json'), coleccionDe('HEVC sin type', [1, 2, 3, 4].map((i) => ({ url: `foto.jpg?s=h&n=${i}`, title: 'H ' + i }))
      .concat([1, 2].map((i) => ({ url: `video-hevc.mp4?s=h&n=${i}`, title: 'HEVC ' + i })))));
    fs.writeFileSync(path.join(GEN, 'indice-n4.json'), JSON.stringify({ format: 'deambient-index', version: 1, title: 'Índice N4', collections: [{ url: 'winter-36.json', title: 'Winter 36', count: 36 }] }));
    fs.writeFileSync(path.join(GEN, 'rot-r.json'), coleccionDe('Rotativa R', fotosDe('r', 36)));
    fs.writeFileSync(path.join(GEN, 'inv.json'), coleccionDe('Invierno', [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ url: `foto.jpg?s=c&n=${n}`, type: 'photo', title: 'C ' + n, author: 'Autora ' + n }))));
    // 1.12.1: dos obras con el mismo título y autor, una sola y una sin autor
    fs.writeFileSync(path.join(GEN, 'monet.json'), coleccionDe('Monet', [['Water Lilies', 'Claude Monet'], ['Water Lilies', 'Claude Monet'], ['Otra', 'Claude Monet'], ['Sin firma']]
      .map((x, i) => ({ url: `foto.jpg?s=mo&n=${i + 1}`, type: 'photo', title: x[0], author: x[1] }))));
    fs.writeFileSync(path.join(GEN, 'vacio.jpg'), '');
    fs.writeFileSync(path.join(GEN, 'rot-vacia.json'), coleccionDe('Con archivos vacíos', fotosDe('v', 4).concat([1, 2].map((i) => ({ url: `vacio.jpg?s=v&n=${i}`, type: 'photo', title: 'Vacía ' + i })))));
    fs.writeFileSync(path.join(GEN, 'repite-a.json'), coleccionDe('Repite la A', fotosDe('a', 8)));
    fs.writeFileSync(path.join(GEN, 'rot-lenta12.json'), coleccionDe('Lenta 12', fotosDe('slow', 12)));
    fs.writeFileSync(path.join(GEN, 'rot-lenta.json'), coleccionDe('Lenta', fotosDe('slow', 8)));
    fs.writeFileSync(path.join(GEN, 'winter-36.json'), coleccionDe('Winter 36', fotosDe('w', 36)));
    ['e', 'f', 'g'].forEach((k) => fs.writeFileSync(path.join(GEN, `rot-${k}.json`), coleccionDe('Rotativa ' + k.toUpperCase(), fotosDe(k, 30))));
    // I1: `type` es opcional: 4 fotos y 2 videos, ninguno con `type`
    fs.writeFileSync(path.join(GEN, 'mixta.json'), coleccionDe('Sin type', [1, 2, 3, 4].map((i) => ({ url: `foto.jpg?s=m&n=${i}`, title: 'M ' + i }))
      .concat([1, 2].map((i) => ({ url: `video.mp4?s=m&n=${i}`, title: 'Video ' + i })))));
    // C1: una colección que comparte dos obras con la «A»
    fs.writeFileSync(path.join(GEN, 'comparte.json'), coleccionDe('Comparte', [{ url: 'foto.jpg?s=a&n=1' }, { url: 'foto.jpg?s=a&n=2' }, { url: 'foto.jpg?s=z&n=9' }]));
    fs.writeFileSync(path.join(GEN, 'indice-largo.json'), JSON.stringify({ format: 'deambient-index', version: 1, title: 'Largo',
      collections: [{ url: 'https://ejemplo.org/' + 'x'.repeat(600), title: 'Dirección de 600 caracteres' }, { url: 'c.json', title: 'Normal' }] }));
    fs.writeFileSync(path.join(GEN, 'indice-150.json'), JSON.stringify({ format: 'deambient-index', version: 1, title: 'Muchas',
      collections: Array.from({ length: 150 }, (_, i) => ({ url: `c${i}.json`, title: 'Colección ' + i })) }));
    const tamGrande = await generar('grande.jpg', 4800, 3200, 'image/jpeg', 0.95, false);
    const tamVertical = await generar('vertical.jpg', 2000, 3000, 'image/jpeg', 0.95, false);
    const tamAlfa = await generar('grande-alfa.png', 3000, 2000, 'image/png', 1, true);
    await generar('grande-rgb.png', 2400, 1600, 'image/png', 1, false);
    const tipoPng = fs.readFileSync(path.join(GEN, 'grande-rgb.png'))[25];   // 2 = RGB; 6 = RGBA (el canvas opaco puede dar RGBA)
    console.log(`   (fotos de prueba: grande.jpg ${(tamGrande / 1048576).toFixed(1)} MB, vertical.jpg ${(tamVertical / 1048576).toFixed(1)} MB, grande-alfa.png ${(tamAlfa / 1048576).toFixed(1)} MB; grande-rgb.png de tipo de color ${tipoPng})`);
    const esperarFin = async (ms = 20000) => {
      for (let t = 0; t < ms; t += 100) { if (!(await run('!!Descargas.trabajo()'))) return true; await wait(100); }
      return false;
    };
    const descargar = async (url) => { await run(`Descargas.iniciar(${JSON.stringify(url)})`); await esperarFin(); return run('JSON.parse(JSON.stringify(Descargas.resultado()))'); };
    const tecla = async (k) => { await run(`document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: ${k}, bubbles: true }))`); await wait(60); };

    // «Borrar todo» conserva las favoritas: para dejar las pruebas como empezaron, primero se quitan
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__vaciar = function () {
      Descargas.favoritas().forEach(function (u) { Descargas.alternarFavorita(u); }); Descargas.borrarTodo(); };` });
    let idMock = null;
    for (const modo of ['pc', 'tv']) {
      console.log(`\n=== Modo ${modo === 'pc' ? 'PC (XHR a Blob)' : 'TV simulada (tizen.download + filesystem)'} ===`);
      if (modo === 'tv') idMock = (await c.send('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(path.join(__dirname, 'tizen-mock.js'), 'utf8') })).identifier;
      await c.send('Page.navigate', { url: `http://127.0.0.1:${PUERTO_APP}/` });
      await wait(1200);
      await run(`localStorage.clear()`);
      await c.send('Page.reload', { ignoreCache: true });
      await wait(1500);
      // El navegador de la PC no trae H.264: se finge para probar el camino de "sí se reproduce".
      const h264 = await run(`!!document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"')`);
      console.log('   (este navegador ' + (h264 ? 'sí' : 'no') + ' reproduce H.264; se simula para la prueba)');
      await run(`(function(){ var o = HTMLVideoElement.prototype.canPlayType; window.__sinH264 = false; HTMLVideoElement.prototype.canPlayType = function (t) { return window.__sinH264 ? '' : 'probably'; }; })()`);

      // ---- Direcciones ----
      const nu = (t, b) => run(`JSON.stringify(Descargas.normalizarUrl(${JSON.stringify(t)}${b ? ',' + JSON.stringify(b) : ''}))`).then(JSON.parse);
      ok((await nu('https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUv/view?usp=sharing')).url === 'https://drive.google.com/uc?export=download&id=1AbCdEfGhIjKlMnOpQrStUv', 'Google Drive → uc?export=download&id=');
      ok((await nu('https://www.dropbox.com/s/abc/x.jpg?dl=0')).url === 'https://www.dropbox.com/s/abc/x.jpg?raw=1', 'Dropbox dl=0 → raw=1');
      ok((await nu('https://github.com/u/r/blob/main/a.jpg')).url === 'https://raw.githubusercontent.com/u/r/main/a.jpg', 'GitHub blob → raw');
      ok((await nu('http://example.com/a.jpg')).error === 'https', 'http se rechaza');
      ok((await nu('https://usuario:clave@example.com/a')).error === 'url', 'dirección con usuario y clave se rechaza');
      ok((await nu('foto.jpg', 'https://raw.githubusercontent.com/u/r/main/c.json')).url === 'https://raw.githubusercontent.com/u/r/main/foto.jpg', 'ruta relativa a la colección');

      // ---- Qué es de verdad cada archivo (solo con Blob) ----
      const val = async (f) => run(`fetch(${JSON.stringify(BASE + f)}).then(function (r) { return r.blob(); }).then(function (b) { return new Promise(function (ok) { Descargas.validar(Descargas.lectorBlob(b), ok); }); })`);
      let v = await val('foto.jpg'); ok(v.ok && v.clase === 'foto' && v.formato === 'jpg' && v.w === 320 && v.h === 180, 'JPEG: tipo y dimensiones', v);
      v = await val('foto.png'); ok(v.ok && v.formato === 'png' && v.w === 320, 'PNG', v);
      v = await val('foto.webp'); ok(v.ok && v.clase === 'foto' && v.formato === 'webp' && v.w === 320, 'WebP estático', v);
      v = await val('anim.webp'); ok(v.ok && v.clase === 'animado' && v.formato === 'webp-anim', 'WebP animado', v);
      v = await val('anim.gif'); ok(!v.ok && v.error === 'tipo', 'GIF no admitido', v);
      v = await val('enorme.png'); ok(!v.ok && v.error === 'pixeles', 'foto de 400 Mpx rechazada', v);
      v = await val('pagina.html'); ok(!v.ok && v.error === 'html', 'HTML rechazado', v);
      v = await val('codigo.js'); ok(!v.ok && v.error === 'tipo', 'JavaScript rechazado', v);
      v = await val('video.mp4'); ok(v.ok && v.clase === 'video' && v.w === 160 && v.h === 90 && /^avc1\./.test(v.codec), 'MP4 H.264: tamaño y códec', v);
      v = await val('video-moov-al-final.mp4'); ok(v.ok && v.clase === 'video', 'MP4 con moov al final', v);
      v = await val('video-2k.mp4'); ok(!v.ok && v.error === 'videoGrande', 'video de 2560×1440 rechazado', v);
      v = await val('video-hevc.mp4'); ok(!v.ok && v.error === 'noH264', 'video HEVC rechazado', v);
      await run('window.__sinH264 = true');
      v = await val('video.mp4'); ok(!v.ok && v.error === 'videoNoSoporta', 'si la TV no lo reproduce, se rechaza', v);
      await run('window.__sinH264 = false');
      v = await val('lottie.json'); ok(v.ok && v.clase === 'lottie', 'Lottie', v);
      v = await val('lottie-externo.json'); ok(!v.ok && v.error === 'lottie', 'Lottie con imágenes externas rechazado', v);
      v = await val('coleccion.json'); ok(v.ok && v.clase === 'coleccion', 'archivo de colección', v);
      v = await val('coleccion-mala.json'); ok(!v.ok && v.error === 'tipo', 'JSON que no es Lottie ni colección', v);

      // ---- Descargas completas ----
      let r = await descargar(BASE + 'foto.jpg');
      ok(r.ok && r.n === 1 && r.clases[0] === 'foto', 'descarga una foto', r);
      let lista = await run('JSON.parse(JSON.stringify(Descargas.lista()))');
      const foto = lista[0];
      ok(foto && foto.clase === 'foto' && foto.formato === 'jpg' && foto.titulo === 'foto' && foto.bytes > 3000, 'la foto queda registrada', foto);
      if (modo === 'tv') {
        ok(/^file:\/\/\/opt\/usr\/home\/owner\/apps_rw\/AmbFrame01\/data\/dl-.*\.jpg$/.test(foto.uri), 'la foto se usa por file://', foto.uri);
        ok(Object.keys(await run('__mock.fs()')).length === 1, 'solo queda el archivo definitivo', await run('__mock.fs()'));
      }
      r = await descargar(BASE + 'anim.webp'); ok(r.ok && r.clases[0] === 'animado', 'descarga un WebP animado', r);
      await run('window.__sinH264 = false');
      r = await descargar(BASE + 'video.mp4'); ok(r.ok && r.clases[0] === 'video', 'descarga un video MP4', r);
      r = await descargar(BASE + 'lottie.json'); ok(r.ok && r.clases[0] === 'lottie', 'descarga una animación Lottie', r);
      r = await descargar(BASE + 'disfrazado.jpg'); ok(r.ok && r.clases[0] === 'video', 'un video con nombre de foto cuenta como video', r);
      r = await descargar(BASE + 'foto-sin-extension'); ok(r.ok && r.clases[0] === 'foto', 'foto sin extensión', r);
      r = await descargar(BASE + 'uc?export=download&id=1AbCdEfGhIj'); ok(r.ok && r.clases[0] === 'foto', 'sin extensión ni tipo (como Drive)', r);
      if (modo === 'tv') {
        const arch = Object.keys(await run('__mock.fs()'));
        ok(arch.every((n) => !/\.bin$/.test(n)), 'los .bin se renombraron según el contenido', arch);
        ok((await run('__mock.registro()')).some((x) => /^mover .*\.bin /.test(x)), 'se usó moveTo para renombrar');
      }
      r = await descargar(BASE + 'pagina.html'); ok(!r.ok && r.error.error === 'html', 'una página HTML se rechaza', r);
      r = await descargar(BASE + 'falso.mp4'); ok(!r.ok && r.error.error === 'html', 'una página con nombre de video se rechaza', r);
      r = await descargar(BASE + 'codigo.js'); ok(!r.ok && r.error.error === 'tipo', 'JavaScript se rechaza', r);
      r = await descargar(BASE + 'no-existe.jpg'); ok(!r.ok && r.error.error === 'red', 'dirección caída (404)', r);
      r = await descargar('http://ejemplo.com/foto.jpg'); ok(!r.ok && r.error.error === 'https', 'http se rechaza al descargar', r);
      r = await descargar(BASE + 'video-2k.mp4'); ok(!r.ok && r.error.error === 'videoGrande', 'video demasiado grande', r);
      r = await descargar(BASE + 'lottie-externo.json'); ok(!r.ok && r.error.error === 'lottie', 'Lottie con recursos externos', r);
      if (modo === 'tv') {
        const arch = await run('__mock.fs()'), reg = await run('Descargas.lista().length');
        ok(Object.keys(arch).length === reg, 'los rechazos no dejan archivos guardados', { arch, reg });
      }

      // ---- Colección ----
      await run('__vaciar()');
      r = await descargar(BASE + 'coleccion.json');
      ok(r.ok && r.n === 4 && r.fallos === 1, 'colección: 4 bien y 1 que no es archivo', r);
      lista = await run('JSON.parse(JSON.stringify(Descargas.lista()))');
      const uno = lista.filter((x) => x.titulo === 'Foto uno')[0];
      ok(uno && uno.autor === 'Ana' && uno.licencia === 'CC BY 4.0', 'autor y licencia del elemento', uno);
      ok(uno && uno.museo === 'Museo de prueba' && uno.procedencia === 'Pruebas', 'museo del elemento y procedencia heredada de la colección', uno);
      const anim = lista.filter((x) => x.titulo === 'Animación')[0];
      ok(anim && anim.procedencia === 'Fuente propia' && !anim.museo, 'source del elemento pisa al de la colección; sin museo queda vacío', anim);
      const dos = lista.filter((x) => x.titulo === 'Foto dos')[0];
      ok(dos && dos.autor === 'Autor de la colección' && dos.licencia === 'CC0' && !dos.museo, 'autor y licencia heredados de la colección', dos);
      ok((await run('Descargas.fuentes()')).some((x) => /coleccion\.json$/.test(x.url) && x.titulo === 'Colección de prueba' && x.n === 4), 'recuerda la dirección de la colección', await run('Descargas.fuentes()'));
      r = await descargar(BASE + 'coleccion-mala.json'); ok(!r.ok, 'colección inválida', r);

      // ---- Títulos: 120 caracteres, con «…» si se cortan ----
      const largo = 'T'.repeat(300);
      const lc = await run(`JSON.stringify(Descargas.leerColeccion({ format: 'deambient-collection', title: ${JSON.stringify(largo)}, items: [{ url: 'https://x.example/a.jpg', title: ${JSON.stringify(largo)} }, { url: 'https://x.example/b.jpg', title: ${JSON.stringify('Corto')} }] }))`).then(JSON.parse);
      ok(lc.elementos[0].titulo.length === 120 && /…$/.test(lc.elementos[0].titulo) && lc.titulo.length === 120, 'título de 300 caracteres → 120 con «…» (el de la colección también)', lc.elementos[0].titulo.length);
      ok(lc.elementos[1].titulo === 'Corto', 'un título corto no se toca');
      ok((await run(`Descargas.txt(${JSON.stringify('a'.repeat(120))}).length`)) === 120, 'un texto de exactamente 120 no se corta');

      // ---- Índice de colecciones ----
      await run('__vaciar()');
      r = await descargar(BASE + 'indice.json');
      ok(r.ok && r.n === 0 && r.indice === 3, 'un índice no descarga nada: 3 colecciones válidas de 6 entradas', r);
      ok((await run('Descargas.lista().length')) === 0, 'un índice no registra ninguna obra');
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).length === 0, 'el archivo temporal del índice se borra', await run('__mock.fs()'));
      const fi = (await run('JSON.parse(JSON.stringify(Descargas.fuentes()))')).filter((x) => x.tipo === 'indice')[0];
      ok(fi && fi.titulo === 'Índice de prueba' && fi.indice.fuente === 'Pruebas' && fi.indice.sitio === 'https://ejemplo.org', 'el índice se recuerda con título, fuente y sitio', fi && fi.indice);
      const cs = fi ? fi.indice.colecciones : [];
      ok(cs.length === 3 && cs[0].url === BASE + 'coleccion.json' && cs[0].orientacion === 'landscape' && cs[0].n === 4 && cs[0].descripcion === 'Cuatro elementos',
        'dirección relativa resuelta, orientación, número y descripción', cs[0]);
      ok(cs[2] && cs[2].titulo.length === 120 && /…$/.test(cs[2].titulo) && cs[2].orientacion === '' && cs[2].n === 0, 'título de 300 → 120 con «…»; orientación y cantidad inválidas se ignoran', cs[2]);
      ok(!cs.some((c) => /inseguro/.test(c.url)) && cs.every((c) => c.titulo), 'se saltan las entradas sin título y las http');
      ok(!!(await run(`Descargas.indice(${JSON.stringify(fi && fi.id)})`)), 'Descargas.indice(id) devuelve la lista');
      r = await descargar(BASE + 'indice-wallside.json');
      ok(r.ok && r.indice === 28, 'el índice actual de Wallside (deambient-collection con collections y sin items) se lee: 28 colecciones', r);
      const wl = (await run('JSON.parse(JSON.stringify(Descargas.fuentes()))')).filter((x) => /wallside/.test(x.url))[0].indice;
      ok(wl.colecciones.some((c) => c.orientacion === 'portrait') && wl.colecciones.every((c) => c.n === 36 || c.n > 0) && wl.fuente === 'Wallside' && wl.sitio === 'https://thewallside.com',
        'Wallside: orientaciones, cantidades, fuente (provider) y sitio', wl.colecciones[0]);
      r = await descargar(BASE + 'indice-vacio.json'); ok(!r.ok && r.error.error === 'indice', 'un índice sin ninguna colección válida se rechaza', r);
      r = await descargar(BASE + 'indice-150.json'); ok(r.ok && r.indice === 100, 'un índice de 150 entradas: se leen 100', r);
      await run(`Descargas.iniciar(${JSON.stringify(BASE + 'indice-en-indice.json')}, { desdeIndice: true })`); await esperarFin();
      r = await run('JSON.parse(JSON.stringify(Descargas.resultado()))');
      ok(!r.ok && r.error.error === 'indiceEnIndice', 'al elegir una entrada que es un índice: se rechaza (un índice no contiene índices)', r);
      r = await descargar(BASE + 'indice-en-indice.json'); ok(r.ok && r.indice === 1, 'escribir la dirección de un índice sí lo lee (la regla es para lo elegido dentro de otro)', r);
      ok((await run(`Descargas.leerColeccion({ format: 'deambient-index', collections: [{ url: 'https://x.example/c.json', title: 'C' }] }).error`)) === 'coleccion', 'leerColeccion no acepta un índice');
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).length === 0, 'los índices no dejan archivos', await run('__mock.fs()'));

      // ---- Caché rotativa ----
      await run('__vaciar()');
      await run(`window.__albumes = {}; window.__pantalla = ''; window.__ocupada = false;
        Descargas.conectar({ albumes: function () { return window.__albumes; }, enPantalla: function () { return window.__pantalla; }, ocupada: function () { return window.__ocupada; }, fallo: function (f) { (window.__fallos = window.__fallos || []).push(f); },
          reemplazar: function (a, b) { (window.__reemplazos = window.__reemplazos || []).push([a, b]); } })`);
      const rotar = (id, op) => run(`new Promise(function (ok) { var e = Descargas.renovar(${JSON.stringify(id)}, ${JSON.stringify(op)}, function (r) { ok(JSON.parse(JSON.stringify(r))); }); if (e) ok(e); })`);
      const fotos = () => run('JSON.parse(JSON.stringify(Descargas.lista("foto")))');
      await run('Descargas.limpiarResultado()');
      await run(`Descargas.iniciar(${JSON.stringify(BASE + 'coleccion-rotativa.json')}, { rotativa: 6 })`); await esperarFin();
      r = await run('JSON.parse(JSON.stringify(Descargas.resultado()))');
      ok(r.ok && r.n === 6, 'rotativa: de las 20 obras se guardan 6', r);
      const fid = await run('Descargas.rotativas()[0]');
      let er = await run(`JSON.parse(JSON.stringify(Descargas.estadoRotativa(${JSON.stringify(fid)})))`);
      ok(er && er.n === 6 && er.enTv === 6 && er.total === 20 && er.sustituibles === 6, 'estado: 6 de 20, todas sustituibles', er);
      ok((await fotos()).every((x) => x.rotativa && x.fuente === fid), 'las obras quedan marcadas como rotativas de esa colección');
      ok((await run('Descargas.fuentes()')).some((x) => x.rot && x.rot.lista.length === 20 && x.rot.orden.length === 20), 'la dirección recuerda la lista de 20 obras y su orden');
      // A) renovar 2 sin protegidas: entran 2 y salen las 2 más antiguas
      const antesA = (await fotos()).sort((a, b) => a.fecha - b.fecha || a.id.localeCompare(b.id, 'en', { numeric: true }));
      let rr = await rotar(fid, { visible: true, k: 2 });
      ok(rr.ok && rr.n === 2, 'renovar: se bajan 2 obras nuevas', rr);
      let desp = await fotos();
      const ids = desp.map((x) => x.id);
      ok(desp.length === 6 && !desp.some((x) => x.id === antesA[0].id || x.id === antesA[1].id) && antesA.slice(2).every((x) => ids.indexOf(x.id) >= 0),
        'quedan 6: salieron las 2 más antiguas y se conservaron las otras 4', desp.map((x) => x.titulo));
      if (modo === 'tv') {
        const arch = Object.keys(await run('__mock.fs()'));
        ok(arch.length === 6 && !arch.some((n) => n === antesA[0].nombre || n === antesA[1].nombre), 'en la TV se borraron los archivos de las salientes y no queda ninguno de más', arch);
      }
      // B) favorita, álbum y obra en pantalla no se borran
      const lis = (await fotos()).sort((a, b) => a.fecha - b.fecha || a.id.localeCompare(b.id, 'en', { numeric: true }));
      const [f0, f1, f2, f3] = lis;
      await run(`Descargas.alternarFavorita(${JSON.stringify(f0.uri)})`);
      await run(`window.__albumes[${JSON.stringify(f1.uri)}] = 1; window.__pantalla = ${JSON.stringify(f2.uri)}`);
      const esR = (x) => run(`Descargas.esRotativa(Descargas.buscar(${JSON.stringify(x.id)}))`);
      ok(!(await esR(f0)) && !(await esR(f1)) && (await esR(f2)) && (await esR(f3)), 'favorita y de álbum ya no son rotativas; la de pantalla sí (solo se salva de borrarse)');
      rr = await rotar(fid, { k: 4 });   // 6 + 4 = 10; sustituibles: 3 viejas (f3…) + 4 nuevas
      ok(rr.ok && rr.n === 4, 'renovar 4 más', rr);
      ok((await run('Descargas.resultado().n')) === 2, 'la renovación en segundo plano no deja mensaje (queda el de la visible, 2 obras)', await run('Descargas.resultado()'));
      desp = await fotos();
      const idsB = desp.map((x) => x.id);
      ok([f0, f1, f2].every((x) => idsB.indexOf(x.id) >= 0), 'la favorita, la del álbum y la que se ve se conservan', desp.map((x) => x.titulo));
      er = await run(`JSON.parse(JSON.stringify(Descargas.estadoRotativa(${JSON.stringify(fid)})))`);
      ok(er.sustituibles === 6 && desp.length === 9, 'las protegidas no cuentan en N: 6 sustituibles + 3 protegidas', er);
      ok(!desp.some((x) => x.id === f3.id) && desp.filter((x) => x.fecha <= f3.fecha).length === 3, 'salió la más antigua de las sustituibles (no una protegida)', desp.map((x) => x.titulo));
      await run(`window.__pantalla = ''; window.__albumes = {}`);
      // C) ajustar N
      await run(`Descargas.ajustarRotativa(${JSON.stringify(fid)}, 7)`);
      ok((await run(`Descargas.estadoRotativa(${JSON.stringify(fid)}).n`)) === 6, 'un número que no es 6, 12 ni 24 se ignora');
      await run(`Descargas.ajustarRotativa(${JSON.stringify(fid)}, 12)`);
      ok((await run(`Descargas.estadoRotativa(${JSON.stringify(fid)}).n`)) === 12, 'se ajusta a 12 obras');
      await run(`Descargas.ajustarRotativa(${JSON.stringify(fid)}, 6)`);
      // D) sin red: no se borra nada y se reintenta más tarde
      const antesRed = (await fotos()).map((x) => x.id).sort();
      await run(`fetch(${JSON.stringify(BASE + '__sinred/1')})`);
      await run(`window.__fallos = []`);
      rr = await rotar(fid, {});
      await run(`fetch(${JSON.stringify(BASE + '__sinred/0')})`);
      er = await run(`JSON.parse(JSON.stringify(Descargas.estadoRotativa(${JSON.stringify(fid)})))`);
      ok(!rr.ok && rr.error.error === 'red', 'sin red: la renovación falla en silencio', rr);
      ok(JSON.stringify((await fotos()).map((x) => x.id).sort()) === JSON.stringify(antesRed), 'sin red no se borra nada', await fotos());
      ok(er.estado === 'red' && er.fallos === 1 && er.proxima > Date.now() + 3000000, 'se anota «sin red» y se reintenta en ~1 h', er);
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).length === antesRed.length, 'sin red no quedan temporales', await run('__mock.fs()'));
      const sinRed = await run(`(function(){ var av = document.getElementById('aviso'); return { texto: av.classList.contains('visible') ? av.textContent : '', error: Descargas.resultado(),
        fallos: (window.__fallos || []).filter(function (f) { return f.segundoPlano; }).map(function (f) { return f.que + ' · ' + f.uri + ' · ' + f.motivo; }) }; })()`);
      ok(!/descarg|sin conexión/i.test(sinRed.texto) && sinRed.fallos.some((x) => /^descarga · .*rotativa\.json · red/.test(x)) && sinRed.fallos.some((x) => /^caché rotativa · .* · red/.test(x)),
        'sin red: ningún aviso en pantalla y la dirección y el motivo salen para el diagnóstico', sinRed);
      // E) poco espacio (solo la TV informa su espacio)
      if (modo === 'tv') {
        await run('__mock.libre(30 * 1048576)');
        rr = await rotar(fid, {});
        er = await run(`JSON.parse(JSON.stringify(Descargas.estadoRotativa(${JSON.stringify(fid)})))`);
        ok(!rr.ok && rr.error.error === 'espacio' && er.estado === 'espacio', 'con menos de RESERVA + 10 MB libres no renueva', { rr, er });
        await run('__mock.libre(285 * 1048576)');
      }
      // F) una descarga manual tiene prioridad sobre una renovación en segundo plano
      await run('Descargas.limpiarResultado()');
      ok((await run(`Descargas.renovar(${JSON.stringify(fid)}, { k: 1 })`)) === null && (await run('Descargas.trabajo()')) === null, 'una renovación en segundo plano no cuenta como trabajo visible');
      ok((await run(`Descargas.iniciar(${JSON.stringify(BASE + 'foto.png')})`)) === null, 'una descarga manual no recibe «ocupado»: espera a la renovación');
      await esperarFin(30000);
      r = await run('JSON.parse(JSON.stringify(Descargas.resultado()))');
      ok(r && r.ok && r.n === 1 && r.clases[0] === 'foto', 'la descarga manual se hace después de la renovación', r);
      // G) topes de espacio
      const cupo = (l, b) => run(`Descargas.cupoRotativo(${l}, ${b})`);
      const MB = 1048576;
      ok((await cupo(77 * MB, 8 * MB)) === 20 * MB, 'cupo con la 43″ de hoy (77 MB libres, 8 MB rotativos): 20 MB', await cupo(77 * MB, 8 * MB));
      ok((await cupo(40 * MB, 8 * MB)) === 3 * MB, 'cupo con 40 MB libres: nunca invade la reserva, queda el mínimo de 3 MB', await cupo(40 * MB, 8 * MB));
      ok((await cupo('null', 0)) === 12 * MB, 'sin datos del espacio: 12 MB');
      // H) dejar de rotar conserva lo que hay
      const nAntes = (await fotos()).length;
      await run(`Descargas.dejarDeRotar(${JSON.stringify(fid)})`);
      ok((await run('Descargas.rotativas().length')) === 0 && (await fotos()).length === nAntes && (await fotos()).every((x) => !x.rotativa), 'dejar de rotar: se conserva todo y deja de ser rotativo');
      // I) borrar lo descargado de una rotativa también la detiene; y el máximo de 3
      await run('__vaciar()');
      for (const k of ['a', 'b', 'c']) { await run(`Descargas.iniciar(${JSON.stringify(BASE + `rot-${k}.json`)}, { rotativa: 6 })`); await esperarFin(); }
      ok((await run('Descargas.rotativas().length')) === 3 && (await fotos()).length === 18, 'tres colecciones rotativas a la vez (18 obras)', await run('Descargas.rotativas().length'));
      const e4 = await run(`Descargas.iniciar(${JSON.stringify(BASE + 'rot-d.json')}, { rotativa: 6 })`);
      ok(e4 && e4.error === 'maxRotativas', 'la cuarta se rechaza (máximo 3)', e4);
      await run('Descargas.borrarDeFuente(Descargas.rotativas()[0])');
      ok((await run('Descargas.rotativas().length')) === 2 && (await fotos()).length === 12, 'borrar lo descargado de una rotativa la detiene', await run('Descargas.rotativas().length'));
      await run('Descargas.olvidarFuente(Descargas.rotativas()[0])');
      ok((await run('Descargas.rotativas().length')) === 1 && (await fotos()).length === 12 && (await fotos()).filter((x) => x.rotativa).length === 6, 'olvidar la dirección conserva lo descargado pero ya no se renueva', await fotos());
      await run('__vaciar()');
      ok((await run('Descargas.rotativas().length')) === 0, 'borrar todo detiene las rotativas');
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).length === 0, 'al borrar no queda ningún archivo', await run('__mock.fs()'));
      await run('Descargas.conectar(null)');

      // ---- Revisión de Opus (1.11.0): un caso por hallazgo ----
      await run('__vaciar(); Descargas.limpiarResultado()');
      await run(`window.__albumes = {}; window.__pantalla = ''; window.__albumesFalla = false; window.__ocupada = false;
        Descargas.conectar({ albumes: function () { if (window.__albumesFalla) throw new Error('sin álbumes'); return window.__albumes; },
          enPantalla: function () { return window.__pantalla; }, ocupada: function () { return window.__ocupada; },
          reemplazar: function (a, b) { (window.__reemplazos = window.__reemplazos || []).push([a, b]); } })`);
      const iniciarYEsperar = async (url, op) => { await run(`Descargas.iniciar(${JSON.stringify(url)}${op ? ', ' + JSON.stringify(op) : ''})`); await esperarFin(40000); return run('JSON.parse(JSON.stringify(Descargas.resultado()))'); };
      const sinTrabajos = async (max = 12000) => { for (let t = 0; t < max; t += 100) { if (!(await run('Descargas.enCurso()'))) return true; await wait(100); } return false; };
      const fuenteDe = (url) => run(`JSON.parse(JSON.stringify(Descargas.fuentes().filter(function (f) { return f.url === ${JSON.stringify(url)}; })[0] || null))`);
      const uriDe = (n) => run(`Descargas.lista('foto').filter(function (x) { return /n=${n}$/.test(x.url); })[0].uri`);
      const hay = (uri) => run(`Descargas.lista().some(function (x) { return x.uri === ${JSON.stringify(uri)}; })`);
      const reiniciarCuenta = async () => { await run(`window.__albumes = {}; window.__pantalla = ''; window.__albumesFalla = false`); await run('__vaciar()'); await run('Descargas.limpiarResultado()'); };

      // C1 · «Guardar todo» de una colección que ya rotaba no borra favoritas ni obras de álbumes ni la que se ve
      await reiniciarCuenta();
      r = await iniciarYEsperar(BASE + 'rot-a.json', { rotativa: 6 });
      ok(r.ok && r.n === 6, 'C1: rotativa de 6 sobre una colección de 8', r);
      const aUris = await run(`Descargas.lista('foto').map(function (x) { return x.uri; })`);
      await run(`Descargas.alternarFavorita(${JSON.stringify(aUris[0])}); Descargas.alternarFavorita(${JSON.stringify(aUris[1])}); window.__albumes[${JSON.stringify(aUris[2])}] = 1; window.__albumes[${JSON.stringify(aUris[3])}] = 1; window.__pantalla = ${JSON.stringify(aUris[4])}`);
      r = await iniciarYEsperar(BASE + 'rot-a.json');
      ok(r.ok && r.n === 8, 'C1: «Guardar las 8» da 8 obras', r);
      ok(await run(`${JSON.stringify(aUris.slice(0, 5))}.every(function (u) { return Descargas.lista().some(function (x) { return x.uri === u; }); })`), 'C1: las 2 favoritas, las 2 del álbum y la que se ve siguen con la MISMA dirección de archivo', await run('Descargas.lista().length'));
      ok(await run(`Descargas.esFavorita(${JSON.stringify(aUris[0])}) && Descargas.esFavorita(${JSON.stringify(aUris[1])})`), 'C1: las favoritas siguen siendo favoritas');
      ok((await run('Descargas.rotativas().length')) === 0 && (await run('Descargas.lista("foto").every(function (x) { return !x.rotativa; })')), 'C1: la colección deja de rotar y sus obras quedan fijas');
      // … también cuando otra colección comparte la obra
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-a.json');
      const compartida = await uriDe(1);
      await run(`Descargas.alternarFavorita(${JSON.stringify(compartida)})`);
      r = await iniciarYEsperar(BASE + 'comparte.json');
      ok(r.ok && r.n === 3 && (await hay(compartida)) && (await run(`Descargas.esFavorita(${JSON.stringify(compartida)})`)), 'C1: «guardar todo» de otra colección que comparte la obra no quita su ★', r);
      ok((await run('Descargas.lista("foto").length')) === 9, 'C1: las obras compartidas no se duplican (8 + 1 nueva)', await run('Descargas.lista("foto").length'));

      // M2 · una descarga fallida no cambia nada: si «Guardar todo» falla por la red, la colección sigue rotando
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-b.json', { rotativa: 6 });
      await run(`fetch(${JSON.stringify(BASE + '__sinred/1')})`);
      r = await iniciarYEsperar(BASE + 'rot-b.json');
      await run(`fetch(${JSON.stringify(BASE + '__sinred/0')})`);
      ok(!r.ok && r.error && r.error.error === 'red' && (await run('Descargas.rotativas().length')) === 1, 'M2: sin red, «Guardar todo» falla y la colección sigue rotando', r);

      // M3 · con la colección entera ya en la TV, «Guardar 6» adopta las obras: no da error y libera espacio
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-c.json');
      ok((await run('Descargas.lista("foto").length')) === 8, 'M3: las 8 obras ya están en la TV');
      r = await iniciarYEsperar(BASE + 'rot-c.json', { rotativa: 6 });
      ok(r.ok && r.n === 6 && r.error === null, 'M3: la rotativa de 6 adopta lo que ya está y dice ok (nunca «ok:false» sin error)', r);
      ok((await run('Descargas.lista("foto").length')) === 6 && (await run('Descargas.lista("foto").every(function (x) { return x.rotativa; })')) && (await run('Descargas.rotativas().length')) === 1,
        'M3: quedan 6 obras, rotativas (salieron las 2 más antiguas)', await run('Descargas.lista("foto").length'));
      // la misma elección con las 36 de «winter» y favoritas: las favoritas no cuentan en N y se quedan
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'winter-36.json');
      const w = await run(`Descargas.lista('foto').map(function (x) { return x.uri; })`);
      await run(`Descargas.alternarFavorita(${JSON.stringify(w[0])}); window.__albumes[${JSON.stringify(w[1])}] = 1`);
      r = await iniciarYEsperar(BASE + 'winter-36.json', { rotativa: 12 });
      ok(r.ok && r.n === 14 && (await hay(w[0])) && (await hay(w[1])), 'M3: con 36 ya guardadas, rotativa de 12: se quedan 12 + la favorita + la del álbum', r);

      // M4 · cancelar la primera carga no deja una colección «rotando» a medias
      await reiniciarCuenta();
      await run(`Descargas.iniciar(${JSON.stringify(BASE + 'rot-lenta.json')}, { rotativa: 6 })`);
      for (let t = 0; t < 120 && (await run('Descargas.lista("foto").length')) < 1; t++) await wait(25);
      await run('Descargas.cancelar()');
      await sinTrabajos();
      ok((await run('Descargas.rotativas().length')) === 0 && (await run('Descargas.lista("foto").length')) < 6, 'M4: cancelar la primera carga no deja la rotación activa', await fuenteDe(BASE + 'rot-lenta.json'));
      ok(await run('Descargas.lista("foto").every(function (x) { return !x.rotativa; })'), 'M4: lo que llegó se queda como descarga normal');

      // I4 · la dirección rotativa se registra ANTES de la primera obra (un apagón no deja obras sueltas sin dueño)
      await reiniciarCuenta();
      await run(`Descargas.iniciar(${JSON.stringify(BASE + 'rot-lenta.json')}, { rotativa: 6 })`);
      let visto = false;
      for (let t = 0; t < 120; t++) {
        const e = await run(`({ n: Descargas.lista('foto').length, f: Descargas.fuentes().some(function (f) { return !!f.rot; }), j: Descargas.enCurso() })`);
        if (e.n >= 1 && e.j) { visto = e.f; break; }
        await wait(25);
      }
      await sinTrabajos();
      ok(visto, 'I4: con la primera obra ya guardada y la carga en marcha, la dirección ya figura como rotativa');

      // I1 · en una colección sin `type`, los videos no entran en la rotación ni se quedan guardados
      await reiniciarCuenta();
      await run('window.__sinH264 = false');
      r = await iniciarYEsperar(BASE + 'mixta.json', { rotativa: 6 });
      const fm = await fuenteDe(BASE + 'mixta.json');
      ok(r.ok && (await run('Descargas.lista("video").length')) === 0 && (await run('Descargas.lista().length')) === 4, 'I1: de 4 fotos y 2 videos sin `type` solo se guardan las 4 fotos', { r, n: await run('Descargas.lista().length') });
      ok(fm && fm.rot && Object.keys(fm.rot.mal || {}).length === 2 && r.fallos === 2, 'I1: los 2 videos se descartan de la lista y no se vuelven a pedir', fm && fm.rot && fm.rot.mal);
      rr = await rotar(fm.id, { k: 2 });
      ok((await run('Descargas.lista("video").length')) === 0 && (await run('Descargas.lista().length')) === 4, 'I1: otra renovación no baja los videos', { rr, n: await run('Descargas.lista().length') });

      // I2 · borrar, olvidar o dejar de rotar mientras corre una renovación silenciosa no resucita la colección
      for (const accion of ['dejarDeRotar', 'olvidarFuente', 'borrarDeFuente', 'borrarTodo']) {
        await reiniciarCuenta();
        await iniciarYEsperar(BASE + 'rot-e.json', { rotativa: 12 });
        const idE = await run('Descargas.rotativas()[0]');
        const n0 = await run('Descargas.lista("foto").length');
        await run(`Descargas.renovar(${JSON.stringify(idE)}, { k: 3 }); Descargas.${accion}(${accion === 'borrarTodo' ? '' : JSON.stringify(idE)})`);
        await sinTrabajos(15000);
        await wait(300);
        const quedan = await run('Descargas.lista("foto").length'), rotan = await run('Descargas.rotativas().length');
        const esperadas = accion === 'borrarDeFuente' || accion === 'borrarTodo' ? 0 : n0;
        ok(rotan === 0 && quedan === esperadas, `I2: «${accion}» con una renovación en marcha: ya no rota y no entra nada más (${quedan} obras)`, { rotan, quedan, esperadas });
      }

      // I3 · con 3 rotativas el cupo se reparte: N efectivo por colección
      await reiniciarCuenta();
      ok((await run('Descargas.obrasEfectivas(24, null)')) === 24 && (await run('Descargas.obrasEfectivas(12, null)')) === 12, 'I3: una sola colección: caben las 24');
      for (const k of ['e', 'f', 'g']) await iniciarYEsperar(BASE + `rot-${k}.json`, { rotativa: 24 });
      let efec = await run('Descargas.rotativas().map(function (id) { return Descargas.estadoRotativa(id); })');
      ok(efec.length === 3 && efec.every((e) => e.efectivas === 19) && efec[0].enTv === 19, 'I3: 3 colecciones de 24 → solo caben 19 cada una (cupo de 20 MB ÷ 3 ÷ 0,35 MB) y la tercera guarda 19, no 24', efec.map((e) => [e.n, e.efectivas, e.enTv]));
      const ids3 = await run('Descargas.rotativas()');
      rr = await rotar(ids3[1], {});
      const r2 = await rotar(ids3[2], {});
      efec = await run('Descargas.rotativas().map(function (id) { return Descargas.estadoRotativa(id); })');
      ok(rr.ok && r2.ok && rr.n <= 5 && efec.every((e) => e.enTv <= 19), 'I3: la renovación diaria baja N/4 (5) y deja cada colección en 19, no vuelve a llenar hasta 24', { rr: rr.n, r2: r2.n, enTv: efec.map((e) => e.enTv) });
      ok((await run('Descargas.obrasEfectivas(24, Descargas.rotativas()[0])')) === 19 && (await run('Descargas.obrasEfectivas(6, Descargas.rotativas()[0])')) === 6, 'I3: el menú sabe cuántas caben (para avisar en «Obras guardadas»)');

      // M1 · Cancelar anula también la descarga que esperaba a una renovación
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-a.json', { rotativa: 6 });
      await run(`Descargas.renovar(Descargas.rotativas()[0], { k: 5 }); Descargas.iniciar(${JSON.stringify(BASE + 'foto.png')}); Descargas.cancelar()`);
      await sinTrabajos(15000);
      await wait(600);
      ok(!(await run(`Descargas.lista().some(function (x) { return /foto\.png$/.test(x.url); })`)), 'M1: «Cancelar» durante la espera borra la descarga pendiente: no baja nada');

      // M5 · si no se puede saber qué hay en los álbumes, no se borra nada
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-b.json', { rotativa: 6 });
      const idB = await run('Descargas.rotativas()[0]');
      const nB = await run('Descargas.lista("foto").length');
      const viejasB = (await fotos()).sort((a, b) => a.fecha - b.fecha || a.id.localeCompare(b.id, 'en', { numeric: true })).slice(0, 2).map((x) => x.uri);
      await run(`window.__albumes[${JSON.stringify(viejasB[0])}] = 1; window.__albumes[${JSON.stringify(viejasB[1])}] = 1; window.__albumesFalla = true`);
      rr = await rotar(idB, { k: 2 });
      await run('window.__albumesFalla = false');
      ok((await hay(viejasB[0])) && (await hay(viejasB[1])) && (await run('Descargas.lista("foto").length')) === nB, 'M5: si no se puede leer qué hay en los álbumes no se borra ninguna obra (las 2 más antiguas eran de un álbum)', { rr, nB });
      await run('window.__albumes = {}');

      // M7 · un reloj que estuvo adelantado no deja la rotativa sin renovar
      await run(`Descargas.fuentes().filter(function (f) { return f.rot; })[0].rot.ultima = Date.now() + 9e9; Descargas.fuentes().filter(function (f) { return f.rot; })[0].rot.proxima = Date.now() + 9e9`);
      await run('Descargas.vigilar()');
      await sinTrabajos(15000);
      const ult = await run('Descargas.fuentes().filter(function (f) { return f.rot; })[0].rot.ultima');
      ok(ult <= Date.now() && ult > Date.now() - 60000, 'M7: con `ultima` en el futuro se renueva igual y se corrige la fecha', ult - Date.now());

      // M8 · «Renovar ahora» con una renovación silenciosa en marcha la hace visible en vez de decir «ocupado»
      const idM8 = await run('Descargas.rotativas()[0]');
      const v8 = await run(`(function () { Descargas.renovar(${JSON.stringify(idM8)}, { k: 4 }); var a = Descargas.trabajo(); var e = Descargas.renovar(${JSON.stringify(idM8)}, { visible: true }); return { antes8: a, e8: e, despues8: !!Descargas.trabajo() }; })()`);
      const { antes8, e8, despues8 } = v8;
      ok(antes8 === null && e8 === null && despues8, 'M8: pedirla visible con una silenciosa en marcha no responde «ocupado»: pasa a verse', { antes8, e8, despues8 });
      await esperarFin(20000);
      await sinTrabajos();

      // M9 · txt no parte un emoji y quita los controles de dirección y C1
      const t9 = await run(`JSON.stringify([Descargas.txt('a'.repeat(118) + '\ud83d\ude00\ud83d\ude00'), Descargas.txt('a\u202eb\u0085c\u200fd')])`).then(JSON.parse);
      ok(t9[0].length <= 120 && !/[\ud800-\udbff](?![\udc00-\udfff])/.test(t9[0]) && /…$/.test(t9[0]) && t9[1] === 'a b c d', 'M9: un emoji no se parte y U+202E, U+200F y U+0085 se quitan', t9);

      // M10 · el servidor de pruebas aguanta una petición a «/»
      const raiz = await run(`fetch(${JSON.stringify(BASE)}).then(function (r) { return r.status; })`);
      const despuesRaiz = await run(`fetch(${JSON.stringify(BASE + 'foto.jpg')}).then(function (r) { return r.status; })`);
      ok(raiz === 404 && despuesRaiz === 200, 'M10: pedir «/» da 404 y el servidor sigue vivo', { raiz, despuesRaiz });

      // M6 · sin cuota para guardar el registro no se borran los archivos; se borran cuando por fin se guarda
      await reiniciarCuenta();
      await descargar(BASE + 'foto.jpg');
      const m6 = await run('Descargas.lista()[0]');
      await run(`(function () { var o = Storage.prototype.setItem; window.__setItem = o; Storage.prototype.setItem = function (k, v) { if (/ambiente\.descargas/.test(k)) throw new Error('QuotaExceededError'); return o.apply(this, arguments); }; })()`);
      await run(`Descargas.borrar(${JSON.stringify(m6.id)})`);
      await wait(300);
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).indexOf(m6.nombre) >= 0, 'M6: sin cuota para guardar el registro el archivo NO se borra', await run('__mock.fs()'));
      await run(`Storage.prototype.setItem = window.__setItem`);
      await run(`Descargas.alternarFavorita('x://nada'); Descargas.alternarFavorita('x://nada')`);   // un guardado que sí sale
      await wait(300);
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).indexOf(m6.nombre) < 0, 'M6: cuando por fin se guarda, el archivo se borra', await run('__mock.fs()'));
      r = await descargar(BASE + 'indice-largo.json');
      ok(r.ok && r.indice === 1, 'M6: una dirección de índice de 600 caracteres se salta', r);

      // I4 / N2 · restos de un apagón (dl-* sin registrar y de más de un día) se borran al arrancar; lo joven, lo ajeno y lo que no tiene hora no
      if (modo === 'tv') {
        await reiniciarCuenta();
        await descargar(BASE + 'foto.jpg');
        // El barrido decide al arrancar: se reinicia la página con el registro ya guardado (y archivos nuevos en la carpeta simulada).
        await c.send('Page.reload', { ignoreCache: true });
        await wait(1800);
        await run(`(function(){ var o = HTMLVideoElement.prototype.canPlayType; window.__sinH264 = false; HTMLVideoElement.prototype.canPlayType = function (t) { return window.__sinH264 ? '' : 'probably'; }; })()`);
        const dl = (dias, k) => 'dl-' + (Date.now() - dias * 86400000).toString(36) + 'zz-' + k + '.jpg';
        const viejo0 = dl(3, 0), viejo1 = dl(5, 1), joven = dl(0, 2);
        // R6: una obra registrada de hace días que perdió solo el campo `nombre`: su archivo (visible en la `uri`) no es huérfano
        const registrado = dl(4, 9);
        await run(`(function () { var it = Descargas.lista()[0]; it.nombre = ''; it.uri = 'file:///opt/usr/home/owner/apps_rw/AmbFrame01/data/' + ${JSON.stringify(registrado)}; })()`);
        await run(`__mock.sembrar(${JSON.stringify(registrado)}, 3000); __mock.sembrar(${JSON.stringify(viejo0)}, 3000000); __mock.sembrar(${JSON.stringify(viejo1)}, 1000000); __mock.sembrar(${JSON.stringify(joven)}, 2000); __mock.sembrar('dl-sin-hora-0.jpg', 2000); __mock.sembrar('otra-cosa.dat', 500)`);
        await run('Descargas.barrerHuerfanos()');
        await wait(400);
        const fsB = Object.keys(await run('__mock.fs()')), reg = registrado;
        ok(fsB.indexOf(viejo0) < 0 && fsB.indexOf(viejo1) < 0 && fsB.indexOf(reg) >= 0 && fsB.indexOf(joven) >= 0 && fsB.indexOf('dl-sin-hora-0.jpg') >= 0 && fsB.indexOf('otra-cosa.dat') >= 0,
          'I4/N2: se borran los dl-* sin registrar de más de un día; se quedan lo registrado, lo de hoy, lo que no tiene hora y lo ajeno', fsB);
        await run(`Descargas.lista()[0].nombre = ${JSON.stringify(registrado)}`);   // (se devuelve el campo para que el borrado posterior encuentre su archivo)
        await run(`['${joven}', 'dl-sin-hora-0.jpg', 'otra-cosa.dat'].forEach(function (n) { tizen.filesystem.deleteFile('wgt-private/' + n, function () {}, function () {}); })`);

        // 1.12.1: un archivo viejo que el registro ya no conoce, pero que usa un ambiente, no es huérfano
        const enAlbum = dl(6, 3), suelto = dl(6, 4);
        await run(`__mock.sembrar(${JSON.stringify(enAlbum)}, 4000); __mock.sembrar(${JSON.stringify(suelto)}, 4000)`);
        await run(`Descargas.conectar({ albumes: function () { var r = {}; r['file:///opt/usr/apps/x/data/' + ${JSON.stringify(enAlbum)}] = 1; return r; }, enPantalla: function () { return ''; }, ocupada: function () { return false; } })`);
        await run('Descargas.barrerHuerfanos()');
        await wait(400);
        const fsC = Object.keys(await run('__mock.fs()'));
        ok(fsC.indexOf(enAlbum) >= 0 && fsC.indexOf(suelto) < 0, '1.12.1: el barrido no borra un archivo que usa un ambiente; el que no usa nadie, sí', fsC);
        await run(`Descargas.conectar({ albumes: function () { throw new Error('x'); } }); __mock.sembrar(${JSON.stringify(suelto)}, 4000); Descargas.barrerHuerfanos()`);
        await wait(400);
        ok(Object.keys(await run('__mock.fs()')).indexOf(suelto) >= 0, '1.12.1: si no se puede saber qué usan los ambientes, no se barre nada');
        // (se quitan los archivos de estas dos pruebas y se devuelve el conector de las que siguen)
        await run(`['${enAlbum}', '${suelto}'].forEach(function (n) { tizen.filesystem.deleteFile('wgt-private/' + n, function () {}, function () {}); })`);
        await run(`Descargas.conectar({ albumes: function () { if (window.__albumesFalla) throw new Error('sin álbumes'); return window.__albumes; },
          enPantalla: function () { return window.__pantalla; }, ocupada: function () { return window.__ocupada; },
          reemplazar: function (a, b) { (window.__reemplazos = window.__reemplazos || []).push([a, b.uri]); } })`);
      }

      // ---- Segunda revisión de Opus ----
      // N1 · elegir una rotativa no adopta ni poda obras de OTRAS colecciones ni descargas sueltas
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-a.json');   // «A» entera: 8 obras
      for (const n of [1, 2, 3]) await descargar(BASE + `foto.jpg?s=q&n=${n}`);   // 3 sueltas que también están en «Mezcla»
      r = await iniciarYEsperar(BASE + 'mezcla.json', { rotativa: 6 });
      const fa = await fuenteDe(BASE + 'rot-a.json');
      const deA = await run(`Descargas.lista('foto').filter(function (x) { return x.fuente === ${JSON.stringify(fa && fa.id)}; })`);
      ok(r.ok && deA.length === 8 && deA.every((x) => !x.rotativa), 'N1: la colección entera comparte 8 obras con la rotativa y las conserva TODAS, sin rotar', { r, deA: deA.length });
      ok((await run('Descargas.lista("foto").length')) === 14, 'N1: A (8) + 3 sueltas + 3 nuevas de la rotativa = 14; no se podó nada ajeno', await run('Descargas.lista("foto").length'));
      ok((await run('Descargas.lista("foto").filter(function (x) { return !x.fuente || x.fuente !== Descargas.rotativas()[0]; }).every(function (x) { return !x.rotativa; })')), 'N1: las obras de otras direcciones y las sueltas no se marcan como rotativas');
      rr = await rotar(await run('Descargas.rotativas()[0]'), { k: 3 });
      ok((await run('Descargas.lista("foto").filter(function (x) { return x.fuente === ' + JSON.stringify(fa && fa.id) + '; }).length')) === 8, 'N1: tras una renovación a A tampoco le falta ninguna', rr);

      // N6 · «Borrar lo descargado» de una colección no se lleva las obras que comparte con otra
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-a.json');
      await iniciarYEsperar(BASE + 'comparte.json');   // comparte 2 obras con A
      const fb = await fuenteDe(BASE + 'comparte.json');
      await run(`Descargas.borrarDeFuente(${JSON.stringify(fb.id)})`);
      ok((await run('Descargas.lista("foto").length')) === 8, 'N6: «Borrar lo descargado» de B solo quita lo suyo (queda A con sus 8)', await run('Descargas.lista("foto").length'));
      // … y volver a elegir «Guardar 12» en una que ya rotaba y cancelar no la deja de rotar
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-lenta.json', { rotativa: 6 });
      await run(`Descargas.iniciar(${JSON.stringify(BASE + 'rot-lenta.json')}, { rotativa: 12 })`);
      for (let t = 0; t < 200; t++) { const j = await run('Descargas.trabajo()'); if (j && j.n >= 1 && j.fase !== 'conectando' || !(await run('Descargas.enCurso()'))) break; await wait(10); }
      await run('Descargas.cancelar()');
      await sinTrabajos();
      ok((await run('Descargas.rotativas().length')) === 1, 'N6: si ya rotaba, cancelar otra elección de «Guardar 12» no la detiene', await fuenteDe(BASE + 'rot-lenta.json'));

      // N3 · volver a bajar una foto suelta con ★ la deja como está
      await reiniciarCuenta();
      await descargar(BASE + 'foto.jpg');
      const suelta = await run('Descargas.lista()[0]');
      await run(`Descargas.alternarFavorita(${JSON.stringify(suelta.uri)})`);
      r = await descargar(BASE + 'foto.jpg');
      ok(r && r.ok && r.n === 1 && (await run('Descargas.lista().length')) === 1 && (await run('Descargas.lista()[0].uri')) === suelta.uri && (await run(`Descargas.esFavorita(${JSON.stringify(suelta.uri)})`)),
        'N3: la misma foto suelta otra vez: se da por guardada, misma dirección de archivo y su ★ intacta', r);

      // N8 · lo que se rechaza al validar (HEVC, sin `type`) tampoco se vuelve a pedir
      await reiniciarCuenta();
      r = await iniciarYEsperar(BASE + 'hevc.json', { rotativa: 6 });
      const fh = await fuenteDe(BASE + 'hevc.json');
      ok(r.ok && (await run('Descargas.lista().length')) === 4 && fh && fh.rot && Object.keys(fh.rot.mal || {}).length === 2, 'N8: los 2 videos HEVC sin `type` (rechazados al validar) quedan descartados', fh && fh.rot && fh.rot.mal);

      // N5 · con poco espacio libre, N se calcula con el último cupo medido (solo la TV informa su espacio)
      if (modo === 'tv') {
        await reiniciarCuenta();
        await iniciarYEsperar(BASE + 'rot-a.json', { rotativa: 12 });
        const idN5 = await run('Descargas.rotativas()[0]');
        const medir = () => run('new Promise(function (ok) { Descargas.espacioLibre(ok); })');
        await medir();
        const conEspacio = await run(`Descargas.obrasEfectivas(12, ${JSON.stringify(idN5)})`);
        await run('__mock.libre(64 * 1048576)');
        await medir();
        const conPoco = await run(`Descargas.obrasEfectivas(12, ${JSON.stringify(idN5)})`);
        await run('__mock.libre(285 * 1048576)');
        await medir();
        ok(conEspacio === 12 && conPoco === 11, 'N5: con 64 MB libres caben 11 de 12 (cupo dinámico de 4 MB: 64 − 60), con espacio caben las 12', { conEspacio, conPoco });
      }

      // M8 (resto) · «Renovar ahora» de una colección mientras corre la silenciosa de OTRA: se ve esa y, al acabar, sigue la pedida
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-a.json', { rotativa: 6 });
      await iniciarYEsperar(BASE + 'rot-b.json', { rotativa: 6 });
      const idsM8 = await run('Descargas.rotativas()');   // [B, A] (la última primero)
      const m8 = await run(`(function () { window.__rM8 = null; Descargas.renovar(${JSON.stringify(idsM8[1])}, { k: 2 });
        var e = Descargas.renovar(${JSON.stringify(idsM8[0])}, { visible: true, k: 2 }, function (r) { window.__rM8 = JSON.parse(JSON.stringify(r)); }); return { e: e, visible: !!Descargas.trabajo() }; })()`);
      await sinTrabajos(20000);
      await wait(400);
      await sinTrabajos(20000);
      ok(m8.e === null && m8.visible && (await run('window.__rM8')) && (await run('window.__rM8.ok')) && (await run('window.__rM8.n')) === 2, 'M8: la renovación pedida de la otra colección no se pierde: se hace al terminar la que corría', { m8, r: await run('window.__rM8') });

      // ---- Tercera revisión de Opus ----
      // R1 · una página HTML pasajera no veta obras buenas para siempre
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-r.json', { rotativa: 12 });
      const idR1 = await run('Descargas.rotativas()[0]');
      await run(`fetch(${JSON.stringify(BASE + '__html/1')})`);
      for (let k = 0; k < 4; k++) rr = await rotar(idR1, { k: 3 });
      await run(`fetch(${JSON.stringify(BASE + '__html/0')})`);
      let fr1 = await fuenteDe(BASE + 'rot-r.json');
      ok(!rr.ok && Object.keys(fr1.rot.mal || {}).length === 0, 'R1: con HTML en todas las obras durante 4 renovaciones no se veta ninguna', { mal: Object.keys(fr1.rot.mal || {}).length, rr: rr.error });
      rr = await rotar(idR1, { k: 3 });
      ok(rr.ok && rr.n === 3, 'R1: con el servidor recuperado, la siguiente renovación trae obras', rr);
      // … y la red de seguridad: si lo que falta está todo vetado, se olvidan los vetos (una vez por semana como mucho)
      const vetarTodo = (malVaciado) => run(`(function () { var f = Descargas.fuentes().filter(function (x) { return x.rot; })[0]; f.rot.mal = {};
        f.rot.lista.forEach(function (e) { if (!Descargas.lista().some(function (x) { return x.url === e.url; })) f.rot.mal[e.url] = 1; }); f.rot.malVaciado = ${malVaciado}; })()`);
      await vetarTodo(0);
      rr = await rotar(idR1, { k: 3 });
      ok(rr.ok && rr.n === 3, 'R1: con todo vetado se vacían los vetos y se vuelve a intentar', rr);
      await vetarTodo('Date.now()');
      rr = await rotar(idR1, { k: 3 });
      ok(rr.ok && rr.n === 0, 'R1: pero no más de una vez por semana', rr);
      // un archivo vacío (0 bytes) tampoco veta
      await reiniciarCuenta();
      r = await iniciarYEsperar(BASE + 'rot-vacia.json', { rotativa: 6 });
      const fv = await fuenteDe(BASE + 'rot-vacia.json');
      ok(r.ok && r.fallos === 2 && fv && Object.keys(fv.rot.mal || {}).length === 0 && (await run('Descargas.lista().length')) === 4, 'R1: 2 archivos vacíos fallan pero no quedan vetados', { r, mal: fv && fv.rot.mal });

      // R2 · la cifra que se confirma es el tope de lo que se borra (el cálculo cambia al contar lo adoptado como rotativo)
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-e.json', { rotativa: 12 });
      await iniciarYEsperar(BASE + 'rot-f.json', { rotativa: 12 });
      await iniciarYEsperar(BASE + 'winter-36.json');
      await run(`Descargas.lista('foto').filter(function (x) { return /s=w/.test(x.url); }).forEach(function (x) { x.bytes = 1153434; })`);   // 1,1 MB por obra
      const idsW = await run(`Descargas.lista('foto').filter(function (x) { return /s=w/.test(x.url); }).map(function (x) { return x.id; })`);
      const borradasDe = (ids) => run(`${JSON.stringify(ids)}.filter(function (id) { return !Descargas.buscar(id); }).length`);
      const anunciado = await run(`Descargas.sobrantes(${JSON.stringify(BASE + 'winter-36.json')}, 12)`);
      await iniciarYEsperar(BASE + 'winter-36.json', { rotativa: 12, borrarMax: anunciado });
      const borradas = await borradasDe(idsW);
      ok(anunciado > 0 && borradas <= anunciado, 'R2: la confirmación anunció ' + anunciado + ' y se borraron ' + borradas + ' (nunca más de lo anunciado)', { anunciado, borradas });
      // sin el tope (como antes) la operación sí borra más que lo anunciado con esos tamaños
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-e.json', { rotativa: 12 });
      await iniciarYEsperar(BASE + 'rot-f.json', { rotativa: 12 });
      await iniciarYEsperar(BASE + 'winter-36.json');
      await run(`Descargas.lista('foto').filter(function (x) { return /s=w/.test(x.url); }).forEach(function (x) { x.bytes = 1153434; })`);
      const idsW2 = await run(`Descargas.lista('foto').filter(function (x) { return /s=w/.test(x.url); }).map(function (x) { return x.id; })`);
      const anunciado2 = await run(`Descargas.sobrantes(${JSON.stringify(BASE + 'winter-36.json')}, 12)`);
      await iniciarYEsperar(BASE + 'winter-36.json', { rotativa: 12 });
      const borradas2 = await borradasDe(idsW2);
      ok(borradas2 > anunciado2, 'R2 (control): sin pasar el tope, la misma operación borra más de lo anunciado (' + borradas2 + ' > ' + anunciado2 + ')', { anunciado2, borradas2 });

      // R3 · cancelar «Guardar todo» de una rotativa devuelve la marca rotativa a lo que ya rotaba
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-lenta12.json', { rotativa: 6 });
      const enDisco3 = await run(`Descargas.lista('foto').map(function (x) { return x.titulo; })`);
      let ultimaFuera = 0;
      for (let i = 1; i <= 12; i++) if (enDisco3.indexOf('SLOW ' + i) < 0) ultimaFuera = i;
      await run(`Descargas.iniciar(${JSON.stringify(BASE + 'rot-lenta12.json')})`);
      for (let t = 0; t < 600; t++) { const j = await run('Descargas.trabajo()'); if (!j || (j.actual === 'SLOW ' + ultimaFuera && j.fase === 'descargando')) break; await wait(5); }
      await run('Descargas.cancelar()');
      await sinTrabajos();
      ok((await run('Descargas.lista("foto").length')) <= 6 && (await run('Descargas.lista("foto").every(function (x) { return x.rotativa; })')) && (await run('Descargas.rotativas().length')) === 1,
        'R3: tras cancelar «Guardar todo» siguen rotando las mismas (no quedan fijas de más)', { n: await run('Descargas.lista("foto").length'), rotan: await run('Descargas.lista("foto").filter(function (x) { return x.rotativa; }).length') });

      // R4 · si todas las obras ya están guardadas por otra dirección, se dice eso
      await reiniciarCuenta();
      await iniciarYEsperar(BASE + 'rot-a.json');
      r = await iniciarYEsperar(BASE + 'repite-a.json', { rotativa: 6 });
      ok(!r.ok && r.error && r.error.error === 'yaEstan' && (await run('Descargas.rotativas().length')) === 0 && (await run('Descargas.lista("foto").length')) === 8, 'R4: «ya están guardadas con otra dirección» (no «sin fotos») y no se crea una rotativa vacía', r);

      // R5 · «Descargar de nuevo» repara una obra cuyo archivo se perdió: la ★ y el álbum pasan a la nueva
      if (modo === 'tv') {
        await reiniciarCuenta();
        await run(`Descargas.conectar({ albumes: function () { return {}; }, enPantalla: function () { return ''; }, ocupada: function () { return false; },
          reemplazar: function (a, b) { (window.__reemplazos = window.__reemplazos || []).push([a, b.uri, b.id === Descargas.lista()[0].id]); } })`);
        await descargar(BASE + 'foto.jpg');
        const it0 = await run('Descargas.lista()[0]');
        await run(`Descargas.alternarFavorita(${JSON.stringify(it0.uri)}); window.__reemplazos = []; tizen.filesystem.deleteFile('wgt-private/${it0.nombre}', function () {}, function () {})`);
        await wait(150);
        r = await descargar(BASE + 'foto.jpg');
        const it1 = await run('Descargas.lista()[0]');
        const rem = await run('window.__reemplazos');
        ok(r && r.ok && r.n === 1 && !r.yaEstaba && (await run('Descargas.lista().length')) === 1 && it1.uri !== it0.uri && Object.keys(await run('__mock.fs()')).indexOf(it1.nombre) >= 0
          && (await run(`Descargas.esFavorita(${JSON.stringify(it1.uri)})`)) && !(await run(`Descargas.esFavorita(${JSON.stringify(it0.uri)})`)) && rem.length === 1 && rem[0][0] === it0.uri && rem[0][1] === it1.uri && rem[0][2] === true,
          'R5: con el archivo perdido se baja de nuevo; la ★ pasa a la nueva dirección y el álbum recibe el cambio', { r, rem });
        r = await descargar(BASE + 'foto.jpg');
        ok(r && r.ok && r.yaEstaba, 'R5: y con el archivo en su sitio, vuelve a darse por guardada', r);
      }

      // ---- Las fotos se reducen al tamaño de la pantalla al guardarse ----
      await run('__vaciar()');
      const dimensionesDe = (expr) => run(`new Promise(function (ok) { var b = ${expr}; if (!b) { ok(null); return; } var u = URL.createObjectURL(b), i = new Image();
        i.onload = function () { ok({ w: i.naturalWidth, h: i.naturalHeight, tipo: b.type, bytes: b.size }); URL.revokeObjectURL(u); }; i.onerror = function () { ok(null); }; i.src = u; })`);
      const archivoDe = (it) => modo === 'tv' ? dimensionesDe(`window.__mock.blob(${JSON.stringify(it.nombre)})`) : dimensionesDe(`Descargas.reducida(${JSON.stringify(it.id)})`);
      r = await descargar(BASE + 'grande.jpg');
      let g = (await run('JSON.parse(JSON.stringify(Descargas.lista("foto")))')).filter((x) => /grande/.test(x.titulo))[0];
      ok(r.ok && g && g.antes && g.antes.w === 4800 && g.antes.h === 3200 && g.antes.bytes === tamGrande, 'foto grande: guarda el tamaño original en «antes»', g);
      ok(g && g.w === 1920 && g.h === 1280 && g.formato === 'jpg', 'foto de 4800×3200 → 1920×1280 (cubre la pantalla sin agrandar)', g && { w: g.w, h: g.h, formato: g.formato });
      ok(g && g.bytes < tamGrande / 3, 'pesa mucho menos (' + (tamGrande / 1048576).toFixed(1) + ' MB → ' + (g ? (g.bytes / 1048576).toFixed(2) : '?') + ' MB)', g && g.bytes);
      let fd = g && await archivoDe(g);
      ok(fd && fd.w === 1920 && fd.h === 1280 && fd.tipo === 'image/jpeg' && fd.bytes === g.bytes, modo === 'tv' ? 'el archivo guardado mide 1920×1280 y es JPEG' : 'el Blob reducido mide 1920×1280 y es JPEG', fd);
      ok(r.reducidas && r.reducidas.n === 1 && r.reducidas.antes === tamGrande && r.reducidas.despues === g.bytes, 'el resultado informa «antes → después»', r.reducidas);
      if (modo === 'tv') {
        // Lo que hace la autoprueba en la TV: abrir el archivo guardado por su dirección file:// y mirar sus medidas. El simulador imita la caché
        // del navegador por dirección: si el reducido compartiera dirección con el original que se abrió para reducirlo, saldría el original.
        const porImagen = await run(`new Promise(function (ok) { var i = new Image(); i.onload = function () { ok({ w: i.naturalWidth, h: i.naturalHeight }); }; i.onerror = function () { ok(null); }; i.src = ${JSON.stringify(g.uri)}; })`);
        ok(porImagen && porImagen.w === 1920 && porImagen.h === 1280, 'TV: abrir el archivo guardado por su dirección da 1920×1280, no el original de 4800×3200', porImagen);
        ok(/-r\.jpg$/.test(g.nombre) && g.uri.indexOf(g.nombre) > 0, 'TV: el reducido tiene su propio nombre (otra dirección file://), distinto del original', g.nombre);
      }
      if (modo === 'tv') {
        const fsNom = await run('Object.keys(window.__mock.fs())');
        ok(fsNom.length === 1 && fsNom[0] === g.nombre && /\.jpg$/.test(fsNom[0]), 'solo queda el archivo reducido (sin original ni temporal)', fsNom);
        ok(/^file:\/\/.*\.jpg$/.test(g.uri), 'la foto se muestra desde el archivo reducido', g.uri);
      }
      r = await descargar(BASE + 'vertical.jpg');
      g = (await run('JSON.parse(JSON.stringify(Descargas.lista("foto")))')).filter((x) => /vertical/.test(x.titulo))[0];
      ok(g && g.w === 1920 && g.h === 2880, 'una vertical de 2000×3000 conserva su largo: 1920×2880', g && { w: g.w, h: g.h, antes: g.antes });
      r = await descargar(BASE + 'grande-alfa.png');
      g = (await run('JSON.parse(JSON.stringify(Descargas.lista("foto")))')).filter((x) => /alfa/.test(x.titulo))[0];
      ok(g && !g.antes && g.w === 3000 && g.h === 2000 && g.formato === 'png' && g.bytes === tamAlfa, 'PNG con transparencia: no se toca', g);
      if (tipoPng === 2) {
        r = await descargar(BASE + 'grande-rgb.png');
        g = (await run('JSON.parse(JSON.stringify(Descargas.lista("foto")))')).filter((x) => /rgb/.test(x.titulo))[0];
        ok(g && g.antes && g.w === 1920 && g.h === 1280 && g.formato === 'jpg', 'PNG sin transparencia: se reduce a JPEG', g);
      }
      r = await descargar(BASE + 'foto.jpg');
      g = (await run('JSON.parse(JSON.stringify(Descargas.lista("foto")))')).filter((x) => /^foto$/.test(x.titulo))[0];
      ok(g && !g.antes && g.w === 320 && g.h === 180 && g.formato === 'jpg', 'una foto que ya cabe (320×180) no se toca', g);
      r = await descargar(BASE + 'anim.webp');
      g = (await run('JSON.parse(JSON.stringify(Descargas.lista("animado")))'))[0];
      ok(g && !g.antes && g.formato === 'webp-anim', 'un WebP animado no se toca', g);
      await run('__vaciar()');
      if (modo === 'tv') ok(Object.keys(await run('window.__mock.fs()')).length === 0, 'al borrar no queda ningún archivo en la TV simulada');
      await descargar(BASE + 'coleccion.json');   // vuelve el estado que esperan las pruebas siguientes


      // ---- Cancelar a mitad ----
      const antes = await run('Descargas.lista().length');
      await run(`Descargas.iniciar(${JSON.stringify(BASE + 'lento.png')})`);
      for (let k = 0; k < 40 && (await run('Descargas.trabajo() && Descargas.trabajo().fase')) !== 'descargando'; k++) await wait(100);
      const j = await run('JSON.parse(JSON.stringify(Descargas.trabajo()))');
      ok(j && j.fase === 'descargando', 'hay una descarga en curso', j);
      await run('Descargas.cancelar()');
      await esperarFin();
      r = await run('JSON.parse(JSON.stringify(Descargas.resultado()))');
      ok(!r.ok && r.error.error === 'cancelada', 'se cancela a mitad', r);
      ok((await run('Descargas.lista().length')) === antes, 'lo cancelado no se registra');
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).length === antes, 'lo cancelado no deja archivos', await run('__mock.fs()'));

      // ---- Espacio ----
      if (modo === 'tv') {
        await run('__mock.libre(30 * 1048576)'); // menos que la reserva
        r = await descargar(BASE + 'foto.webp');
        ok(!r.ok && r.error.error === 'espacio', 'no empieza si no cabe', r);
        ok(!(await run('__mock.registro()')).some((x, i, a) => x === 'start dl-' + 'x'), 'no se inició la descarga');
        await run('__mock.libre(285 * 1048576)');
      }

      // ---- Borrar ----
      const id0 = (await run('Descargas.lista()[0].id'));
      await run(`Descargas.borrar(${JSON.stringify(id0)})`);
      ok((await run('Descargas.buscar(' + JSON.stringify(id0) + ')')) === null, 'borra una descarga');
      await run('__vaciar()');
      ok((await run('Descargas.lista().length')) === 0, 'borra todo');
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).length === 0, 'el borrado libera los archivos', await run('__mock.fs()'));

      // ---- I5 · un registro dañado no impide cargar el módulo ni bloquea una descarga ----
      await run(`(function () {
        localStorage.setItem('ambiente.descargas', '[null]');
        localStorage.setItem('ambiente.fuentesDescarga', JSON.stringify([null,
          { id: 'x1', url: 'https://ejemplo.org/x.json', titulo: 'Sin lista', rot: { n: 12 } },
          { id: 'x2', url: 'https://ejemplo.org/y.json', titulo: 'Orden roto', rot: { n: 12, lista: [{ url: 'https://ejemplo.org/a.jpg' }], orden: 'no', pos: 'no' } }]));
      })()`);
      await c.send('Page.reload', { ignoreCache: true });
      await wait(1800);
      ok(await run(`!!window.Descargas && Descargas.lista().length === 0 && Descargas.fuentes().length === 2`), 'I5: con las descargas = [null] el módulo carga igual y descarta lo que no sirve', await run('typeof window.Descargas'));
      const fx = await run(`JSON.parse(JSON.stringify(Descargas.fuentes()))`);
      ok(!fx.filter((f) => f.id === 'x1')[0].rot && fx.filter((f) => f.id === 'x2')[0].rot && fx.filter((f) => f.id === 'x2')[0].rot.orden.length === 1, 'I5: una rotativa sin lista pierde solo su `rot`; la de orden roto se arregla', fx);
      ok(await run(`Descargas.diagnostico().rotativas.length === 1 && Descargas.renovar('x1', {}).error === 'sinRotativa'`), 'I5: el diagnóstico y «renovar» no lanzan con ese registro');
      r = await descargar(BASE + 'foto.png');
      ok(r && r.ok && r.n === 1, 'I5: una descarga manual no queda bloqueada', r);
      if (modo === 'tv') {
        await run(`__mock.sembrar('dl-resto-9.jpg', 1000)`);
        await run('Descargas.barrerHuerfanos()');
        await wait(300);
        ok(Object.keys(await run('__mock.fs()')).indexOf('dl-resto-9.jpg') >= 0, 'I4: con el registro dañado no se barre ningún archivo (podrían ser de las entradas dañadas)');
      }
      await run('localStorage.clear()');

      // ---- N2 · con el registro cortado, ausente o vacío el barrido no borra nada ----
      if (modo === 'tv') {
        const viejoR = 'dl-' + (Date.now() - 4 * 86400000).toString(36) + 'zz-0.jpg';
        const caso = async (nombre, preparar) => {
          await run(preparar);
          await c.send('Page.reload', { ignoreCache: true });
          await wait(1800);
          await run(`__mock.sembrar(${JSON.stringify(viejoR)}, 5000)`);
          await run('Descargas.barrerHuerfanos()');
          await wait(300);
          ok(Object.keys(await run('__mock.fs()')).indexOf(viejoR) >= 0, 'N2: ' + nombre + ': el barrido no borra los dl-*', Object.keys(await run('__mock.fs()')));
        };
        await caso('registro cortado a mitad (JSON roto)', `localStorage.setItem('ambiente.descargas', '[{"id":"a'); localStorage.setItem('ambiente.fuentesDescarga', '[]')`);
        await caso('clave de descargas ausente', `localStorage.clear(); localStorage.setItem('ambiente.fuentesDescarga', '[]')`);
        await caso('registro válido pero vacío, con archivos de la app', `localStorage.setItem('ambiente.descargas', '[]'); localStorage.setItem('ambiente.fuentesDescarga', '[]')`);
        await run('localStorage.clear()');

        // 1.12.1: con la app de verdad, al bajar de nuevo una obra cuyo archivo se perdió el ambiente cambia uri y dl juntos
        await c.send('Page.reload', { ignoreCache: true });
        await wait(1800);
        await descargar(BASE + 'foto.jpg');
        const a0 = await run('Descargas.lista("foto")[0]');
        const idR = await run(`App.crearAmbiente({ nombre: 'Reemplazo', uri: '', modo: 'pantalla', paspartu: 'blanco', items: [${JSON.stringify({ uri: a0.uri, tipo: 'imagen', titulo: a0.titulo, dl: a0.id })}] })`);
        await run(`tizen.filesystem.deleteFile('wgt-private/${a0.nombre}', function () {}, function () {})`);
        await wait(150);
        await descargar(BASE + 'foto.jpg');
        const a1 = await run('Descargas.lista("foto")[0]');
        const it = await run(`App.misAmbientes().filter(function (a) { return a.id === ${JSON.stringify(idR)}; })[0].items[0]`);
        ok(a1.id !== a0.id && it.uri === a1.uri && it.dl === a1.id && it.url === a1.url, '1.12.1: el ambiente pasa a la descarga nueva con su uri, su dl y su url', { antes: a0.id, it });
        await run(`App.borrarAmbiente(${JSON.stringify(idR)}); __vaciar(); localStorage.clear()`);
      }
    }

    // ---------- Pantalla y menú (en modo PC) ----------
    console.log('\n=== Menú y pantalla ===');
    await c.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: idMock });
    await c.send('Page.navigate', { url: `http://127.0.0.1:${PUERTO_APP}/` });
    await wait(1200);
    await run(`localStorage.clear(); localStorage.setItem('ambiente.idioma', '"es"'); localStorage.setItem('ambiente.escena', '"aurora"')`);
    await c.send('Page.reload', { ignoreCache: true });
    await wait(1500);
    await run(`(function(){ HTMLVideoElement.prototype.canPlayType = function () { return 'probably'; }; })()`);
    const filas = () => run(`[].slice.call(document.querySelectorAll('#menu-lista li')).map(function (li) { return li.textContent; })`);
    const titulo = () => run(`(document.querySelector('#menu-titulo .tit') || document.getElementById('menu-titulo')).textContent`);
    const irA = async (texto) => {
      for (let k = 0; k < 40; k++) {
        const f = await run(`(function(){ var l=[].slice.call(document.querySelectorAll('#menu-lista li')); var cur=l.findIndex(function(li){return li.className.indexOf('foco')>=0;}); var obj=l.findIndex(function(li){return li.textContent.indexOf(${JSON.stringify(texto)})===0;}); return [cur,obj]; })()`);
        if (f[1] < 0) return false;
        if (f[0] === f[1]) return true;
        await tecla(f[0] < f[1] ? 40 : 38);
      }
      return false;
    };
    await run(`__vaciar()`);
    await run(`Menu.cerrar(); Menu.abrir()`);
    await wait(200);
    ok(await irA('Ambientes'), 'menú: Ambientes'); await tecla(13); await wait(150);
    ok(await irA('Descargar contenido'), 'Ambientes → Descargar contenido'); await tecla(13); await wait(150);
    ok((await titulo()) === 'Descargar contenido', 'se abre el nivel');
    let f = await filas();
    ok(f.some((x) => x.indexOf('¿Qué puedo descargar') === 0), 'tiene la ayuda', f);
    ok(await irA('¿Qué puedo descargar'), 'ayuda'); await tecla(13); await wait(150);
    f = (await filas()).join(' | ');
    ok(/GitHub/.test(f) && /Internet Archive/.test(f) && /Cloudflare R2/.test(f) && /JPG, PNG y WebP/.test(f) && /Lottie/.test(f) && /H\.264/.test(f) && /Drive/.test(f) && /código/.test(f), 'la ayuda explica fuentes, formatos, Drive y seguridad', f);
    await tecla(37); await wait(100);
    // escribir la dirección y descargar con OK en el campo
    await run(`(function(){ var i = document.getElementById('buscar'); i.focus(); i.value = ${JSON.stringify(BASE + 'foto.jpg')}; })()`);
    await tecla(13);
    for (let t = 0; t < 100 && (await run('!!Descargas.trabajo()') || (await run('!Descargas.resultado()'))); t++) await wait(100);
    await wait(300);
    f = (await filas()).join(' | ');
    ok(/Descargado: 1 elemento/.test(f) && /Arte → Mis fotos/.test(f), 'descargar desde el campo muestra el resultado y el destino', f);
    ok(/foto/.test(await run('Descargas.lista()[0].titulo')), 'foto descargada');
    // una foto grande: el resultado dice que se redujo y de cuánto a cuánto
    await run(`(function(){ var i = document.getElementById('buscar'); i.focus(); i.value = ${JSON.stringify(BASE + 'grande.jpg')}; })()`);
    await tecla(13);
    for (let t = 0; t < 150 && (await run('!!Descargas.trabajo()') || (await run('!Descargas.resultado()'))); t++) await wait(100);
    await wait(400);
    f = (await filas()).join(' | ');
    ok(/1 foto reducida al tamaño de la pantalla/.test(f) && /MB → |KB → /.test(f), 'el resultado muestra «foto reducida» y el peso antes → después', f);
    // los tamaños se escriben en el idioma: francés «1,5 Mo → 288 Ko» (coma decimal, espacio insecable); inglés con punto
    await run(`App.setIdioma('fr'); Menu.refrescar()`);
    await wait(300);
    f = (await filas()).join(' | ');
    ok(/\d,\d Mo → \d+ Ko/.test(f), 'en francés el tamaño sale «1,5 Mo → 288 Ko» (coma decimal, Ko/Mo, espacio insecable)', f);
    await run(`App.setIdioma('en'); Menu.refrescar()`);
    await wait(300);
    f = (await filas()).join(' | ');
    ok(/\d\.\d MB → \d+ KB/.test(f), 'en inglés el tamaño sale «1.5 MB → 288 KB» (punto decimal)', f);
    await run(`App.setIdioma('es'); Menu.refrescar()`);
    await wait(300);
    await run(`Menu.cerrar()`);

    // destino automático
    let escenas = await run('JSON.parse(JSON.stringify(App.escenas().map(function (e) { return { id: e.id, nombre: e.nombre, tipo: e.tipo, grupo: e.grupo || null, auto: e.auto || null }; })))');
    const mis = escenas.filter((e) => e.auto === 'descargadas')[0];
    ok(mis && mis.nombre === 'Mis fotos', 'aparece el ambiente «Mis fotos»', escenas.slice(0, 3));
    await descargar(BASE + 'anim.webp'); await descargar(BASE + 'video.mp4'); await descargar(BASE + 'lottie.json');
    escenas = await run('JSON.parse(JSON.stringify(App.escenas().map(function (e) { return { id: e.id, nombre: e.nombre, tipo: e.tipo, grupo: e.grupo || null, dl: !!e.descargado }; })))');
    ok(escenas.some((e) => e.dl && e.tipo === 'video' && e.grupo === 'misvideos'), 'el MP4 va a «Mis videos»', escenas.filter((e) => e.dl));
    ok(escenas.some((e) => e.dl && e.tipo === 'lottie'), 'Lottie es un ambiente propio de animados');
    ok(escenas.some((e) => e.dl && e.tipo === 'fotos'), 'WebP animado es un ambiente propio de animados');
    // Mis fotos se ve con crédito
    await run(`App.setEscena('mis-fotos')`);
    await wait(5000);
    ok(await run(`document.querySelectorAll('.foto.visible').length`) === 1, 'Mis fotos muestra una foto');
    ok(/foto|grande/.test(await run(`document.getElementById('credito-titulo').textContent`)) && await run(`document.getElementById('credito').className.indexOf('visible') >= 0`), 'el crédito de la foto descargada se ve en pantalla', await run(`document.getElementById('credito').textContent`));
    // Lottie dibuja
    const lid = escenas.filter((e) => e.dl && e.tipo === 'lottie')[0].id;
    await run(`App.setEscena(${JSON.stringify(lid)})`);
    await wait(3500);
    const lc = await run(`(function(){ var c = document.querySelector('#lottie-fondo canvas'); if (!c) return null; var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n = 0; for (var i = 3; i < d.length; i += 4) if (d[i]) n++; return { w: c.width, h: c.height, pintados: n }; })()`);
    ok(lc && lc.w === 1920 && lc.pintados > 1000, 'Lottie se dibuja en un canvas de 1920×1080', lc);
    await run(`App.setEscena('aurora')`);
    await wait(300);
    ok((await run(`document.querySelector('#lottie-fondo canvas')`)) === null, 'al salir se libera el canvas de Lottie');

    // Crédito con museo: «Título» y «Artista · Museo · vía Procedencia»; sin museo, como siempre
    for (const caso of [
      { museo: 'Rijksmuseum', esperado: 'Ana · Rijksmuseum · vía Wallside', nombre: 'con museo: «Artista · Museo · vía Procedencia»' },
      { museo: '', esperado: 'Ana · CC0 · Wallside', nombre: 'sin museo: «Artista · Licencia · Procedencia», como hasta ahora' }]) {
      const aid = await run(`App.crearAmbiente({ nombre: 'Crédito', uri: '', modo: 'pantalla', paspartu: 'blanco', items: [{ uri: 'icon.png?cred', tipo: 'imagen', titulo: 'La ronda', autor: 'Ana', licencia: 'CC0', museo: ${JSON.stringify(caso.museo)}, procedencia: 'Wallside' }] })`);
      await run(`App.setEscena(${JSON.stringify(aid)})`);
      await wait(4500);
      const cr = await run(`({ t: document.getElementById('credito-titulo').textContent, a: document.getElementById('credito-autor').textContent, v: document.getElementById('credito').className.indexOf('visible') >= 0 })`);
      ok(cr.t === 'La ronda' && cr.a === caso.esperado && cr.v, 'crédito ' + caso.nombre, cr);
      await run(`App.setEscena('aurora'); App.borrarAmbiente(${JSON.stringify(aid)})`);
    }
    // el panel de información de una obra descargada con museo lo muestra
    {
      const aid = await run(`App.crearAmbiente({ nombre: 'Crédito', uri: '', modo: 'pantalla', paspartu: 'blanco', items: [{ uri: 'icon.png?cred', tipo: 'imagen', titulo: 'La ronda', autor: 'Ana', licencia: 'CC0', museo: 'Rijksmuseum', procedencia: 'Wallside' }] })`);
      await run(`App.setEscena(${JSON.stringify(aid)})`);
      await wait(2500);
      const io = await run(`JSON.parse(JSON.stringify(App.infoObra()))`);
      ok(io && io.museo === 'Rijksmuseum' && io.autor === 'Ana' && io.procedencia === 'Wallside', 'la información de la obra incluye el museo', io);
      await run(`App.setEscena('aurora'); App.borrarAmbiente(${JSON.stringify(aid)})`);
    }

    // Favoritas y álbum con USB y descargadas
    await run(`window.MEDIOS_DEMO = [{ nombre: 'Vacaciones', origen: 'usb', uri: 'file:///usb/v', archivos: [
      { uri: 'icon.png?a', titulo: 'Playa', tipo: 'imagen' }, { uri: 'icon.png?b', titulo: 'Monte', tipo: 'imagen' }] }]`);
    await run(`Menu.cerrar(); Menu.abrir()`);
    await wait(200);
    await irA('Ambientes'); await tecla(13); await wait(150);
    await irA('Mis ambientes'); await tecla(13); await wait(200);
    f = await filas();
    ok(f.some((x) => x.indexOf('Crear álbum') === 0) && f.some((x) => x.indexOf('Administrar fotos') === 0) && !f.some((x) => x.indexOf('Mis fotos') === 0), 'Mis ambientes: Crear álbum y Administrar fotos (no «Mis fotos»)', f);
    await irA('Administrar fotos'); await tecla(13); await wait(1200);
    ok((await titulo()) === 'Administrar fotos', 'nivel Administrar fotos');
    f = (await filas()).join(' | ');
    ok(/Crear álbum/.test(f) && /Favoritas/.test(f) && /Descargadas/.test(f) && /Vacaciones/.test(f), 'Administrar fotos lista álbum, favoritas, descargadas y carpetas del USB', f);
    await irA('Vacaciones'); await tecla(13); await wait(150);
    await irA('Playa'); await tecla(13); await wait(100);   // OK marca la favorita
    ok(await run(`Descargas.esFavorita('icon.png?a')`), 'OK marca una foto del USB como favorita');
    await tecla(37); await wait(100);
    await irA('Descargadas'); await tecla(13); await wait(150);
    const nombreDl = await run('Descargas.lista("foto")[0].titulo');
    await irA(nombreDl); await tecla(13); await wait(100);
    ok(await run(`Descargas.favoritas().length`) === 2, 'también una descargada', await run('Descargas.favoritas()'));
    await tecla(37); await wait(100);
    await irA('Crear álbum'); await tecla(13); await wait(300);
    f = (await filas()).join(' | ');
    // 1.12.1: crear álbum es nombre + grupos (favoritas, descargadas y carpetas), con las favoritas marcadas
    ok(/Continuar2 elegidos/.test(f) && /NombreÁlbum 1/.test(f) && /Favoritas2 \/ 2/.test(f) && /Descargadas1 \/ /.test(f) && /VacacionesUSB1 \/ 2/.test(f), 'Crear álbum: nombre y grupos, con las favoritas elegidas', f);
    await irA('Continuar'); await tecla(13); await wait(150);
    await irA('Pantalla completa'); await tecla(13); await wait(400);
    const albumes = await run(`JSON.parse(JSON.stringify(App.misAmbientes().filter(function (a) { return !a.auto; })))`);
    ok(albumes.length === 1 && albumes[0].items.length === 2 && albumes[0].items.some((i) => i.dl) && albumes[0].items.some((i) => /usb|icon/.test(i.uri) && !i.dl), 'se crea el álbum con items de las dos procedencias', albumes);
    ok(albumes[0].nombre === 'Álbum 1', 'se llama «Álbum 1»', albumes[0].nombre);
    // un álbum se presenta con los modos existentes y el panel ◀ funciona
    await run(`Menu.cerrar()`);
    await run(`App.setEscena(${JSON.stringify(albumes[0].id)}); App.setAjustes({ modo: 'galeria', orden: 'aleatorio', cadaSeg: 15 })`);
    await wait(1800);
    ok(await run(`document.querySelectorAll('#cuadros .cuadro').length`) >= 1, 'el álbum se presenta como pared de galería');
    await tecla(37); await wait(500);
    ok(await run(`document.body.className.indexOf('panel-abierto') >= 0`), 'el panel ◀ se abre sobre el álbum');
    f = (await filas()).join(' | ');
    ok(/Presentación/.test(f) && /Orden/.test(f) && /Cambiar cada/.test(f) && /Información de la obra/.test(f), 'el panel ofrece presentación, orden, intervalo e información', f);
    await run(`Menu.cerrar()`);
    // un álbum solo del USB, sin USB: no hay errores ni bucles
    const errAntes = await run('App.errores().length');
    const sinUsb = await run(`App.crearAmbiente({ nombre: 'Solo USB', uri: '', items: [{ uri: 'file:///no/esta/a.jpg', tipo: 'imagen' }, { uri: 'file:///no/esta/b.jpg', tipo: 'imagen' }], modo: 'pantalla', paspartu: 'blanco' })`);
    await run(`App.setEscena(${JSON.stringify(sinUsb)})`);
    await wait(1500);
    ok(/USB/.test(await run(`document.getElementById('aviso').textContent`)), 'álbum sin el USB: avisa sin romperse', await run(`document.getElementById('aviso').textContent`));
    ok((await run('App.errores().length')) === errAntes, 'sin errores de JavaScript');
    // borrar desde el menú
    await run(`Menu.cerrar(); Menu.abrir()`); await wait(150);
    await irA('Ambientes'); await tecla(13); await wait(150);
    await irA('Descargar contenido'); await tecla(13); await wait(150);
    await irA('Lo descargado'); await tecla(13); await wait(150);
    f = (await filas()).join(' | ');
    ok(/Animación/.test(f) && /Video/.test(f) && /Foto/.test(f) && /Borrar todo lo descargado/.test(f), 'Lo descargado lista todo con su tipo', f);
    const n0 = await run('Descargas.lista().length'), enAmb = await run('Descargas.conservadas()'), seQuedan = await run(`App.t().seConservan(${enAmb})`);
    ok(enAmb > 0 && n0 > enAmb && (await filas()).some((x) => x === 'Borrar todo lo descargado' + seQuedan), 'la fila dice cuántas obras se conservan', { n0, enAmb });
    await irA('Borrar todo lo descargado'); await tecla(13); await wait(100);
    ok(/Pulsa OK otra vez/.test((await filas()).join('|')), 'borrar pide confirmar');
    await tecla(13); await wait(300);
    ok((await run('Descargas.lista().length')) === enAmb, 'borra lo descargado desde el menú y conserva lo de los ambientes', await run('Descargas.lista().length'));
    await run(`Menu.cerrar(); App.misAmbientes().filter(function (a) { return !a.auto; }).forEach(function (a) { App.borrarAmbiente(a.id); }); __vaciar()`);
    ok((await run('Descargas.lista().length')) === 0, 'sin ambientes que las usen, se borra todo');
    ok(!(await run(`App.escenas().some(function (e) { return e.id === 'mis-fotos'; })`)), '«Mis fotos» desaparece con las fotos');
    // ---- Índice de colecciones y caché rotativa en el menú ----
    await run(`__vaciar(); Menu.cerrar(); Menu.abrir()`);
    await wait(200);
    await irA('Ambientes'); await tecla(13); await wait(150);
    await irA('Descargar contenido'); await tecla(13); await wait(150);
    await run(`(function(){ var i = document.getElementById('buscar'); i.focus(); i.value = ${JSON.stringify(BASE + 'indice.json')}; })()`);
    await tecla(13);
    for (let t = 0; t < 80 && (await titulo()) !== 'Índice de prueba'; t++) await wait(100);
    ok((await titulo()) === 'Índice de prueba', 'al leer un índice se abre su lista de colecciones', await titulo());
    f = await filas();
    ok(/^3 colecciones/.test(f[0]) && /Pruebas/.test(f[0]) && /ejemplo\.org/.test(f[0]), 'cabecera: número de colecciones, fuente y sitio', f[0]);
    ok(f.some((x) => /^Colección de prueba4 obras · horizontal · Cuatro elementos/.test(x)) && f.some((x) => /^Veinte fotos20 obras · vertical · Para la caché rotativa/.test(x)), 'cada colección: título, nº de obras, orientación y descripción', f);
    const larga = f.filter((x) => /^TTTT/.test(x))[0] || '';
    ok(larga && larga.length < 80 && /…/.test(larga), 'un título de 120 caracteres se corta con «…» en la lista', larga);
    ok(f.some((x) => /^Actualizar la lista/.test(x)) && f.some((x) => /^Olvidar esta dirección/.test(x)), 'la lista ofrece Actualizar y Olvidar', f);
    ok(!(await run('!!Descargas.resultado() && !!Descargas.resultado().indice && document.getElementById("menu-lista").textContent.indexOf("Descargado: 0") >= 0')), 'un índice no aparece como «Descargado: 0 elementos»');
    await irA('Veinte fotos'); await tecla(13); await wait(300);
    ok((await titulo()) === 'Veinte fotos', 'elegir una colección abre sus opciones', await titulo());
    f = await filas();
    ok(f.some((x) => /^Guardar 12 y renovar cada día/.test(x) && /caché rotativa/.test(x)) && f.some((x) => /^Guardar las 20/.test(x)) && f.some((x) => /^Rotativa: las obras nuevas/.test(x)), 'opciones: guardar 12 y renovar cada día, o guardar las 20', f);
    // una colección de 4 obras no ofrece rotar (cabe entera)
    await tecla(37); await wait(150);
    await irA('Colección de prueba'); await tecla(13); await wait(300);
    f = await filas();
    ok(!f.some((x) => /renovar cada día/.test(x)) && f.some((x) => /^Guardar las 4/.test(x)), 'una colección de 4 obras solo ofrece guardarlas todas', f);
    await tecla(37); await wait(150);
    await irA('Veinte fotos'); await tecla(13); await wait(300);
    await irA('Guardar 12'); await tecla(13);
    for (let t = 0; t < 150 && (!(await run('Descargas.resultado()')) || (await run('!!Descargas.trabajo()'))); t++) await wait(100);
    await wait(300);
    ok((await titulo()) === 'Descargar contenido', 'al empezar vuelve a «Descargar contenido» para ver el avance', await titulo());
    f = (await filas()).join(' | ');
    ok(/Descargado: 12 elementos/.test(f), 'se guardan 12 de las 20', f);
    ok((await run('Descargas.lista("foto").length')) === 12 && (await run('Descargas.rotativas().length')) === 1, 'queda una colección rotativa con 12 obras');
    ok(/Veinte fotosrotativa · 12 de 20/.test(f.replace(/ \| /g, '')) || /rotativa · 12 de 20/.test(f), 'en «Mis direcciones» sale «rotativa · 12 de 20»', f);
    await irA('Veinte fotos'); await tecla(13); await wait(300);
    f = await filas();
    ok(/^Caché rotativa/.test(f[0]) && /12 de 20/.test(f[0]) && f.some((x) => /^Última renovaciónHoy \d\d:\d\d/.test(x)), 'la dirección muestra el estado y la última renovación', f);
    ok(['Renovar ahora', 'Obras guardadas', 'Dejar de rotar', 'Borrar y dejar de rotar', 'Olvidar esta dirección'].every((x) => f.some((y) => y.indexOf(x) === 0)), 'y ofrece renovar, obras guardadas, dejar de rotar, borrar y olvidar', f);
    await irA('Obras guardadas'); await tecla(13); await wait(300);
    f = await filas();
    ok(f.slice(0, 3).map((x) => x.replace(/≈.*$/, '')).join('|') === '6 obras|12 obras|24 obras', 'obras guardadas: 6, 12 o 24', f);
    ok(await run(`document.querySelectorAll('#menu-lista li')[1].className.indexOf('marcado') >= 0`), 'la actual (12) está marcada');
    await irA('6 obras'); await tecla(13); await wait(300);
    ok((await run('Descargas.lista("foto").length')) === 6, 'bajar a 6 obras borra las 6 más antiguas', await run('Descargas.lista("foto").length'));
    await run(`Menu.cerrar()`);
    // El panel ◀ de una obra de la caché: dice que se renovará y deja conservarla
    await run(`App.setEscena('mis-fotos')`);
    for (let t = 0; t < 60 && !(await run(`document.querySelectorAll('.foto.visible').length`)); t++) await wait(100);
    await wait(500);
    const io2 = await run(`JSON.parse(JSON.stringify(App.infoObra()))`);
    ok(io2 && io2.rotativa === true && !io2.favorita && io2.uri, 'infoObra: la obra en pantalla es de una caché rotativa', io2);
    await tecla(37); await wait(500);
    await irA('Información de la obra'); await tecla(13); await wait(200);
    f = await filas();
    ok(f.some((x) => /^Caché rotativaSe renovará pronto/.test(x)) && f.some((x) => /^Conservar esta obra \(★\)/.test(x)), 'el ◀ → información dice «Caché rotativa · Se renovará pronto» y ofrece conservarla', f);
    await irA('Conservar esta obra'); await tecla(13); await wait(300);
    ok(await run(`Descargas.esFavorita(${JSON.stringify(io2.uri)})`), 'Conservar la marca como favorita');
    f = await filas();
    ok(f.some((x) => /^Obra conservadaFavorita: no se renueva/.test(x)) && !f.some((x) => /^Conservar esta obra/.test(x)), 'y la fila cambia a «Obra conservada»', f);
    await run(`Menu.cerrar()`);
    // «Mis fotos» recibe una renovación sin reiniciar la presentación
    const fotoAntes = await run(`document.getElementById('credito-titulo').textContent`);
    const idsAntes = await run(`Descargas.lista('foto').map(function (x) { return x.id; }).join()`);
    const rn = await run(`new Promise(function (ok) { var e = Descargas.renovar(Descargas.rotativas()[0], { k: 2 }, function (r) { ok(JSON.parse(JSON.stringify(r))); }); if (e) ok(e); })`);
    await wait(500);
    ok(rn.ok && (await run(`Descargas.lista('foto').map(function (x) { return x.id; }).join()`)) !== idsAntes, 'una renovación cambia las obras de «Mis fotos»', rn);
    ok((await run(`document.querySelectorAll('.foto.visible').length`)) === 1 && (await run(`document.getElementById('credito-titulo').textContent`)) === fotoAntes, 'la obra que se ve no cambia ni se reinicia la presentación', fotoAntes);
    ok((await run(`App.escenas().filter(function (e) { return e.id === 'mis-fotos'; })[0].fotos.length`)) === (await run('Descargas.lista("foto").length')), '«Mis fotos» tiene exactamente las obras que hay descargadas');
    // Olvidar la dirección desde el menú vuelve a «Descargar contenido»
    await run(`Menu.cerrar(); Menu.abrir()`); await wait(150);
    await irA('Ambientes'); await tecla(13); await wait(150);
    await irA('Descargar contenido'); await tecla(13); await wait(150);
    await irA('Índice de prueba'); await tecla(13); await wait(250);
    await irA('Olvidar esta dirección'); await tecla(13); await wait(250);
    ok((await titulo()) === 'Descargar contenido' && !(await filas()).some((x) => /^Índice de prueba/.test(x)), 'Olvidar un índice vuelve a «Descargar contenido» y lo quita de la lista', await titulo());
    await irA('Veinte fotos'); await tecla(13); await wait(250);
    await irA('Olvidar esta dirección'); await tecla(13); await wait(250);
    ok((await titulo()) === 'Descargar contenido' && (await run('Descargas.rotativas().length')) === 0, 'Olvidar una rotativa vuelve a «Descargar contenido» y la detiene', await titulo());
    await run(`Menu.cerrar(); __vaciar()`);
    // ---- I6 · en galería las 3 obras que se ven están protegidas y una renovación reinicia la pared una sola vez ----
    await run(`Menu.cerrar(); __vaciar()`);
    await run(`Descargas.iniciar(${JSON.stringify(BASE + 'rot-a.json')}, { rotativa: 6 })`);
    for (let t = 0; t < 200 && (await run('Descargas.enCurso()')); t++) await wait(50);
    // Sin la fecha: con una larga («Wednesday, December 30») el reloj ocupa más y caben 2 obras en vez de 3.
    await run(`App.setReloj('fecha', false)`);
    await run(`App.setEscena('mis-fotos'); App.setAjustes({ modo: 'galeria' })`);
    await wait(3500);
    const vis = await run(`typeof Cuadros.visibles === 'function' ? Cuadros.visibles().map(function (p) { return p.uri; }) : null`);
    ok(vis && vis.length === 3, 'I6: Cuadros.visibles() devuelve las 3 obras de la pared de galería', vis);
    await run(`window.__reinicios = 0; (function () { var o = Cuadros.iniciar; Cuadros.iniciar = function () { window.__reinicios++; return o.apply(this, arguments); }; })()`);
    await run(`new Promise(function (ok) { var e = Descargas.renovar(Descargas.rotativas()[0], { k: 2 }, function () { ok(1); }); if (e) ok(e); })`);
    await wait(6500);
    const reinicios = await run('window.__reinicios');
    ok(reinicios <= 1, 'I6: una renovación con 2 obras nuevas y 2 salientes reinicia la pared de galería como mucho una vez (' + reinicios + ')', reinicios);
    ok(vis && await run(`${JSON.stringify(vis)}.every(function (u) { return Descargas.lista().some(function (x) { return x.uri === u; }); })`) || !vis, 'I6: las obras que se veían antes de renovar siguen guardadas');
    // ---- N7 · con una descarga en marcha la pared no se rehace; al terminar, una sola vez ----
    await run(`__vaciar()`);
    await run(`Descargas.iniciar(${JSON.stringify(BASE + 'rot-a.json')}, { rotativa: 6 })`);
    for (let t = 0; t < 200 && (await run('Descargas.enCurso()')); t++) await wait(50);
    await run(`App.setEscena('mis-fotos'); App.setAjustes({ modo: 'galeria' })`);
    await wait(3500);
    await run(`window.__reinicios2 = 0; window.__enCursoReal = Descargas.enCurso; window.__falsoOcupado = true; Descargas.enCurso = function () { return window.__falsoOcupado; };
      (function () { var o = Cuadros.iniciar; Cuadros.iniciar = function () { window.__reinicios2++; return o.apply(this, arguments); }; })()`);
    await run(`Descargas.borrar(Descargas.lista('foto')[0].id)`);   // cambia la lista: arranca la espera
    await wait(7000);
    const durante = await run('window.__reinicios2');
    await run('window.__falsoOcupado = false');
    await wait(3500);
    const despuesN7 = await run('window.__reinicios2');
    ok(durante === 0 && despuesN7 === 1, 'N7: con una descarga en marcha la pared no se rehace (' + durante + '); al terminar, una sola vez (' + despuesN7 + ')', { durante, despuesN7 });
    await run(`Descargas.enCurso = window.__enCursoReal; App.setEscena('aurora'); __vaciar()`);

    // ---- N4 · «Guardar 12» sobre una colección ya guardada entera pide un segundo OK que dice cuántas se borrarán ----
    await run(`__vaciar(); localStorage.removeItem('ambiente.fuentesDescarga')`);
    await run(`Descargas.iniciar(${JSON.stringify(BASE + 'winter-36.json')})`);
    for (let t = 0; t < 300 && (await run('Descargas.enCurso()')); t++) await wait(50);
    const w36 = await run(`Descargas.lista('foto').map(function (x) { return x.uri; })`);
    await run(`Descargas.alternarFavorita(${JSON.stringify(w36[0])}); Descargas.alternarFavorita(${JSON.stringify(w36[1])})`);
    ok((await run(`Descargas.sobrantes(${JSON.stringify(BASE + 'winter-36.json')}, 12)`)) === 22, 'N4: pasar 36 guardadas (2 con ★) a «12» borraría 22 (las favoritas no cuentan)', await run(`Descargas.sobrantes(${JSON.stringify(BASE + 'winter-36.json')}, 12)`));
    await run(`Menu.cerrar(); Menu.abrir()`); await wait(200);
    await irA('Ambientes'); await tecla(13); await wait(150);
    await irA('Descargar contenido'); await tecla(13); await wait(150);
    await run(`(function(){ var i = document.getElementById('buscar'); i.focus(); i.value = ${JSON.stringify(BASE + 'indice-n4.json')}; })()`);
    await tecla(13);
    for (let t = 0; t < 80 && (await titulo()) !== 'Índice N4'; t++) await wait(100);
    await irA('Winter 36'); await tecla(13); await wait(300);
    await irA('Guardar 12'); await tecla(13); await wait(250);
    f = await filas();
    ok(f.some((x) => /^Confirmar: borrar 22 obras/.test(x) && /Se borrarán 22 obras; tus favoritas y las de álbumes se quedan/.test(x)), 'N4: el primer OK pide confirmar y dice «se borrarán 22 obras; tus favoritas y las de álbumes se quedan»', f);
    ok((await run('Descargas.lista("foto").length')) === 36 && (await run('Descargas.rotativas().length')) === 0, 'N4: el primer OK no borra nada ni empieza');
    ok(await run(`(function () { var t = document.querySelector('#menu-lista li.foco .texto'); return !!t && t.scrollWidth <= t.clientWidth + 1; })()`), 'N4: el texto de confirmación cabe en la fila');
    await tecla(13);
    for (let t = 0; t < 300 && (await run('Descargas.enCurso()') || !(await run('Descargas.resultado()'))); t++) await wait(50);
    await wait(400);
    ok((await run('Descargas.rotativas().length')) === 1 && (await run('Descargas.lista("foto").length')) === 14 && (await run(`Descargas.esFavorita(${JSON.stringify(w36[0])}) && Descargas.esFavorita(${JSON.stringify(w36[1])})`)),
      'N4: el segundo OK convierte en rotativa: 12 + las 2 favoritas = 14 obras y las ★ se quedan', await run('Descargas.lista("foto").length'));
    await run(`Menu.cerrar(); __vaciar()`);

    // ---- I3 · «Obras guardadas» avisa de lo que de verdad cabe cuando hay varias rotativas ----
    for (const k of ['e', 'f', 'g']) { await run(`Descargas.iniciar(${JSON.stringify(BASE + `rot-${k}.json`)}, { rotativa: 24 })`); for (let t = 0; t < 300 && (await run('Descargas.enCurso()')); t++) await wait(50); }
    await run(`Menu.cerrar(); Menu.abrir()`); await wait(200);
    await irA('Ambientes'); await tecla(13); await wait(150);
    await irA('Descargar contenido'); await tecla(13); await wait(150);
    await irA('Rotativa E'); await tecla(13); await wait(250);
    await irA('Obras guardadas'); await tecla(13); await wait(250);
    f = await filas();
    ok(f.some((x) => /^24 obras.*solo caben 19/.test(x)) && f.some((x) => /^12 obras/.test(x) && !/solo caben/.test(x)) && /^Obras guardadas/.test(await titulo()), '«Obras guardadas»: con 3 rotativas, 24 avisa «solo caben 19» y 12 no', f);
    await run(`Menu.cerrar(); __vaciar()`);

    // ---------- 1.12.1 · álbumes editables ----------
    {
      await run(`Menu.cerrar(); __vaciar()`);
      await run(`localStorage.clear(); localStorage.setItem('ambiente.idioma', '"es"'); localStorage.setItem('ambiente.escena', '"aurora"')`);
      // Un álbum de la 1.5 (lista `fotos`) y uno de la 1.12: se ven y se editan sin migrar nada
      const V112 = '{"id":"mio-112","nombre":"De la 1.12","uri":"","items":[{"uri":"icon.png?v1","tipo":"imagen"},{"uri":"icon.png?v2","tipo":"imagen"}],"modo":"pantalla","paspartu":"blanco","orden":"ordenado","cadaSeg":60,"grosor":"medio","marco":"negro","pared":"ninguna"}';
      const V15 = '{"id":"mio-15","nombre":"De la 1.5","uri":"file:///usb/viejo","fotos":["file:///opt/media/USBDriveA1/a.jpg","file:///opt/media/USBDriveA1/b.jpg"]}';
      await run(`localStorage.setItem('ambiente.misAmbientes', ${JSON.stringify('[' + V112 + ',' + V15 + ']')})`);
      await c.send('Page.reload', { ignoreCache: true }); await wait(1500);
      ok((await run(`localStorage.getItem('ambiente.misAmbientes')`)) === '[' + V112 + ',' + V15 + ']', 'arrancar no reescribe los álbumes (sin migración)');
      const mios = () => run(`JSON.parse(JSON.stringify(App.misAmbientes()))`);
      const amb = async (id) => (await mios()).filter((a) => a.id === id)[0];
      const abrirMios = async () => {
        await run(`Menu.cerrar(); Menu.abrir()`); await wait(120);
        await irA('Ambientes'); await tecla(13); await wait(120);
        await irA('Mis ambientes'); await tecla(13); await wait(300);
      };
      const aviso = () => run(`document.getElementById('aviso').textContent`);
      const txt = (k) => run(`App.t().${k}`);

      // Sin USB: el detalle lo dice (la miniatura no se puede hacer: queda el icono)
      await run(`window.MEDIOS_DEMO = []; Fotos.simular({ carpetas: [], usb: false })`);
      await abrirMios();
      let f = await filas();
      ok(f.some((x) => /^De la 1\.52 fotos · USB no conectado/.test(x)) && !f.some((x) => /^De la 1\.12.*USB no/.test(x)), 'sin USB: el álbum del USB lo dice y el otro no', f);
      ok(f.indexOf('OK lo muestra · ▶ lo edita') >= 0, 'la lista explica OK y ▶', f);
      await irA('De la 1.5'); await tecla(39); await wait(150);
      ok((await titulo()) === 'De la 1.5' && (await filas()).some((x) => /^Eliminar ambiente/.test(x)), '▶ abre las opciones; un ambiente de carpeta dice «Eliminar ambiente»', await filas());
      await irA('Fotos del álbum'); await tecla(13); await wait(500);
      await tecla(13); await wait(150);
      ok((await amb('mio-15')).items.length === 1 && (await filas()).some((x) => /USB no conectado/.test(x)), 'un álbum de la 1.5 se edita', await amb('mio-15'));
      await tecla(13); await wait(150);
      ok((await amb('mio-15')).items.map((i) => i.uri).join() === 'file:///opt/media/USBDriveA1/a.jpg,file:///opt/media/USBDriveA1/b.jpg', 'otro OK la devuelve a su sitio', await amb('mio-15'));
      await run(`Menu.cerrar(); Fotos.simular(null)`);

      // Miniaturas: la primera foto, 176×100, aparte de los álbumes
      await run(`Descargas.iniciar(${JSON.stringify(BASE + 'coleccion-rotativa.json')}, { rotativa: 6 })`);
      for (let t = 0; t < 300 && (await run('Descargas.enCurso()')); t++) await wait(50);
      const d = (await run('JSON.parse(JSON.stringify(Descargas.lista("foto")))')).sort((a, b) => a.fecha - b.fecha || a.id.localeCompare(b.id, 'en', { numeric: true }));
      ok(d.length === 6, '6 obras rotativas para las pruebas de álbumes', d.length);
      const item = (x) => ({ uri: x.uri, tipo: 'imagen', titulo: x.titulo, dl: x.id });
      const nuevo = (nombre, items) => run(`App.crearAmbiente({ nombre: ${JSON.stringify(nombre)}, uri: '', items: ${JSON.stringify(items)}, modo: 'pantalla', paspartu: 'blanco' })`);
      await run('Miniaturas.sinEspera()');
      const a1 = await nuevo('Álbum 2', [item(d[0]), item(d[1]), item(d[2])]);
      const mini = async (id) => (await run(`JSON.parse(localStorage.getItem('ambiente.miniaturas') || '{}')`))[id];
      const esperaMini = async (id, uri) => { for (let t = 0; t < 100; t++) { const m = await mini(id); if (m && m.u === uri) return m; await wait(100); } return mini(id); };
      let m = await esperaMini(a1, d[0].uri);
      const medidas = m && await run(`new Promise(function (ok) { var i = new Image(); i.onload = function () { ok([i.naturalWidth, i.naturalHeight]); }; i.src = ${JSON.stringify(m.d)}; })`);
      ok(m && /^data:image\/jpeg;base64,/.test(m.d) && medidas.join('x') === '176x100' && m.d.length < 20000, 'miniatura de la primera foto: JPEG de 176×100', m && { medidas, caracteres: m.d.length });
      ok((await run(`localStorage.getItem('ambiente.misAmbientes').indexOf('data:')`)) < 0, 'las miniaturas van aparte de los álbumes');
      await abrirMios();
      ok(await run(`[].some.call(document.querySelectorAll('#menu-lista li'), function (li) { var i = li.querySelector('.mini img'); return li.textContent.indexOf('Álbum 2') === 0 && !!i && i.src.indexOf('data:image/jpeg') === 0; })`), 'la lista pinta la miniatura ya hecha');
      await run(`Menu.cerrar()`);
      const solo = await nuevo('Solo videos', [{ uri: 'video.mp4', tipo: 'video' }]);
      await wait(800);
      ok(!(await mini(solo)), 'un álbum solo de videos conserva el icono');
      await run(`App.borrarAmbiente(${JSON.stringify(solo)})`);

      // «Álbum N» usa el primer número libre
      await run(`Menu.cerrar(); Menu.abrir()`); await wait(120);
      await irA('Ambientes'); await tecla(13); await wait(120);
      await irA('Mis ambientes'); await tecla(13); await wait(150);
      await irA('Crear álbum'); await tecla(13); await wait(500);
      f = await filas();
      ok(f.some((x) => x === 'NombreÁlbum 1') && f.some((x) => /^Continuar0 elegidos/.test(x)), 'con «Álbum 2» ya puesto, el nuevo es «Álbum 1»; sin favoritas, nada marcado', f);
      await run(`Menu.cerrar()`);

      // Protección rotativa: en un álbum se queda; al salir del último, la colección puede cambiarla; con ★ o en otro, no
      const fid = await run('Descargas.rotativas()[0]');
      const rotar = (op) => run(`new Promise(function (ok) { var e = Descargas.renovar(${JSON.stringify(fid)}, ${JSON.stringify(op)}, function (r) { ok(JSON.parse(JSON.stringify(r))); }); if (e) ok(e); })`);
      const esta = (x) => run(`!!Descargas.buscar(${JSON.stringify(x.id)})`);
      const sustituible = (x) => run(`Descargas.esRotativa(Descargas.buscar(${JSON.stringify(x.id)}))`);
      await rotar({ visible: true, k: 2 });
      ok((await esta(d[0])) && (await esta(d[1])) && (await esta(d[2])) && !(await sustituible(d[0])), 'las obras del álbum no salen al renovar');
      await nuevo('Otro', [item(d[2])]);
      await run(`Descargas.alternarFavorita(${JSON.stringify(d[1].uri)})`);
      await abrirMios(); await irA('Álbum 2'); await tecla(39); await wait(150);
      await irA('Eliminar álbum'); await tecla(13); await wait(100);
      f = await filas();
      ok(f.some((x) => x === 'Pulsa OK otra vez para eliminar1 obra podrá renovarse'), 'al confirmar dice cuántas obras quedan sustituibles (★ y otro álbum no cuentan)', f);
      await tecla(38); await wait(100);
      await irA('Fotos del álbum'); await tecla(13); await wait(400);
      for (let i = 0; i < 3; i++) { await tecla(13); await wait(100); if (i < 2) await tecla(40); }
      ok((await amb(a1)).items.length === 1 && (await aviso()) === (await txt('unaMinimo')), 'el álbum no puede quedar vacío', (await amb(a1)).items.length);
      ok(await esta(d[0]), 'quitar no borra el archivo');
      ok((await sustituible(d[0])) && !(await sustituible(d[1])), 'la quitada ya es sustituible; la favorita no');
      await run(`Menu.cerrar()`);
      await rotar({ visible: true, k: 1 });
      ok(!(await esta(d[0])) && (await esta(d[1])) && (await esta(d[2])), 'al renovar sale la quitada y se quedan la favorita y la de otro álbum');
      await run(`App.borrarAmbiente(${JSON.stringify(a1)})`);
      await wait(600);
      ok(!(await mini(a1)), 'borrar un álbum borra su miniatura');

      // Panel ◀ y edición del álbum que se ve, sin reiniciar la presentación
      // (sin la favorita ni la que está en «Otro»: así la confirmación cuenta la obra)
      const resto = (await run('JSON.parse(JSON.stringify(Descargas.lista("foto").filter(function (x) { return !Descargas.esFavorita(x.uri); })))')).filter((x) => x.uri !== d[2].uri).slice(0, 4);
      const a3 = await nuevo('En pantalla', resto.map(item));
      await run(`App.setEscena(${JSON.stringify(a3)})`); await wait(2500);
      const visible = () => run(`(App.fotoVisible() || {}).uri`);
      const capa = () => run(`(function () { var v = document.querySelector('.foto.visible'); return v ? v.id + ' ' + v.style.backgroundImage : ''; })()`);
      ok((await visible()) === resto[0].uri, 'se ve la primera', await visible());
      const antes = await capa();
      await run(`App.cambiarFotos(${JSON.stringify(a3)}, App.misAmbientes().filter(function (a) { return a.id === ${JSON.stringify(a3)}; })[0].items.slice(0, 3))`);
      await wait(800);
      ok((await capa()) === antes, 'quitar otra foto no toca la que se ve ni reinicia');
      await tecla(37); await wait(400);
      await irA('Quitar esta foto'); await tecla(13); await wait(150);
      ok((await filas()).indexOf('OK otra vez para quitarla1 obra podrá renovarse') >= 0 && (await amb(a3)).items.length === 3, 'panel ◀: el primer OK pide confirmar', await filas());
      // Si la presentación avanza antes del segundo OK, se cancela
      await run(`App.cambiarFotos(${JSON.stringify(a3)}, App.misAmbientes().filter(function (a) { return a.id === ${JSON.stringify(a3)}; })[0].items.slice(1))`);
      await wait(1200);
      ok((await visible()) === resto[1].uri && (await filas()).indexOf('Quitar esta foto') >= 0, 'si la foto cambia, la confirmación se cancela', await filas());
      await irA('Quitar esta foto'); await tecla(13); await wait(100); await tecla(13); await wait(1200);
      ok((await amb(a3)).items.map((i) => i.uri).join() === resto[2].uri && (await visible()) === resto[2].uri, 'el segundo OK quita la que se ve y pasa a la siguiente', await amb(a3));
      await irA('Editar álbum'); await tecla(37); await wait(150);
      f = await filas();
      ok(/^Fotos del álbum1/.test(f[0]) && !f.some((x) => /^Presentación/.test(x)), 'panel ◀: Editar álbum (sin repetir la presentación)', f);
      await run(`Menu.cerrar()`);
      // En Galería, solo «Editar álbum»
      await run(`App.setAjustes({ modo: 'galeria' })`); await wait(900);
      await tecla(37); await wait(300);
      f = await filas();
      ok(!f.some((x) => /^Quitar esta foto/.test(x)) && f.some((x) => /^Editar álbum/.test(x)), 'en Galería el panel solo ofrece «Editar álbum»', f);
      await run(`Menu.cerrar()`);
      // Cuadro: cambiar las fotos no reinicia los cuadros
      await run(`App.setAjustes({ modo: 'cuadro' }); window.__reinicios3 = 0; (function () { var o = Cuadros.iniciar; Cuadros.iniciar = function () { window.__reinicios3++; return o.apply(this, arguments); }; })()`);
      await wait(900);
      await run(`window.__reinicios3 = 0; App.cambiarFotos(${JSON.stringify(a3)}, ${JSON.stringify(resto.map(item))})`);
      await wait(600);
      ok((await run('window.__reinicios3')) === 0 && (await visible()) === resto[2].uri, 'en Cuadro se agregan fotos sin reiniciar', await visible());
      await run(`App.cambiarFotos(${JSON.stringify(a3)}, ${JSON.stringify(resto.filter((x, i) => i !== 2).map(item))}); 1`);
      await wait(2500);
      ok((await run('window.__reinicios3')) === 0 && (await visible()) === resto[3].uri, 'y al quitar la que se ve pasa a la siguiente', await visible());

      // Cambiar nombre con el teclado
      await abrirMios(); await irA('En pantalla'); await tecla(39); await wait(150);
      await irA('Cambiar nombre'); await tecla(13); await wait(150);
      const campo = () => run(`(function () { var i = document.getElementById('buscar'); return i && { v: i.value, foco: document.activeElement === i }; })()`);
      const teclaCampo = (k) => run(`document.getElementById('buscar').dispatchEvent(new KeyboardEvent('keydown', { keyCode: ${k}, bubbles: true }))`);
      const escribir = (v) => run(`document.getElementById('buscar').value = ${JSON.stringify(v)}`);
      let cm = await campo();
      ok(cm && cm.foco && cm.v === 'En pantalla', 'el teclado se abre solo, con el nombre actual', cm);
      await escribir('Mi_casa_de-campo'); await teclaCampo(65376); await wait(200);
      ok((await amb(a3)).nombre === 'Mi casa de-campo' && (await titulo()) === 'Mi casa de-campo', '«Listo» guarda; solo _ cuenta como espacio', (await amb(a3)).nombre);
      for (const [v, k, esperado, que] of [['Otro nombre', 10009, 'Mi casa de-campo', 'Atrás cancela'], ['   ', 65376, 'Mi casa de-campo', 'vacío: se queda el anterior'],
        ['abcdefghij'.repeat(6), 65376, 'abcdefghij'.repeat(4), 'hasta 40 caracteres']]) {
        await irA('Cambiar nombre'); await tecla(13); await wait(150);
        await escribir(v); await teclaCampo(k); await wait(200);
        ok((await amb(a3)).nombre === esperado && (await titulo()) === esperado, que, (await amb(a3)).nombre);
      }
      // Agregar: origen → cuáles; las nuevas al final
      await run(`window.MEDIOS_DEMO = [{ nombre: 'Vacaciones', origen: 'usb', uri: 'file:///usb/v', archivos: [{ uri: 'icon.png?a', titulo: 'Playa', tipo: 'imagen' }, { uri: 'icon.png?b', titulo: 'Monte', tipo: 'imagen' }] }]`);
      await irA('Agregar fotos'); await tecla(13); await wait(600);
      await irA('Vacaciones'); await tecla(13); await wait(150);
      await irA('Monte'); await tecla(13); await wait(150);
      let it = (await amb(a3)).items;
      ok(it.length === 4 && it[3].uri === 'icon.png?b' && !it[3].dl && (await filas()).some((x) => /^Elegir todo1 \/ 2|^Marcar todo1 \/ 2/.test(x)), 'Agregar fotos: la nueva entra al final', it.map((i) => i.uri));
      await tecla(37); await wait(150);
      ok((await filas()).some((x) => /^VacacionesUSB1 \/ 2/.test(x)), 'el origen cuenta cuántas están y cuántas hay', await filas());
      await run(`Menu.cerrar(); App.setEscena('aurora')`);

      // Memoria llena: primero se sueltan las miniaturas, nunca un álbum; si ni así, se avisa
      await esperaMini(a3, (await amb(a3)).items[0].uri);
      await run(`window.__setItem = Storage.prototype.setItem; window.__lleno = 'miniaturas';
        Storage.prototype.setItem = function (k, v) {
          if (k === 'ambiente.misAmbientes' && (window.__lleno === 'todo' || localStorage.getItem('ambiente.miniaturas') !== null)) throw new Error('QuotaExceededError');
          if (k === 'ambiente.miniaturas') throw new Error('QuotaExceededError');
          return window.__setItem.call(this, k, v);
        }`);
      const a4 = await nuevo('Sin sitio', [item(resto[0])]);
      ok(await run(`App.guardadoOk() && localStorage.getItem('ambiente.miniaturas') === null && localStorage.getItem('ambiente.misAmbientes').indexOf('Sin sitio') > 0`), 'memoria llena: se sueltan las miniaturas y el álbum se guarda');
      await wait(900);
      ok(await run(`localStorage.getItem('ambiente.miniaturas') === null && App.misAmbientes().length >= 4 && App.errores().length === 0`), 'si las miniaturas no caben, no pasa nada con los álbumes');
      await run(`window.__lleno = 'todo'; App.renombrarAmbiente(${JSON.stringify(a4)}, 'No cabe')`);
      ok(await run(`!App.guardadoOk() && document.getElementById('aviso').textContent === App.t().noSeGuardo`), 'si la TV no puede guardar, se avisa', await aviso());
      await run(`Storage.prototype.setItem = window.__setItem`);
      for (const id of [a3, a4]) await run(`App.borrarAmbiente(${JSON.stringify(id)})`);

      // Renovación en segundo plano: fotos separadas y no empieza con el menú abierto
      await run(`window.__pausa = Descargas.LIMITES.pausaSilenciosaMs; Descargas.LIMITES.pausaSilenciosaMs = 1500`);
      const t0 = Date.now();
      const rs = await rotar({ k: 3 });
      const tardo = Date.now() - t0;
      ok(rs.ok && rs.n === 3 && tardo >= 3000, 'en segundo plano deja una pausa entre foto y foto (' + tardo + ' ms con 3)', rs);
      await run(`Descargas.LIMITES.pausaSilenciosaMs = window.__pausa; Descargas.fuentes().filter(function (f) { return f.rot; })[0].rot.ultima = 0; Menu.cerrar(); Menu.abrir(); Descargas.vigilar()`);
      ok(!(await run('Descargas.enCurso()')), 'con el menú abierto no empieza una renovación');
      await run(`Menu.cerrar(); __vaciar(); localStorage.clear()`);
    }

    // ---------- 1.12.1 · obras que los ambientes no encuentran, y «borrar lo descargado» ----------
    {
      const cargar = async () => { await c.send('Page.reload', { ignoreCache: true }); await wait(1500); };
      const mios = () => run(`JSON.parse(JSON.stringify(App.misAmbientes().filter(function (a) { return !a.auto; })))`);
      const lista = () => run('JSON.parse(JSON.stringify(Descargas.lista("foto")))');
      const bajar = async () => {
        await run(`Descargas.iniciar(${JSON.stringify(BASE + 'inv.json')})`);
        for (let t = 0; t < 300 && (await run('Descargas.enCurso()')); t++) await wait(50);
        return (await lista()).sort((a, b) => a.titulo.localeCompare(b.titulo, 'en', { numeric: true }));
      };
      await run(`Menu.cerrar(); __vaciar(); localStorage.clear(); localStorage.setItem('ambiente.idioma', '"es"'); localStorage.setItem('ambiente.escena', '"aurora"')`);
      await cargar();
      let d = await bajar();
      ok(d.length === 8, '8 obras de una colección para estas pruebas', d.length);
      // Como quedó en la TV: el ambiente apunta a ids y archivos que ya no existen, sin la dirección de origen
      const viejo = (x, n) => ({ uri: 'file:///opt/viejo/dl-' + n + '.jpg', tipo: 'imagen', titulo: x.titulo, autor: x.autor, procedencia: x.procedencia, dl: 'viejo-' + n });
      const perdidas = [viejo(d[0], 0), viejo(d[1], 1),
        { uri: 'file:///opt/viejo/dl-2.jpg', tipo: 'imagen', titulo: 'Con otro título', dl: 'viejo-2', url: d[2].url },
        { uri: d[3].uri, tipo: 'imagen', titulo: d[3].titulo, dl: d[3].id },
        { uri: 'file:///opt/viejo/dl-4.jpg', tipo: 'imagen', titulo: 'Una que no está', autor: 'Nadie', dl: 'viejo-4' }];
      const amb = { id: 'mio-inv', nombre: 'Invierno', uri: '', items: perdidas, modo: 'pantalla', paspartu: 'blanco', orden: 'ordenado', cadaSeg: 60 };
      await run(`Descargas.alternarFavorita('file:///opt/viejo/dl-0.jpg'); localStorage.setItem('ambiente.misAmbientes', ${JSON.stringify(JSON.stringify([amb]))})`);
      await cargar();
      let i = (await mios())[0].items;
      ok([0, 1, 2].every((n) => i[n].uri === d[n].uri && i[n].dl === d[n].id && i[n].url === d[n].url), 'al arrancar, las obras perdidas se encuentran por título y autor, o por su dirección', i.slice(0, 3));
      ok(i[3].url === d[3].url && i[3].dl === d[3].id, 'las que estaban bien quedan con su dirección anotada', i[3]);
      ok(i[4].uri === 'file:///opt/viejo/dl-4.jpg' && i[4].dl === 'viejo-4' && i.length === 5, 'la que no está descargada se deja como estaba', i[4]);
      ok(await run(`Descargas.esFavorita(${JSON.stringify(d[0].uri)})`), 'la ★ pasa a la obra encontrada');
      ok((await run(`JSON.parse(localStorage.getItem('ambiente.misAmbientes'))[0].items[0].dl`)) === d[0].id, 'y queda guardado');

      // «Borrar lo descargado» dice cuántas obras están en ambientes y las conserva (también desde «Lo descargado»)
      await run(`Menu.cerrar(); Menu.abrir()`); await wait(120);
      await irA('Ambientes'); await tecla(13); await wait(120);
      await irA('Descargar contenido'); await tecla(13); await wait(200);
      await irA('Lo descargado'); await tecla(13); await wait(200);
      let f = await filas();
      ok(f.some((x) => x === 'Borrar todo lo descargadoSe conservan 4: de tus ambientes y favoritas'), '«Borrar todo lo descargado» dice cuántas se conservan', f.slice(-3));
      // La ★ fuera de los ambientes también se salva, y cuenta
      await run(`Descargas.alternarFavorita(${JSON.stringify(d[5].uri)}); Menu.refrescar()`); await wait(150);
      ok((await filas()).some((x) => x === 'Borrar todo lo descargadoSe conservan 5: de tus ambientes y favoritas'), 'con una favorita más, la cuenta', (await filas()).slice(-2));
      await irA('Borrar todo lo descargado'); await tecla(13); await wait(100); await tecla(13); await wait(300);
      const quedan = await lista();
      ok(quedan.length === 5 && [0, 1, 2, 3, 5].every((n) => quedan.some((x) => x.id === d[n].id)), 'borra las demás y conserva las de los ambientes y la favorita', quedan.map((x) => x.titulo));
      await run(`Menu.cerrar()`);
      d = await bajar();
      const fid = d[0].fuente;
      ok((await run(`Descargas.conservadas(${JSON.stringify(fid)})`)) === 5, 'cuenta las obras de esa colección que se conservan: en ambientes o favoritas');
      await run(`Descargas.borrarDeFuente(${JSON.stringify(fid)})`);
      i = (await mios())[0].items;
      const sigue = await lista();
      ok(sigue.length === 5 && i.slice(0, 4).every((x) => sigue.some((y) => y.id === x.dl && y.uri === x.uri)), '«Borrar lo descargado» de una colección conserva las de los ambientes y la favorita', { sigue: sigue.map((x) => x.titulo) });

      // Bajar de nuevo la colección no duplica ni cambia lo que el ambiente ya tiene
      d = await bajar();
      i = (await mios())[0].items;
      ok(d.length === 8 && i.slice(0, 4).every((x) => d.some((y) => y.id === x.dl && y.uri === x.uri)), 'al bajar otra vez la colección, las del ambiente siguen en su sitio', { d: d.length });
      await run(`App.borrarAmbiente('mio-inv'); __vaciar(); localStorage.clear()`);
      ok((await run('Descargas.lista().length')) === 0, 'sin ambientes ni favoritas, «borrar todo» borra todo');
    }

    // ---------- 1.12.1 · reparación sin dudas, «Eliminar de la TV» y el teclado del nombre (TV simulada) ----------
    {
      const idTv = (await c.send('Page.addScriptToEvaluateOnNewDocument', { source: fs.readFileSync(path.join(__dirname, 'tizen-mock.js'), 'utf8') + `;
        (function () {
          var s = sessionStorage.getItem('sembrar');
          if (s) JSON.parse(s).forEach(function (n) { __mock.sembrar(n, 4000); });
          var amb;   // con diagnóstico, y guardando lo que se enviaría
          Object.defineProperty(window, 'AMBIENTE', { configurable: true, get: function () { return amb; }, set: function (v) { v.diagnostico = 'http://127.0.0.1:1/diag'; amb = v; } });
          window.__diag = [];
          var abrir = XMLHttpRequest.prototype.open, enviar = XMLHttpRequest.prototype.send;
          XMLHttpRequest.prototype.open = function (m, u) { this.__u = u; return abrir.apply(this, arguments); };
          XMLHttpRequest.prototype.send = function (b) { if (/\\/diag$/.test(this.__u)) { window.__diag.push(String(b)); return; } return enviar.apply(this, arguments); };
        })();` })).identifier;
      const cargar = async () => { await c.send('Page.reload', { ignoreCache: true }); await wait(1800); };
      const mios = () => run(`JSON.parse(JSON.stringify(App.misAmbientes().filter(function (a) { return !a.auto; })))`);
      const porId = async (id) => (await mios()).filter((a) => a.id === id)[0];
      const poner = (l) => run(`localStorage.setItem('ambiente.misAmbientes', ${JSON.stringify(JSON.stringify(l))})`);
      const amb = (id, items) => ({ id, nombre: id, uri: '', items, modo: 'pantalla', paspartu: 'blanco', orden: 'ordenado', cadaSeg: 1800 });
      const perdida = (n, titulo, autor, extra) => Object.assign({ uri: 'file:///opt/viejo/dl-' + n + '.jpg', tipo: 'imagen', titulo, autor, dl: 'viejo-' + n }, extra || {});
      const bajar = async () => {
        await run(`Descargas.iniciar(${JSON.stringify(BASE + 'monet.json')})`);
        for (let t = 0; t < 300 && (await run('Descargas.enCurso()')); t++) await wait(50);
        return (await run('JSON.parse(JSON.stringify(Descargas.lista("foto")))')).sort((a, b) => a.url.localeCompare(b.url, 'en', { numeric: true }));
      };
      const abrirEditar = async (id) => {
        await run(`Menu.cerrar(); Menu.abrir()`); await wait(120);
        await irA('Ambientes'); await tecla(13); await wait(120);
        await irA('Mis ambientes'); await tecla(13); await wait(300);
        await irA(id); await tecla(39); await wait(200);
      };
      await c.send('Page.navigate', { url: `http://127.0.0.1:${PUERTO_APP}/` });
      await wait(1200);
      await run(`sessionStorage.clear(); localStorage.clear(); localStorage.setItem('ambiente.idioma', '"es"'); localStorage.setItem('ambiente.escena', '"aurora"')`);
      await cargar();
      const d = await bajar();
      ok(d.length === 4 && (await run('Descargas.enTv()')), 'TV: las 4 obras de prueba', d.length);
      const viejoId = (Date.now() - 5 * 86400000).toString(36) + 'ab', archivo = 'dl-' + viejoId + '-0.jpg';
      const conArchivo = { uri: 'file:///opt/usr/home/owner/apps_rw/AmbFrame01/data/' + archivo, tipo: 'imagen', titulo: 'Otra', autor: 'Claude Monet', dl: viejoId + '-0' };
      await run(`sessionStorage.setItem('sembrar', ${JSON.stringify(JSON.stringify([archivo]))})`);
      await poner([amb('mio-a', [perdida(1, 'Water Lilies', 'Claude Monet')]),
        amb('mio-a2', [perdida(2, 'Water Lilies', 'Claude Monet'), perdida(3, 'Water Lilies', 'Claude Monet')]),
        amb('mio-s', [perdida(4, 'Sin firma', ''), perdida(5, 'Otro nombre', 'Nadie', { uri: d[3].uri })]),
        amb('mio-c', [conArchivo])]);
      await cargar();
      ok((await porId('mio-a')).items[0].dl === 'viejo-1', 'A: una perdida y dos con su título y autor: se deja como está', (await porId('mio-a')).items[0]);
      let i = (await porId('mio-a2')).items;
      ok(i[0].dl === d[0].id && i[1].dl === d[1].id, 'tantas perdidas como candidatas: se emparejan en orden', i);
      i = (await porId('mio-s')).items;
      ok(i[0].dl === 'viejo-4', 'sin autor no se empareja por título', i[0]);
      ok(i[1].dl === d[3].id, 'por su archivo sí, aunque el título no coincida', i[1]);
      ok((await porId('mio-c')).items[0].uri === conArchivo.uri, 'C: si el archivo del ambiente sigue en la TV, no se toca', (await porId('mio-c')).items[0]);
      await run('Descargas.barrerHuerfanos()'); await wait(500);
      ok(Object.keys(await run('__mock.fs()')).indexOf(archivo) >= 0, 'C: y el barrido no lo borra');
      const linea = JSON.parse(await run('JSON.stringify(window.__diag.filter(function (x) { return x.indexOf(\'"tipo":"reparacion"\') >= 0; }))')).map((x) => JSON.parse(x));
      const n = linea[0] || {};
      ok(linea.length === 1 && n.ambientes === 4 && n.revisadas === 6 && n.reparadas === 3 && n.sinEncontrar === 2 && n.conArchivo === 1 && n.porUri === 1 && n.porUrl === 0 && n.porTitulo === 2
        && !/Water|Monet|mio-/.test(JSON.stringify(linea)), 'diagnóstico: una línea con la cuenta de la reparación, sin títulos ni nombres', linea);

      // B: la obra conoce su dirección y se eliminó de la TV: no entra otra con el mismo título
      await run(`Descargas.borrar(${JSON.stringify(d[1].id)})`);
      await poner([amb('mio-b', [perdida(6, 'Water Lilies', 'Claude Monet', { url: d[1].url })])]);
      await cargar();
      i = (await porId('mio-b')).items;
      ok(i[0].dl === 'viejo-6' && i[0].url === d[1].url, 'B: con su dirección guardada, no se busca por título', i[0]);

      // «Fotos del álbum»: «Ya no está en la TV» solo si el archivo falta
      await run(`sessionStorage.setItem('sembrar', ${JSON.stringify(JSON.stringify([archivo]))})`);
      await poner([amb('mio-h', [Object.assign({}, conArchivo, { titulo: 'Sin registro', autor: 'Autora X' }), perdida(7, 'Borrada', 'Autora Y')])]);
      await cargar();
      await abrirEditar('mio-h'); await irA('Fotos del álbum'); await tecla(13); await wait(500);
      let f = await filas();
      ok(f.indexOf('Sin registroAutora X') >= 0 && f.indexOf('BorradaYa no está en la TV') >= 0, '«Fotos del álbum»: el archivo que sigue muestra su autor; el que falta lo dice', f);

      // «Eliminar de la TV» de una obra que está en álbumes: avisa y la quita de ellos
      await run(`Menu.cerrar()`);
      const item = (x) => ({ uri: x.uri, tipo: 'imagen', titulo: x.titulo, autor: x.autor, dl: x.id, url: x.url });
      await poner([amb('mio-d1', [item(d[2]), item(d[0])]), amb('mio-d2', [item(d[2])])]);
      await cargar();
      await run(`Menu.cerrar(); Menu.abrir()`); await wait(120);
      await irA('Ambientes'); await tecla(13); await wait(120);
      await irA('Descargar contenido'); await tecla(13); await wait(200);
      await irA('Lo descargado'); await tecla(13); await wait(200);
      await irA('Otra'); await tecla(13); await wait(150);
      await irA('Eliminar de la TV');
      ok((await filas()).indexOf('Eliminar de la TV') >= 0, 'antes de confirmar, la fila sola', (await filas()).slice(-1));
      await tecla(13);
      ok((await filas()).indexOf('Pulsa OK otra vez para eliminarEstá en 2 álbumes, que dejarán de mostrarla') >= 0, 'la confirmación dice en cuántos álbumes está', (await filas()).slice(-1));
      await tecla(13); await wait(300);
      ok(!(await run(`!!Descargas.buscar(${JSON.stringify(d[2].id)})`)) && (await porId('mio-d1')).items.length === 1 && (await porId('mio-d1')).items[0].dl === d[0].id,
        'al confirmar se elimina y sale del álbum', await porId('mio-d1'));
      ok((await porId('mio-d2')).items.length === 1 && (await porId('mio-d2')).items[0].dl === d[2].id, 'el álbum que solo la tenía a ella no queda vacío', await porId('mio-d2'));

      // Cambiar nombre: «cancelar» del teclado seguido de Atrás retrocede un solo nivel; «Listo» sin cambios no toca el nombre
      await abrirEditar('mio-d1');
      await irA('Cambiar nombre'); await tecla(13); await wait(200);
      await tecla(65385); await tecla(10009);
      ok((await titulo()) === 'mio-d1', 'cancelar y Atrás seguidos: se vuelve a «Editar álbum», no dos niveles', await titulo());
      await wait(500); await tecla(10009);
      ok((await titulo()) === 'Mis ambientes', 'y pasado un momento Atrás funciona como siempre', await titulo());
      const largo = 'Vacaciones_de_verano en la playa con toda la familia 2026';
      await run(`App.renombrarAmbiente('mio-d1', ${JSON.stringify(largo)})`);
      await abrirEditar('Vacaciones');
      await irA('Cambiar nombre'); await tecla(13); await wait(200);
      await tecla(65376); await wait(200);
      ok((await porId('mio-d1')).nombre === largo, '«Listo» sin tocar nada deja el nombre como estaba', (await porId('mio-d1')).nombre);

      await run(`Menu.cerrar(); sessionStorage.clear(); localStorage.clear()`);
      await c.send('Page.removeScriptToEvaluateOnNewDocument', { identifier: idTv });
      await c.send('Page.navigate', { url: `http://127.0.0.1:${PUERTO_APP}/` });
      await wait(1200);
      await run(`localStorage.clear(); localStorage.setItem('ambiente.idioma', '"es"'); localStorage.setItem('ambiente.escena', '"aurora"')`);
      await c.send('Page.reload', { ignoreCache: true });
      await wait(1500);
      await run(`(function(){ HTMLVideoElement.prototype.canPlayType = function () { return 'probably'; }; })()`);
    }

    // ---- C2 · la autoprueba no toca lo que ya había en la TV ----
    await run(`__vaciar()`);
    await run(`Descargas.iniciar(${JSON.stringify(BASE + 'rot-b.json')}, { rotativa: 6 })`);
    for (let t = 0; t < 200 && (await run('Descargas.enCurso()')); t++) await wait(50);
    await descargar(BASE + 'foto.png');
    const suyas = await run(`Descargas.lista().map(function (x) { return x.id; })`);
    await run(`Descargas.alternarFavorita(Descargas.lista()[0].uri)`);
    const favSuya = await run(`Descargas.lista()[0].uri`);
    const idRot = await run('Descargas.rotativas()[0]');
    const textoAuto = fs.readFileSync(path.join(RAIZ, 'ambiente', 'js', 'autoprueba.js'), 'utf8')
      .replace('var ARRANQUE_MS = 25000;', 'var ARRANQUE_MS = 200;')
      .replace('function ejecutar() {\n    var i = 0;', 'function ejecutar() {\n    pasos = pasos.filter(function (p) { return /^(descargas: (espacio y memoria antes|una foto$|favorita))/.test(p[0]); });\n    var i = 0;');
    ok(textoAuto.indexOf('pasos = pasos.filter') >= 0, 'C2: (preparación) se puede filtrar el paso de limpieza de la autoprueba');
    await run(`window.AUTOPRUEBA = null; window.AMBIENTE.autoprueba = true; var sc = document.createElement('script'); sc.text = ${JSON.stringify(textoAuto)}; document.head.appendChild(sc); 1`);
    for (let t = 0; t < 400 && !(await run('!!window.AUTOPRUEBA')); t++) await wait(250);
    const auto = await run('JSON.parse(JSON.stringify(window.AUTOPRUEBA))');
    ok(auto && auto.resumenPasos.some((x) => /favorita, borrar lo descargado/.test(x) && / ok /.test(x)), 'C2: la autoprueba terminó su paso de limpieza', auto && auto.resumenPasos);
    ok((await run(`${JSON.stringify(suyas)}.every(function (id) { return !!Descargas.buscar(id); })`)), 'C2: las obras de la persona siguen todas ahí tras la limpieza de la autoprueba', await run('Descargas.lista().length'));
    ok((await run(`Descargas.esFavorita(${JSON.stringify(favSuya)})`)) && (await run('Descargas.rotativas().length')) === 1 && (await run('Descargas.rotativas()[0]')) === idRot, 'C2: su favorita y su colección rotativa siguen igual');
    await run('__vaciar()');

    // ---- TV: con muchas obras guardadas el recorrido del menú no crece con ellas ----
    await run(`localStorage.clear()`);
    const DESC = Array.from({ length: 40 }, (_, i) => ({ id: 'd' + i, clase: 'foto', formato: 'jpg', url: 'https://ejemplo.org/f' + i, nombre: '', ruta: '', uri: 'icon.png?d' + i, titulo: 'Obra ' + i, autor: 'Autora',
      licencia: 'CC0', museo: 'Museo', procedencia: 'ejemplo.org', bytes: 700000, w: 1920, h: 1235, fecha: i + 1, fuente: 'f1' }));
    await run(`localStorage.setItem('ambiente.descargas', ${JSON.stringify(JSON.stringify(DESC))}); localStorage.setItem('ambiente.idioma', '"es"'); localStorage.setItem('ambiente.escena', '"aurora"')`);
    await c.send('Page.reload', { ignoreCache: true });
    await wait(1800);
    const textoMenu = fs.readFileSync(path.join(RAIZ, 'ambiente', 'js', 'autoprueba.js'), 'utf8')
      .replace('var ARRANQUE_MS = 25000;', 'var ARRANQUE_MS = 200;')
      .replace('function ejecutar() {\n    var i = 0;', 'function ejecutar() {\n    pasos = pasos.filter(function (p) { return p[0] === \'menú completo\'; });\n    var i = 0;');
    await run(`window.AUTOPRUEBA = null; window.AMBIENTE.autoprueba = true; var sc = document.createElement('script'); sc.text = ${JSON.stringify(textoMenu)}; document.head.appendChild(sc); 1`);
    const t0m = Date.now();
    for (let t = 0; t < 700 && !(await run('!!window.AUTOPRUEBA')); t++) await wait(250);
    const menuAuto = await run('JSON.parse(JSON.stringify(window.AUTOPRUEBA))');
    const segs = Math.round((Date.now() - t0m) / 1000);
    ok(menuAuto && menuAuto.resumenPasos.some((x) => /^menú completo ok /.test(x)) && menuAuto.niveles.total <= 80, 'recorrido del menú con 40 obras guardadas: ok, ' + (menuAuto && menuAuto.niveles.total) + ' niveles en ' + segs + ' s (sin tope por nivel eran 40 niveles «objeto» de más)', menuAuto && { niveles: menuAuto.niveles.total, pasos: menuAuto.resumenPasos });
    await run('localStorage.clear()');

    const errs = await run('JSON.stringify(App.errores())');
    ok(errs === '[]', 'ningún error de JavaScript en toda la prueba', errs);
    c.close();
  } finally {
    nav.kill(); app.kill(); fix.close();
  }
  console.log(`\n${aciertos} bien, ${fallos} mal`);
  process.exitCode = fallos ? 1 : 0;
}

main().catch((e) => { console.error(e); process.exit(1); });
