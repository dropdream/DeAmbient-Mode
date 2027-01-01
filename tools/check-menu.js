// Walks every level of the side menu in every language (plus a pseudo-language that is 40 % longer and
// ends in CJK) and reports what doesn't fit: labels that overflow, titles that get cut, lists whose rows
// are cropped. Run it before each release.
// Recorre todos los niveles del menú lateral en cada idioma (y un seudo-idioma un 40 % más largo que
// termina en CJK) e informa de lo que no cabe. Córrelo antes de cada versión.
//
//   node tools/serve.js                       (in another terminal / en otra terminal)
//   node tools/check-menu.js                  (all languages / todos los idiomas)
//   LANGS=de,ja node tools/check-menu.js      ·   CHROME=/path/to/chrome (also works with an old Chromium)
//
// Exit code 1 if a label doesn't fit. Needs Node 22+ (built-in WebSocket).
'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const URL_APP = process.env.APP_URL || 'http://localhost:5180/';
const PORT = 9335;
const BROWSERS = [
  process.env.CHROME,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
].filter(Boolean);
const LANGS = (process.env.LANGS || 'es,en,it,fr,de,ja,ko,zh,pseudo').split(',');
const MAX_NIVELES = 5;   // raíz › Ambientes › Mis ambientes › ▶ álbum › Agregar fotos › carpeta

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

async function cdp(wsUrl) {
  const ws = new WebSocket(wsUrl);
  await new Promise((ok, fail) => { ws.onopen = ok; ws.onerror = fail; });
  let id = 0;
  const pending = new Map();
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  };
  const send = (method, params = {}) => new Promise((ok, fail) => {
    const n = ++id;
    pending.set(n, (msg) => (msg.error ? fail(new Error(method + ': ' + msg.error.message)) : ok(msg.result)));
    ws.send(JSON.stringify({ id: n, method, params }));
  });
  return { send, close: () => ws.close() };
}

// Runs in the page: the seudo-idioma (+40 % and a CJK tail) built from the Spanish texts.
const PSEUDO = `(function () {
  function largo(s) { var extra = Math.ceil(s.length * 0.4); return s + new Array(extra + 1).join('·').replace(/·/g, 'x').slice(0, extra) + '漢字'; }
  function conv(o) {
    if (typeof o === 'string') return o.length > 2 ? largo(o) : o;
    if (typeof o === 'function') return function () { var r = o.apply(null, arguments); return typeof r === 'string' ? largo(r) : r; };
    if (Array.isArray(o)) return o.map(conv);
    var r = {}; for (var k in o) r[k] = conv(o[k]); return r;
  }
  var p = conv(window.TEXTOS.es); p.nombreIdioma = 'Pseudo'; p.dias = window.TEXTOS.es.dias; p.diasCortos = window.TEXTOS.es.diasCortos;
  p.diasAbrev = window.TEXTOS.es.diasAbrev; p.meses = window.TEXTOS.es.meses; p.mesesCortos = window.TEXTOS.es.mesesCortos;
  p.fecha = window.TEXTOS.es.fecha; p.fechaCorta = window.TEXTOS.es.fechaCorta; p.fechaSemana = window.TEXTOS.es.fechaSemana;
  window.TEXTOS.pseudo = p; window.App.setIdioma('pseudo');
})()`;

// Runs in the page: what doesn't fit in the open level.
const MEDIR = `(function () {
  var r = [];
  var titulo = document.getElementById('menu-titulo');
  if (titulo.scrollWidth > titulo.clientWidth + 1) r.push({ que: 'título cortado', texto: titulo.textContent });
  [].slice.call(document.querySelectorAll('#menu-lista li')).forEach(function (li) {
    var t = li.querySelector('.texto');
    if (t) {
      var lh = parseFloat(getComputedStyle(t).lineHeight) || 40;
      var det = t.querySelector('small');
      var abajo = t.querySelector('.valor'); // (un valor que no cabe al lado baja a una segunda línea)
      var alto = t.offsetHeight - (det ? det.offsetHeight + 2 : 0) - (abajo ? abajo.offsetHeight : 0);
      if (t.scrollWidth > t.clientWidth + 1) r.push({ que: 'etiqueta desborda', texto: t.firstChild.textContent });
      else if (alto > lh * 2.2 && li.className.indexOf('dato') < 0) r.push({ que: 'etiqueta en 3+ líneas', texto: t.firstChild.textContent }); // (los datos de una obra pueden ser largos: pasan a varias líneas)
    }
    [].slice.call(li.querySelectorAll('.valor, small')).forEach(function (el) {
      if (li.className.indexOf('lectura') >= 0) return;
      if (el.scrollWidth > el.clientWidth + 1) r.push({ que: 'valor/detalle se desplaza', texto: el.textContent });
    });
  });
  return r;
})()`;

