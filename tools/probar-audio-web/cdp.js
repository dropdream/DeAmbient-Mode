// Mínimo cliente del protocolo DevTools (Node 22+: WebSocket incluido) para manejar el Chromium 69 en modo headless.
const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');

function pedir(puerto, ruta) {
  return new Promise((ok, mal) => {
    http.get({ host: '127.0.0.1', port: puerto, path: ruta }, (r) => {
      let t = ''; r.on('data', (c) => { t += c; }); r.on('end', () => ok(t));
    }).on('error', mal);
  });
}
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

async function lanzar(exe, perfil, puerto) {
  fs.mkdirSync(perfil, { recursive: true });
  // --mute-audio: el reloj de audio corre igual pero no suena en la PC.
  const proc = spawn(exe, ['--headless', '--disable-gpu', '--no-first-run', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    '--remote-debugging-port=' + puerto, '--user-data-dir=' + perfil, 'about:blank'], { stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { const v = JSON.parse(await pedir(puerto, '/json/version')); return { proc, version: v.Browser }; } catch (e) { await dormir(200); }
  }
  proc.kill();
  throw new Error('Chromium no arrancó');
}

// Una pestaña: evaluar expresiones, esperar condiciones, recoger consola y errores de script.
async function pestana(puerto, url, antes) {
  const t = JSON.parse(await pedir(puerto, '/json/new?about:blank'));
  const ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = mal; });
  let n = 0;
  const esperando = {}, consola = [], errores = [];
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && esperando[d.id]) { esperando[d.id](d); delete esperando[d.id]; return; }
    if (d.method === 'Runtime.consoleAPICalled') consola.push(d.params.type + ': ' + d.params.args.map((a) => a.value !== undefined ? a.value : a.description).join(' '));
    if (d.method === 'Runtime.exceptionThrown') { const e = d.params.exceptionDetails; errores.push((e.exception && e.exception.description) || e.text); }
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error') consola.push('log-error: ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
  };
  const cmd = (method, params) => new Promise((ok) => { const id = ++n; esperando[id] = ok; ws.send(JSON.stringify({ id, method, params: params || {} })); });
  await cmd('Runtime.enable'); await cmd('Page.enable'); await cmd('Log.enable');
  if (antes) await cmd('Page.addScriptToEvaluateOnNewDocument', { source: antes });
  await cmd('Page.navigate', { url });
  const api = {
    consola, errores,
    async ev(expr) {
      const r = await cmd('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.result.exceptionDetails) throw new Error('evaluar: ' + expr + ' → ' + ((r.result.exceptionDetails.exception || {}).description || r.result.exceptionDetails.text));
      return r.result.result.value;
    },
    async esperar(expr, ms, nombre) {
      const t0 = Date.now();
      while (Date.now() - t0 < ms) {
        let v; try { v = await api.ev(expr); } catch (e) { v = false; }
        if (v) return v;
        await dormir(200);
      }
      throw new Error('tiempo agotado esperando: ' + (nombre || expr));
    },
    cerrar: async () => { try { ws.close(); } catch (e) { /* ya cerrada */ } try { await pedir(puerto, '/json/close/' + t.id); } catch (e) { /* ya cerrada */ } }
  };
  return api;
}

module.exports = { lanzar, pestana, pedir, dormir };
