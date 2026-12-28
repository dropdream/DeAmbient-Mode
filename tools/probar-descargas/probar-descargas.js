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
function servidorFixtures() {
  return http.createServer((req, res) => {
    const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'Range', 'Access-Control-Expose-Headers': 'Content-Length, Content-Range' };
    if (req.method === 'OPTIONS') { res.writeHead(204, cors); return res.end(); }
    const u = decodeURIComponent(req.url.split('?')[0]);
    const r = RUTAS[u] || { file: u.replace(/^\//, '') };
    const f = path.join(FIX, path.basename(r.file));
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
      const dos = lista.filter((x) => x.titulo === 'Foto dos')[0];
      ok(dos && dos.autor === 'Autor de la colección' && dos.licencia === 'CC0', 'autor y licencia heredados de la colección', dos);
      ok((await run('Descargas.fuentes()')).some((x) => /coleccion\.json$/.test(x.url) && x.titulo === 'Colección de prueba' && x.n === 4), 'recuerda la dirección de la colección', await run('Descargas.fuentes()'));
      r = await descargar(BASE + 'coleccion-mala.json'); ok(!r.ok, 'colección inválida', r);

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
    ok(/foto/.test(await run(`document.getElementById('credito-titulo').textContent`)) && await run(`document.getElementById('credito').className.indexOf('visible') >= 0`), 'el crédito de la foto descargada se ve en pantalla', await run(`document.getElementById('credito').textContent`));
    // Lottie dibuja
    const lid = escenas.filter((e) => e.dl && e.tipo === 'lottie')[0].id;
    await run(`App.setEscena(${JSON.stringify(lid)})`);
    await wait(3500);
    const lc = await run(`(function(){ var c = document.querySelector('#lottie-fondo canvas'); if (!c) return null; var d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n = 0; for (var i = 3; i < d.length; i += 4) if (d[i]) n++; return { w: c.width, h: c.height, pintados: n }; })()`);
    ok(lc && lc.w === 1920 && lc.pintados > 1000, 'Lottie se dibuja en un canvas de 1920×1080', lc);
    await run(`App.setEscena('aurora')`);
    await wait(300);
    ok((await run(`document.querySelector('#lottie-fondo canvas')`)) === null, 'al salir se libera el canvas de Lottie');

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