async function main() {
  const exe = BROWSERS.find((b) => fs.existsSync(b));
  if (!exe) throw new Error('Chrome/Edge not found: set CHROME=/path/to/chrome');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'deambient-menu-'));
  const browser = spawn(exe, ['--headless', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--window-size=1920,1080', '--mute-audio', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  let malos = 0;
  try {
    let target;
    for (let i = 0; i < 60 && !target; i++) {
      await wait(250);
      try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page'); } catch (e) { /* still starting */ }
    }
    if (!target) throw new Error('Could not connect to the browser');
    const c = await cdp(target.webSocketDebuggerUrl);
    await c.send('Page.enable'); await c.send('Runtime.enable');
    await c.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    const run = async (expr) => {
      const r = await c.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description));
      return r.result.value;
    };
    const tecla = async (k) => { await run(`document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: ${k}, bubbles: true }))`); await wait(60); };

    // Own ambience, favourite radio and long city so every kind of row exists.
    // 1.12.1: además, un álbum con fotos descargadas (una rotativa) y del USB, para sus niveles de edición.
    const MIOS = [{ id: 'mio-a', nombre: 'Vacaciones 2026', uri: 'u', modo: 'galeria', paspartu: 'blanco',
      items: [1, 2, 3].map((i) => ({ uri: 'icon.png?' + i, tipo: 'imagen' })) },
    { id: 'mio-b', nombre: 'Un nombre de álbum de cuarenta letras aquí', uri: '', modo: 'pantalla', paspartu: 'blanco',
      items: [{ uri: 'icon.png?d5', tipo: 'imagen', titulo: 'Obra que rota', autor: 'Autora de prueba', dl: 'd5' },
        { uri: 'icon.png?ya', tipo: 'imagen', titulo: 'Borrada de la TV', dl: 'no-esta' },
        { uri: 'file:///opt/media/USBDriveA1/playa.jpg', tipo: 'imagen' }, { uri: 'icon.png?u1', tipo: 'imagen' }] }];
    const FAV = [{ nombre: 'Radio Paradise Mellow Mix', url: 'https://x.example/s', detalle: 'CL · MP3 128k' }];
    // Downloaded content (1.10.0): one of each kind, a remembered address and a favourite, so every row of the new levels exists.
    const mk = (id, clase, formato, titulo) => ({ id, clase, formato, url: 'https://ejemplo.org/' + id, nombre: '', ruta: '', uri: 'icon.png?' + id, titulo, autor: 'Autora de prueba',
      licencia: 'CC BY 4.0', museo: 'Museo de prueba con un nombre bastante largo', procedencia: 'ejemplo.org', bytes: 2400000, w: 1920, h: 1080, fecha: 1, fuente: 'f1',
      antes: clase === 'foto' ? { bytes: 8400000, w: 5000, h: 3333 } : undefined });
    const T120 = 'Un título de ciento veinte caracteres como máximo, que es lo que admite una colección, para comprobar que nada se rompe en pantalla ni en el menú';
    const DESCARGAS = [Object.assign(mk('d1', 'foto', 'jpg', T120.slice(0, 119) + '…'), { fuente: 'f3', rotativa: true }), mk('d2', 'animado', 'webp-anim', 'Animación'),
      mk('d3', 'lottie', 'json', 'Lottie'), mk('d4', 'video', 'mp4', 'Video descargado'),
      Object.assign(mk('d5', 'foto', 'jpg', 'Obra que rota'), { fuente: 'f3', rotativa: true })];
    // 1.11.0: un índice de colecciones y una colección con caché rotativa, para recorrer sus niveles.
    const COLS = [{ url: 'https://ejemplo.org/a.json', titulo: T120.slice(0, 119) + '…', descripcion: T120.slice(0, 119) + '…', orientacion: 'landscape', n: 36 },
      { url: 'https://ejemplo.org/b.json', titulo: 'Arte vertical', descripcion: '', orientacion: 'portrait', n: 20 },
      { url: 'https://ejemplo.org/c.json', titulo: 'Mixta', descripcion: 'Sin cantidad', orientacion: 'mixed', n: 0 }];
    const LISTA = Array.from({ length: 20 }, (_, i) => ({ url: 'https://ejemplo.org/f' + i + '.jpg', titulo: 'Obra ' + i, autor: 'A', licencia: '', museo: '', fuente: '', tipo: 'photo' }));
    const FUENTES = [{ id: 'f1', url: 'https://raw.githubusercontent.com/usuario/repositorio/main/coleccion.json', titulo: 'Colección de prueba', n: 4, fecha: 1 },
      { id: 'f2', url: 'https://ejemplo.org/indice.json', titulo: 'Índice de prueba con un nombre bastante largo', tipo: 'indice', n: 3, fecha: 1,
        indice: { titulo: 'Índice de prueba con un nombre bastante largo', fuente: 'Fuente de prueba', sitio: 'https://ejemplo.org', colecciones: COLS } },
      { id: 'f3', url: 'https://ejemplo.org/rotativa.json', titulo: T120.slice(0, 119) + '…', n: 1, fecha: 1,
        rot: { n: 12, lista: LISTA, orden: LISTA.map((_, i) => i), pos: 12, ultima: Date.now() - 86400000, proxima: 0, fallos: 1, estado: 'red', vuelta: 1 } }];
    const MEDIOS = [{ nombre: 'Vacaciones 2026', origen: 'usb', uri: 'file:///usb/v', archivos: [1, 2, 3].map((i) => ({ uri: 'icon.png?u' + i, titulo: 'Foto ' + i, tipo: 'imagen' })) }];

    for (const l of LANGS) {
      await c.send('Page.navigate', { url: URL_APP });
      await wait(700);
      await run(`(function () { localStorage.clear(); var s = function (k, v) { localStorage.setItem('ambiente.' + k, JSON.stringify(v)); };
        s('idioma', '${l === 'pseudo' ? 'es' : l}'); s('escena', 'aurora'); s('misAmbientes', ${JSON.stringify(MIOS)}); s('favoritas', ${JSON.stringify(FAV)}); s('descargas', ${JSON.stringify(DESCARGAS)}); s('fuentesDescarga', ${JSON.stringify(FUENTES)}); s('fotosFavoritas', { 'icon.png?d1': 1 });
        s('atenuacion', { noche: true, desde: 23, hasta: 7, nivelNoche: 35, minutos: 10, nivelInactivo: 15 }); })()`);
      await c.send('Page.reload', { ignoreCache: true });
      await wait(1500);
      await run(`window.MEDIOS_DEMO = ${JSON.stringify(MEDIOS)}`);
      if (l === 'pseudo') await run(PSEUDO);
      await tecla(39);
      const problemas = [];
      let niveles = 0;
      const filaConFoco = () => run(`[].slice.call(document.querySelectorAll('#menu-lista li')).findIndex(function (li) { return li.className.indexOf('foco') >= 0; })`);
      const enfocar = async (i) => {
        for (let k = 0; k < 60; k++) {
          const f = await filaConFoco();
          if (f === i) break;
          await tecla(f < i ? 40 : 38);
        }
      };
      // El nombre de un álbum abre el teclado solo: se suelta antes de volver (con el foco en el campo, ◀ mueve el cursor).
      const soltar = () => run(`(function () { var i = document.getElementById('buscar'); if (i) i.blur(); })()`);
      // Depth-first walk: enter every row that opens a submenu (with OK, or with ▶ if it has options), measure, go back.
      async function nivel(ruta, prof, volver) {
        niveles++;
        await wait(120);
        const m = await run(MEDIR);
        const tit = await run(`document.getElementById('menu-titulo').textContent`);
        m.forEach((x) => problemas.push({ ruta: ruta.concat(tit).join(' › '), ...x }));
        if (prof >= MAX_NIVELES) return;
        const n = await run(`document.querySelectorAll('#menu-lista li').length`);
        for (let i = 0; i < n; i++) {
          for (const [clase, entrar] of [['con-sub', 13], ['con-opciones', volver === 37 ? 39 : 37]]) {
            const es = await run(`(function () { var li = document.querySelectorAll('#menu-lista li')[${i}]; return !!li && li.className.indexOf('${clase}') >= 0 && li.className.indexOf('lectura') < 0; })()`);
            if (!es) continue;
            await enfocar(i);
            const sig = await run(`document.getElementById('menu-titulo').textContent`);
            await tecla(entrar);
            const nuevo = await run(`document.getElementById('menu-titulo').textContent`);
            if (nuevo === sig && prof > 0) continue; // did not open a level
            await nivel(ruta.concat(sig || 'menu'), prof + 1, volver);
            await soltar();
            await tecla(volver);
          }
        }
      }
      await nivel([], 0, 37);
      // Panel de la derecha (◀): ambiente propio con cuadros, galería de arte enmarcada y galería entera. Entra con OK y vuelve con ▶.
      await run(`Menu.cerrar()`);
      for (const [escena, ajustes] of [['mio-a', { modo: 'cuadro' }], ['mio-b', { modo: 'pantalla' }], ['nga-impresionismo', { presentacion: 'enmarcada' }], ['nasa-nebulosas', {}], ['mis-fotos', {}]]) {
        await run(`App.setEscena('${escena}'); ${Object.keys(ajustes).length ? `App.setAjustes(${JSON.stringify(ajustes)});` : ''}`);
        await wait(300);
        await tecla(37);
        await nivel(['panel ' + escena], 0, 39);
        await run(`Menu.cerrar()`);
      }
      // 1.12.1: lo que solo se ve a veces: los dos segundos OK (con su aviso de obras que podrán renovarse) y la lista sin USB.
      const medirAhora = async (ruta) => { (await run(MEDIR)).forEach((x) => problemas.push({ ruta, ...x })); niveles++; };
      const filaDe = (texto) => run(`[].slice.call(document.querySelectorAll('#menu-lista li')).findIndex(function (li) { var t = li.querySelector('.texto'); return !!t && t.firstChild.textContent === ${texto}; })`);
      const ir = async (texto) => { const i = await filaDe(texto); if (i < 0) throw new Error(l + ': no está la fila ' + texto); await enfocar(i); };
      await run(`App.setEscena('mio-b')`); await wait(900);
      await tecla(37); await wait(300);
      await ir('App.t().quitarEstaFoto'); await tecla(13); await medirAhora('panel · confirmar quitar');
      await ir('App.t().editarAlbum'); await tecla(37); await ir('App.t().eliminarAlbum'); await tecla(13); await medirAhora('panel · confirmar eliminar');
      await run(`Menu.cerrar(); Fotos.simular({ carpetas: [], usb: false })`);
      await tecla(39); await ir('App.t().ambientes'); await tecla(13); await ir('App.t().grupos.mios'); await tecla(13); await wait(400);
      if (!(await run(`document.getElementById('menu-lista').textContent.indexOf(App.t().sinUsb) >= 0`))) throw new Error(l + ': la lista sin USB no lo dice');
      await medirAhora('lista sin USB');
      await run(`Menu.cerrar(); Fotos.simular(null)`);
      const duros = problemas.filter((p) => p.que !== 'valor/detalle se desplaza');
      malos += duros.length;
      console.log(`${l}: ${niveles} niveles, ${duros.length} problemas, ${problemas.length - duros.length} valores largos (se desplazan con el foco)`);
      duros.forEach((p) => console.log(`   ✗ ${p.ruta} · ${p.que}: «${p.texto}»`));
    }
    c.close();
  } finally {
    browser.kill();
  }
  process.exitCode = malos ? 1 : 0;
}

main().catch((e) => { console.error(e); process.exit(1); });
