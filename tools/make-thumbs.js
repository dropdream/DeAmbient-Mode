// Makes the 16:9 thumbnails of the menu (ambiente/thumbs/<id>.jpg, 192×108) with headless Chrome/Edge.
// Genera las miniaturas 16:9 del menú (ambiente/thumbs/<id>.jpg, 192×108) con Chrome/Edge sin ventana.
//
//   node tools/serve.js            (in another terminal / en otra terminal)
//   node tools/make-thumbs.js      (all / todas)   ·   ONLY=cascada,nasa-nebulosas node tools/make-thumbs.js
//
// Each ambience is opened in the real app and one frame is captured, so the thumbnail is what you'd see.
// Videos stream from Pixabay (needs internet and a Chrome with H.264, i.e. Chrome, not Chromium);
// galleries load their first artwork. New ids from the catalog just need this script run again.
// Needs Node 22+ (built-in WebSocket).
'use strict';

const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const URL_APP = process.env.APP_URL || 'http://localhost:5180/';
const OUT = path.join(__dirname, '..', 'ambiente', 'thumbs');
const PORT = 9334;
const BROWSERS = [
  process.env.CHROME,
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium'
].filter(Boolean);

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
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'deambient-thumbs-'));
  const browser = spawn(exe, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
    '--window-size=1920,1080', '--hide-scrollbars', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    'about:blank'], { stdio: 'ignore' });
  try {
    let target;
    for (let i = 0; i < 50 && !target; i++) {
      await wait(200);
      try { target = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((t) => t.type === 'page'); } catch (e) { /* still starting */ }
    }
    if (!target) throw new Error('Could not connect to the browser');
    const c = await cdp(target.webSocketDebuggerUrl);
    await c.send('Page.enable');
    await c.send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    const run = async (expr) => (await c.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

    await c.send('Page.navigate', { url: URL_APP });
    await wait(1500);
    const todas = await run(`App.escenas().filter(function (e) { return e.tipo === 'video' || e.galeria; })
      .map(function (e) { return { id: e.id, video: e.tipo === 'video' }; })`);
    const solo = process.env.ONLY ? process.env.ONLY.split(',') : null;

    for (const e of todas.filter((x) => !solo || solo.includes(x.id))) {
      await run(`(() => {
        localStorage.clear();
        const set = (k, v) => localStorage.setItem('ambiente.' + k, JSON.stringify(v));
        set('escena', ${JSON.stringify(e.id)}); set('idioma', 'en'); set('brillo', 1);
        set('atenuacion', { noche: false, minutos: 0 });
      })()`);
      await c.send('Page.reload', { ignoreCache: true });
      await wait(1500);
      const listo = await run(`new Promise((ok) => { const t0 = Date.now(); (function check() {
        const v = document.getElementById('video');
        const hecho = ${e.video} ? v.classList.contains('listo') && v.currentTime > 2 : !!document.querySelector('.foto.visible');
        if (hecho || Date.now() - t0 > 60000) ok(!!hecho); else setTimeout(check, 250);
      })(); })`);
      if (!listo) { console.log('✗', e.id, '(timed out / sin imagen)'); continue; }
      await wait(e.video ? 300 : 1800);
      await run(`['panel', 'aviso', 'credito', 'barra-clima', 'menu'].forEach((id) => { const n = document.getElementById(id); if (n) n.style.display = 'none'; })`);
      await wait(200);
      const shot = await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 72,
        clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 0.1 } });
      const file = path.join(OUT, e.id + '.jpg');
      fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
      console.log('✓', path.relative(process.cwd(), file), fs.statSync(file).size + ' B');
    }
    c.close();
  } finally {
    browser.kill();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
