// Takes the README screenshots (1920×1080) with headless Chrome/Edge.
// Toma las capturas del README (1920×1080) con Chrome/Edge sin ventana.
//
//   node tools/serve.js            (in another terminal / en otra terminal)
//   node tools/screenshots.js
//
// Needs Node 22+ (built-in WebSocket) and the videos (node tools/download-videos.js).
// CHROME=/path/to/chrome picks the browser. Chromium 69 renders like a Tizen 5.5 TV, but it has no H.264:
// first re-encode the local videos as VP9, keeping the .mp4 name (they are not in the repository):
//   ffmpeg -i in.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 24 -f webm ambiente/videos/<id>.mp4
// ONLY=home,menu takes just those shots.
'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const URL_APP = process.env.APP_URL || 'http://localhost:5180/';
const OUT = path.join(__dirname, '..', 'docs', 'screenshots');
const PORT = 9333;
const BROWSERS = [
  process.env.CHROME,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
].filter(Boolean);

const RADIO = { tipo: 'radio', nombre: 'Radio Paradise', detalle: '', url: 'https://stream.radioparadise.com/mp3-128' };
const RELOJ = { tipo: 'digital', fuente: 'sistema', tamano: 'mediano', posicion: 'abajo-izq', fecha: true, clima: true, musica: true };
const reloj = (r) => Object.assign({}, RELOJ, r);

// Own ambiences for the framed shots: public-domain paintings (NGA) + a bundled video.
// Ambientes propios para las capturas de cuadros: pinturas de dominio público (NGA) + un video.
// extra: { pared, marco, video, obras: which paintings of the collection / cuáles pinturas de la colección }
const propio = (id, nombre, modo, paspartu, coleccion, n, extra) =>
  Object.assign({ id, nombre, modo, paspartu, coleccion, n }, extra);
const PARED_GALERIA = propio('mio-galeria', 'Living room wall', 'galeria', 'blanco', 'impresionismo', 3, { obras: [4, 16, 14] }); // portrait, landscape, portrait
const CUADRO = propio('mio-cuadro', 'Marinas', 'cuadro', 'crema', 'marinas', 1);
const VIDEO = propio('mio-negro', 'Sea', 'cuadro', 'negro', null, 0, { video: 'videos/mar.mp4' });
const EN_PARED = propio('mio-pared', 'Landscapes', 'cuadro', 'crema', 'paisajes', 1, { pared: 'yeso', marco: 'madera' });
const MIOS = [PARED_GALERIA, CUADRO, VIDEO];
// Fake USB folder for the "Create ambience" wizard / carpeta de USB simulada para el asistente.
const DEMO_USB = { nombre: 'Vacaciones 2026', origen: 'usb', coleccion: 'paisajes', n: 9, videos: ['videos/mar.mp4', 'videos/bosque.mp4'] };
// A remembered collection index, as docs/ejemplos/indice-ejemplo.json / índice de colecciones recordado.
const INDICE = { titulo: 'Example index', fuente: 'DeAmbient Mode', sitio: 'https://github.com/dropdream/DeAmbient-Mode', colecciones: [
  { url: 'https://example.org/paintings.json', titulo: 'Public-domain paintings', descripcion: '', orientacion: 'landscape', n: 4 },
  { url: 'https://example.org/winter.json', titulo: 'Winter & snow', descripcion: '', orientacion: 'landscape', n: 36 },
  { url: 'https://example.org/vertical.json', titulo: 'Vertical art', descripcion: '', orientacion: 'portrait', n: 0 }
] };
const FUENTE_INDICE = { id: 'ejemplo', url: 'https://example.org/index.json', titulo: INDICE.titulo, tipo: 'indice', n: 3, indice: INDICE };
const GALERIA_ENMARCADA = { 'nga-impresionismo': { presentacion: 'enmarcada', paspartu: 'crema', marco: 'madera', pared: 'lino' } };

