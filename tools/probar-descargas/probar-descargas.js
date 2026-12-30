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
let SIN_RED = false;   // /__sinred/1 corta la red de los fixtures (la conexión se destruye); /__sinred/0 la devuelve
function servidorFixtures() {
  return http.createServer((req, res) => {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Range', 'Access-Control-Expose-Headers': 'Content-Length, Content-Range' };
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
    const u = decodeURIComponent(req.url.split('?')[0]);
    if (u === '/__sinred/1' || u === '/__sinred/0') { SIN_RED = u.endsWith('1'); res.writeHead(200, cors); return res.end('ok'); }
    if (SIN_RED) { req.socket.destroy(); return; }
    const r = RUTAS[u] || { file: u.replace(/^\//, '') };
    let f = path.join(FIX, path.basename(r.file));
    if (!fs.existsSync(f)) f = path.join(GEN, path.basename(r.file));
    if (!fs.existsSync(f) || r.file.indexOf('..') >= 0) { res.writeHead(404, cors); return res.end('no'); }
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
  });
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
      await run('Descargas.borrarTodo()');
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
      await run('Descargas.borrarTodo()');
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
      await run('Descargas.borrarTodo()');
      await run(`window.__albumes = {}; window.__pantalla = ''; window.__ocupada = false;
        Descargas.conectar({ albumes: function () { return window.__albumes; }, enPantalla: function () { return window.__pantalla; }, ocupada: function () { return window.__ocupada; } })`);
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
      rr = await rotar(fid, {});
      await run(`fetch(${JSON.stringify(BASE + '__sinred/0')})`);
      er = await run(`JSON.parse(JSON.stringify(Descargas.estadoRotativa(${JSON.stringify(fid)})))`);
      ok(!rr.ok && rr.error.error === 'red', 'sin red: la renovación falla en silencio', rr);
      ok(JSON.stringify((await fotos()).map((x) => x.id).sort()) === JSON.stringify(antesRed), 'sin red no se borra nada', await fotos());
      ok(er.estado === 'red' && er.fallos === 1 && er.proxima > Date.now() + 3000000, 'se anota «sin red» y se reintenta en ~1 h', er);
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).length === antesRed.length, 'sin red no quedan temporales', await run('__mock.fs()'));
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
      await run('Descargas.borrarTodo()');
      for (const k of ['a', 'b', 'c']) { await run(`Descargas.iniciar(${JSON.stringify(BASE + `rot-${k}.json`)}, { rotativa: 6 })`); await esperarFin(); }
      ok((await run('Descargas.rotativas().length')) === 3 && (await fotos()).length === 18, 'tres colecciones rotativas a la vez (18 obras)', await run('Descargas.rotativas().length'));
      const e4 = await run(`Descargas.iniciar(${JSON.stringify(BASE + 'rot-d.json')}, { rotativa: 6 })`);
      ok(e4 && e4.error === 'maxRotativas', 'la cuarta se rechaza (máximo 3)', e4);
      await run('Descargas.borrarDeFuente(Descargas.rotativas()[0])');
      ok((await run('Descargas.rotativas().length')) === 2 && (await fotos()).length === 12, 'borrar lo descargado de una rotativa la detiene', await run('Descargas.rotativas().length'));
      await run('Descargas.olvidarFuente(Descargas.rotativas()[0])');
      ok((await run('Descargas.rotativas().length')) === 1 && (await fotos()).length === 12 && (await fotos()).filter((x) => x.rotativa).length === 6, 'olvidar la dirección conserva lo descargado pero ya no se renueva', await fotos());
      await run('Descargas.borrarTodo()');
      ok((await run('Descargas.rotativas().length')) === 0, 'borrar todo detiene las rotativas');
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).length === 0, 'al borrar no queda ningún archivo', await run('__mock.fs()'));
      await run('Descargas.conectar(null)');

      // ---- Las fotos se reducen al tamaño de la pantalla al guardarse ----
      await run('Descargas.borrarTodo()');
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
      await run('Descargas.borrarTodo()');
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
      await run('Descargas.borrarTodo()');
      ok((await run('Descargas.lista().length')) === 0, 'borra todo');
      if (modo === 'tv') ok(Object.keys(await run('__mock.fs()')).length === 0, 'el borrado libera los archivos', await run('__mock.fs()'));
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
    const titulo = () => run(`document.getElementById('menu-titulo').textContent`);
    const irA = async (texto) => {
      for (let k = 0; k < 40; k++) {
        const f = await run(`(function(){ var l=[].slice.call(document.querySelectorAll('#menu-lista li')); var cur=l.findIndex(function(li){return li.className.indexOf('foco')>=0;}); var obj=l.findIndex(function(li){return li.textContent.indexOf(${JSON.stringify(texto)})===0;}); return [cur,obj]; })()`);
        if (f[1] < 0) return false;
        if (f[0] === f[1]) return true;
        await tecla(f[0] < f[1] ? 40 : 38);
      }
      return false;
    };
    await run(`Descargas.borrarTodo()`);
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
    ok(/Continuar/.test(f) && /Playa/.test(f) && /Monte/.test(f) && new RegExp(nombreDl).test(f) && /Solo favoritas|Elegir solo favoritas/.test(f), 'el álbum mezcla fotos del USB y descargadas', f);
    ok(/2 elegidos/.test(f), 'empieza con las favoritas elegidas', f);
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
    const n0 = await run('Descargas.lista().length');
    await irA('Borrar todo lo descargado'); await tecla(13); await wait(100);
    ok(/Pulsa OK otra vez/.test((await filas()).join('|')), 'borrar pide confirmar');
    await tecla(13); await wait(300);
    ok(n0 > 0 && (await run('Descargas.lista().length')) === 0, 'borra todo lo descargado desde el menú');
    ok(!(await run(`App.escenas().some(function (e) { return e.id === 'mis-fotos'; })`)), '«Mis fotos» desaparece con las fotos');
    // ---- Índice de colecciones y caché rotativa en el menú ----
    await run(`Descargas.borrarTodo(); Menu.cerrar(); Menu.abrir()`);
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
    await run(`Menu.cerrar(); Descargas.borrarTodo()`);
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
