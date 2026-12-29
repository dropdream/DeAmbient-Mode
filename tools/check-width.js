// Opens and closes the ◀ panel and the side menu as on the TV, and checks that the page stays 1920 px wide all
// along and that each opens on screen. Anything that sticks out past the right edge, even off screen, makes the
// page wider, and the TV then shrinks the whole page to fit it, picture included. Run it before each release.
// Abre y cierra el panel ◀ y el menú lateral como en la TV, y comprueba que la página siga midiendo 1920 px todo
// el tiempo y que cada uno se abra dentro de la pantalla. Lo que sobresale por la derecha, aunque esté fuera de la
// pantalla, ensancha la página, y la TV la achica entera para mostrarla, imagen incluida. Córrelo antes de cada
// versión.
//
//   node tools/serve.js                       (in another terminal / en otra terminal)
//   node tools/check-width.js                 ·   CHROME=/path/to/chrome   ·   APP_URL=http://localhost:5180/
//
// Exit code 1 if the page grows past 1920 px, or the panel or the menu doesn't open on screen. Needs Node 22+
// (built-in WebSocket).
'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const URL_APP = process.env.APP_URL || 'http://localhost:5180/';
const PORT = 9336; // check-menu.js usa 9335: se pueden correr a la vez
const BROWSERS = [
  process.env.CHROME,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
].filter(Boolean);
const ANCHO = 1920;
const TECLA = { IZQ: 37, DER: 39, ABAJO: 40, RETURN: 10009 };

// Cada paso: qué se hace, con qué tecla, cuánto se mide y cómo debe quedar el menú. ◀ abre el panel a la
// derecha, ▶ el menú a la izquierda, y Return los cierra. Tras cerrar el panel, una espera como hasta el
// siguiente video, que es cuando en la TV se veía todo achicado.
const PASOS = [
  ['al cargar', null, 300, (e) => !e.abierto],
  ['◀ abre el panel', TECLA.IZQ, 900, (e) => e.abierto && e.panel && e.izq >= ANCHO / 2 && e.der <= ANCHO],
  ['▼ en el panel', TECLA.ABAJO, 600, (e) => e.abierto && e.panel],
  ['Return lo cierra', TECLA.RETURN, 900, (e) => !e.abierto],
  ['una espera, como hasta el siguiente video', null, 1500, (e) => !e.abierto],
  ['▶ abre el menú', TECLA.DER, 900, (e) => e.abierto && !e.panel && e.izq >= 0 && e.der <= ANCHO / 2],
  ['Return lo cierra', TECLA.RETURN, 900, (e) => !e.abierto]
];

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

// Runs in the page: from now on, the widest the page gets, sampled every 20 ms.
const MUESTREO = `(function () {
  var m = window.__anchoMaximo = { px: 0 };
  setInterval(function () { m.px = Math.max(m.px, document.documentElement.scrollWidth); }, 20);
})()`;

// Runs in the page: the widest since the step began, and where the menu is.
const LEER = `(function () {
  var r = document.getElementById('menu').getBoundingClientRect();
  return { ancho: Math.max(window.__anchoMaximo.px, document.documentElement.scrollWidth), abierto: Menu.abierto(),
    panel: document.body.classList.contains('panel-abierto'), izq: Math.round(r.left), der: Math.round(r.right) };
})()`;

async function main() {
  const exe = BROWSERS.find((b) => fs.existsSync(b));
  if (!exe) throw new Error('Chrome/Edge not found: set CHROME=/path/to/chrome');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'deambient-ancho-'));
  const browser = spawn(exe, ['--headless', '--disable-gpu', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--window-size=1920,1080', '--mute-audio', '--no-first-run', 'about:blank'], { stdio: 'ignore' });
  // Que no quede un Chrome abierto, tampoco si se corta a mitad de camino (un error, Ctrl+C).
  process.on('exit', () => browser.kill());
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1));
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
    await c.send('Emulation.setDeviceMetricsOverride', { width: ANCHO, height: 1080, deviceScaleFactor: 1, mobile: false });
    const run = async (expr) => {
      const r = await c.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
      if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description));
      return r.result.value;
    };

    await c.send('Page.navigate', { url: URL_APP });
    let lista = false;
    for (let i = 0; i < 40 && !lista; i++) {
      await wait(250);
      lista = await run(`!!(window.Menu && window.App && document.getElementById('menu'))`).catch(() => false);
    }
    if (!lista) throw new Error(`The app did not load from ${URL_APP}: is node tools/serve.js running?`);
    await wait(1500); // deja que termine de arrancar, como check-menu.js
    await run(MUESTREO);

    for (const [que, k, ms, debe] of PASOS) {
      // Se mide desde cero y se presiona la tecla en el mismo momento, para que cada paso cuente solo lo suyo.
      await run(`(function () { window.__anchoMaximo.px = 0;${k ? ` document.dispatchEvent(new KeyboardEvent('keydown', { keyCode: ${k}, bubbles: true }));` : ''} })()`);
      await wait(ms);
      const e = await run(LEER);
      const ancho = e.ancho > ANCHO, lugar = !debe(e);
      console.log(`${que}: ${e.ancho} px${ancho ? `  ✗ más de ${ANCHO}` : ''}`);
      if (lugar) console.log(`   ✗ el menú no quedó como debía: abierto ${e.abierto}, panel ${e.panel}, de x ${e.izq} a ${e.der}`);
      malos += (ancho ? 1 : 0) + (lugar ? 1 : 0);
    }
    console.log(malos ? `${malos} ${malos === 1 ? 'problema' : 'problemas'}` : `la página siguió en ${ANCHO} px de ancho`);
    c.close();
  } finally {
    browser.kill();
    await Promise.race([new Promise((ok) => (browser.exitCode !== null ? ok() : browser.once('exit', ok))), wait(5000)]);
    // Chrome's helper processes can still be writing to the profile for a moment after it has closed.
    for (let i = 0; i < 30; i++) {
      try { fs.rmSync(profile, { recursive: true, force: true }); break; } catch (e) { await wait(100); }
    }
  }
  process.exitCode = malos ? 1 : 0;
}

main().catch((e) => { console.error(e); process.exit(1); });