// Each shot: saved settings (localStorage) + what to press on the remote.
// keys: a key code; 'wait'; or { to: 'text.key' } = move the focus to the menu row with that text (a key of
// window.TEXTOS, or '=literal'). equipos: demo data for My teams (no network), see js/equipos.js.
const OK = 13, ARRIBA = 38, IZQ = 37, DER = 39;
const ir = (to) => ({ to });
const SHOTS = [
  { name: 'home', idioma: 'en', escena: 'cascada', reloj: reloj({}), musica: RADIO },
  { name: 'clock-porcelain', idioma: 'en', escena: 'niebla', reloj: reloj({ tipo: 'porcelana', posicion: 'centro' }) },
  { name: 'clock-forecast', idioma: 'en', escena: 'islandia', reloj: reloj({ tipo: 'pronostico', posicion: 'abajo-der' }) },
  { name: 'clock-ring', idioma: 'en', escena: 'galaxia', reloj: reloj({ tipo: 'anillo', posicion: 'centro' }), musica: RADIO },
  { name: 'clock-soft-dark', idioma: 'es', escena: 'bosque', reloj: reloj({ tipo: 'neumorfico-oscuro', fuente: 'quicksand' }) },
  { name: 'clock-chronograph', idioma: 'es', escena: 'atardecer', reloj: reloj({ tipo: 'cronografo', posicion: 'abajo-der', fuente: 'cormorant' }) },
  { name: 'gallery-art', idioma: 'en', escena: 'nga-impresionismo', reloj: reloj({ fuente: 'cormorant' }) },
  { name: 'gallery-space', idioma: 'en', escena: 'nasa-nebulosas', reloj: reloj({ tipo: 'orbital', posicion: 'abajo-der' }) },
  { name: 'frames-gallery', idioma: 'en', escena: 'mio-galeria', reloj: reloj({ tamano: 'pequeno' }), mios: [PARED_GALERIA] },
  { name: 'frames-single', idioma: 'es', escena: 'mio-cuadro', reloj: reloj({}), mios: [CUADRO] },
  { name: 'frames-video', idioma: 'en', escena: 'mio-negro', reloj: reloj({}), mios: [VIDEO] },
  { name: 'frames-wall', idioma: 'en', escena: 'mio-pared', reloj: reloj({}), mios: [EN_PARED], equipos: 'hoy,vivo:baloncesto,final' },
  { name: 'weather-card', idioma: 'es', escena: 'islandia', reloj: reloj({ diseno: 'tarjeta' }) },
  { name: 'weather-bar', idioma: 'en', escena: 'cascada', reloj: reloj({ diseno: 'barra' }) },
  { name: 'weather-column', idioma: 'en', escena: 'bosque', reloj: reloj({ diseno: 'columna', formatoFecha: 'corta' }) },
  { name: 'menu-weather-layout', idioma: 'es', escena: 'islandia', reloj: reloj({ diseno: 'tarjeta' }),
    keys: [DER, ir('relojClima'), OK, ir('disenoClima'), OK, ir('opciones.diseno.columna')] },
  { name: 'menu', idioma: 'en', escena: 'atardecer', reloj: reloj({ posicion: 'abajo-der' }), musica: RADIO, keys: [DER] },
  { name: 'menu-ambiences', idioma: 'en', escena: 'nga-paisajes', reloj: reloj({ posicion: 'abajo-der' }), mios: MIOS,
    keys: [DER, ir('ambientes'), OK] },
  { name: 'menu-art', idioma: 'en', escena: 'nga-impresionismo', reloj: reloj({ posicion: 'abajo-der' }), mios: MIOS,
    keys: [DER, ir('ambientes'), OK, ir('grupos.arte'), OK] },
  { name: 'menu-create', idioma: 'en', escena: 'bosque', reloj: reloj({ posicion: 'abajo-der' }), demo: true,
    keys: [DER, ir('ambientes'), OK, ir('grupos.mios'), OK, ir('crearAmbiente'), OK, 'wait', ir('=' + DEMO_USB.nombre), OK] },
  { name: 'menu-frame-style', idioma: 'en', escena: 'bosque', reloj: reloj({ posicion: 'abajo-der' }), demo: true,
    keys: [DER, ir('ambientes'), OK, ir('grupos.mios'), OK, ir('crearAmbiente'), OK, 'wait', ir('=' + DEMO_USB.nombre), OK, OK,
      ir('modos.cuadro')] },
  { name: 'menu-download', idioma: 'en', escena: 'nubes', reloj: reloj({ posicion: 'abajo-der' }), fuentes: [FUENTE_INDICE],
    keys: [DER, ir('ambientes'), OK, ir('descargarContenido'), OK, ir('=' + INDICE.titulo), OK] },
  { name: 'menu-music', idioma: 'es', escena: 'cascada', reloj: reloj({ posicion: 'abajo-der' }), musica: RADIO,
    keys: [DER, ir('musica'), OK, ARRIBA, ARRIBA, ARRIBA, ARRIBA, ARRIBA, ARRIBA, ARRIBA] },
  { name: 'menu-dimming', idioma: 'en', escena: 'cascada', reloj: reloj({ posicion: 'abajo-der' }), keys: [DER, ir('atenuacion'), OK] },
  { name: 'menu-language', idioma: 'de', escena: 'islandia', reloj: reloj({ posicion: 'abajo-der' }), keys: [DER, ir('idioma'), OK] },
  { name: 'menu-teams', idioma: 'en', escena: 'mar', reloj: reloj({ posicion: 'abajo-der' }), equipos: 'hoy,vivo:baloncesto,final',
    keys: [DER, ir('misEquipos'), OK] },
  { name: 'menu-ambience-thumbs', idioma: 'en', escena: 'cascada', reloj: reloj({ posicion: 'abajo-der' }),
    keys: [DER, ir('ambientes'), OK, ir('grupos.paisajes'), OK] },
  { name: 'menu-about', idioma: 'ja', escena: 'galaxia', reloj: reloj({ posicion: 'abajo-der' }), keys: [DER, ir('acercaDe'), OK] },
  { name: 'menu-clock-styles', idioma: 'en', escena: 'arboles', reloj: reloj({ posicion: 'centro' }),
    keys: [DER, ir('relojClima'), OK, ir('tipoReloj'), OK, ir('opciones.tipo.orbital')] },
  { name: 'panel-art', idioma: 'en', escena: 'nga-impresionismo', reloj: reloj({}), ajustes: GALERIA_ENMARCADA, keys: [IZQ] },
  { name: 'panel-frame', idioma: 'es', escena: 'nga-impresionismo', reloj: reloj({}), ajustes: GALERIA_ENMARCADA,
    keys: [IZQ, ir('marco'), OK, ir('marcos.dorado')] },
  { name: 'panel-wall', idioma: 'en', escena: 'mio-pared', reloj: reloj({}), mios: [EN_PARED],
    keys: [IZQ, ir('pared'), OK, ir('paredes.ladrillo')] },
  { name: 'panel-photos', idioma: 'en', escena: 'mio-galeria', reloj: reloj({ tamano: 'pequeno' }), mios: [PARED_GALERIA], keys: [IZQ] }
];

// Runs in the page: presses ▼/▲ until the focused menu row has that text.
const IR = `window.__ir = function (ruta) {
  var texto = ruta.charAt(0) === '=' ? ruta.slice(1) :
    ruta.split('.').reduce(function (o, k) { return o[k]; }, window.TEXTOS[JSON.parse(localStorage.getItem('ambiente.idioma'))]);
  var tecla = function (k) { document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: k, bubbles: true })); };
  var aqui = function () { var el = document.querySelector('#menu-lista li.foco .texto'); return !!el && el.firstChild.textContent === texto; };
  var i;
  if (aqui()) return true;
  for (i = 0; i < 60 && !aqui(); i++) tecla(40);
  for (i = 0; i < 60 && !aqui(); i++) tecla(38);
  return aqui();
}`;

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

async function main() {
  const exe = BROWSERS.find((b) => fs.existsSync(b));
  if (!exe) throw new Error('Chrome/Edge not found: set CHROME=/path/to/chrome');
  fs.mkdirSync(OUT, { recursive: true });

  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'deambient-shots-'));
  const browser = spawn(exe, ['--headless', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--window-size=1920,1080', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    'about:blank'], { stdio: 'ignore', windowsHide: true });

  try {
    let target;
    for (let i = 0; i < 50 && !target; i++) {
      await wait(200);
      try {
        const list = await (await fetch(`http://127.0.0.1:${PORT}/json`)).json();
        target = list.find((t) => t.type === 'page');
      } catch (e) { /* still starting */ }
    }
    if (!target) throw new Error('Could not connect to the browser');
    const c = await cdp(target.webSocketDebuggerUrl);
    await c.send('Page.enable');
    await c.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    const run = async (expr) => (await c.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

    await c.send('Page.navigate', { url: URL_APP });
    await wait(1500);

    const solo = process.env.ONLY ? process.env.ONLY.split(',') : null; // ONLY=home,menu
    for (const s of SHOTS.filter((x) => !solo || solo.includes(x.name))) {
      await run(`(() => {
        localStorage.clear();
        const set = (k, v) => localStorage.setItem('ambiente.' + k, JSON.stringify(v));
        set('idioma', ${JSON.stringify(s.idioma)});
        set('escena', ${JSON.stringify(s.escena)});
        set('reloj', ${JSON.stringify(s.reloj)});
        set('musica', ${JSON.stringify(s.musica || null)});
        set('brillo', 1);
        if (${JSON.stringify(s.name)} !== 'menu-dimming') set('atenuacion', { noche: false, minutos: 0 }); // que la hora no oscurezca la captura
        set('ajustesGaleria', ${JSON.stringify(s.ajustes || {})});
        const nga = (col, n, obras) => { const l = (window.GALERIAS_NGA || {})[col] || []; return obras ? obras.map((i) => l[i]) : l.slice(0, n); };
        const uris = (col, n, obras) => nga(col, n, obras)
          .map((o) => ({ uri: 'https://api.nga.gov/iiif/' + o[0] + '/full/!1200,1200/0/default.jpg', tipo: 'imagen' }));
        set('misAmbientes', ${JSON.stringify(s.mios || [])}.map((a) => ({ id: a.id, nombre: a.nombre, uri: 'demo', modo: a.modo,
          paspartu: a.paspartu, pared: a.pared, marco: a.marco,
          items: (a.coleccion ? uris(a.coleccion, a.n, a.obras) : []).concat(a.video ? [{ uri: a.video, tipo: 'video' }] : []) })));
        set('fuentesDescarga', ${JSON.stringify(s.fuentes || [])});
      })()`);
      await c.send('Page.reload', { ignoreCache: true });
      await wait(1500);
      // Wait for the video, photo or framed works and the weather, then hide the startup hint.
      const cuadros = s.mios && s.mios[0] && s.mios[0].modo === 'galeria' ? 3 : 1;
      const listo = await run(`new Promise((ok) => { const t0 = Date.now(); (function check() {
        const v = document.getElementById('video'), clima = document.getElementById('clima-temp');
        const b = document.body.classList;
        const listo = v.classList.contains('listo') || (b.contains('tipo-fotos') && document.querySelector('.foto.visible')) ||
          (b.contains('tipo-cuadros') && document.querySelectorAll('.cuadro.visible').length >= ${cuadros} &&
            [...document.querySelectorAll('.cuadro video')].every((x) => x.readyState >= 3));
        if (listo && clima.textContent) ok(true); else if (Date.now() - t0 > 45000) ok(false); else setTimeout(check, 250);
      })(); })`);
      if (!listo) console.warn('! ' + s.name + ': the picture or the weather did not load');
      await run(`document.getElementById('aviso').style.display = 'none'`);
      if (s.equipos) await run(`window.Equipos.demo(${JSON.stringify(s.equipos)})`);
      if (s.demo) {
        await run(`(() => { const u = ${JSON.stringify(DEMO_USB)};
          const fotos = ((window.GALERIAS_NGA || {})[u.coleccion] || []).slice(0, u.n).map((o, i) => ({
            uri: 'https://api.nga.gov/iiif/' + o[0] + '/full/!1200,1200/0/default.jpg', titulo: 'IMG_' + (2041 + i) + '.jpg', tipo: 'imagen' }));
          const videos = u.videos.map((v, i) => ({ uri: v, titulo: 'VID_' + (3107 + i) + '.mp4', tipo: 'video' }));
          window.MEDIOS_DEMO = [{ nombre: u.nombre, origen: u.origen, uri: 'demo', archivos: videos.concat(fotos) }];
        })()`);
      }
      await run(IR);
      for (const k of s.keys || []) {
        if (k === 'wait') { await wait(900); continue; }
        if (k.to) {
          if (!(await run(`window.__ir(${JSON.stringify(k.to)})`))) throw new Error(s.name + ': no menu row ' + k.to);
        } else {
          await run(`document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: ${k}, bubbles: true }))`);
        }
        await wait(150);
      }
      await wait(4800); // previews, fades and the clock's slow move / vistas previas, fundidos y el reloj
      const errores = await run(`JSON.stringify(window.App.errores().concat(window.App.fallos()))`);
      if (errores !== '[]') console.warn('! ' + s.name + ': ' + errores);
      const shot = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 });
      const file = path.join(OUT, s.name + '.jpg');
      fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
      console.log('✓', path.relative(process.cwd(), file));
    }
    c.close();
  } finally {
    browser.kill();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
