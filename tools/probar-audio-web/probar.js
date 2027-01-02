// Pruebas de lógica de la música por Web Audio y del fotograma fijo, con el Chromium 69 de la PC en headless (sin ventanas).
// Verifican comportamiento, NO rendimiento: los fps y la memoria solo valen en la TV.
//
//   node tools/probar-audio-web/probar.js [escenario ...]
//   CHROMIUM  ruta del chrome.exe 69 (por defecto C:\Users\enria\chromium-69\chrome-win32\chrome.exe)
//   AUDIO_DIR carpeta con radio.mp3, radio.aac, pista1.mp3, pista2.mp3 (ver README.md)
//   TEMP_DIR  perfil temporal del navegador (por defecto una carpeta del sistema; nunca el del autor)
const { spawn } = require('child_process');
const http = require('http');
const os = require('os');
const path = require('path');
const { lanzar, pestana, dormir } = require('./cdp.js');

const EXE = process.env.CHROMIUM || 'C:/Users/enria/chromium-69/chrome-win32/chrome.exe';
const AUDIO_DIR = process.env.AUDIO_DIR;
const PUERTO = Number(process.env.PUERTO) || 5290, DEBUG = 9333;
const APP = 'http://127.0.0.1:' + PUERTO, RADIO = 'http://127.0.0.1:' + (PUERTO + 1);
if (!AUDIO_DIR) { console.error('Falta AUDIO_DIR (ver README.md)'); process.exit(2); }

const resultados = [];
function ok(cond, nombre, detalle) {
  resultados.push({ nombre, ok: !!cond, detalle });
  console.log((cond ? '  ✔ ' : '  ✘ ') + nombre + (detalle !== undefined ? '  → ' + (typeof detalle === 'string' ? detalle : JSON.stringify(detalle)) : ''));
}
function get(ruta) { return new Promise((r) => http.get(APP + ruta, (x) => { let t = ''; x.on('data', (c) => { t += c; }); x.on('end', () => r(t)); })); }
// Chromium hace por su cuenta un HEAD a la raíz del origen de la radio: no es de la app.
const conexiones = async () => JSON.parse(await get('/_estado')).filter((c) => c.ruta !== '/');

// Semilla de localStorage antes de que cargue la app.
function semilla(o) {
  return 'localStorage.clear();' + Object.keys(o).map((k) => 'localStorage.setItem(' + JSON.stringify(k) + ',' + JSON.stringify(JSON.stringify(o[k])) + ');').join('');
}
const VIDEO = { 'ambiente.escena': 'bokeh' };

const VID = "document.getElementById('video')";
const cuadros = () => `${VID}.webkitDecodedFrameCount`;
// Decodificador falso (escenarios "decodificador-…"): window.__dec.colgar(n) = la llamada n no responde nunca;
// __dec.retraso(n) = responde con esos ms de retraso. Además recoge en __log lo que la app enviaría al log-server.
const DECODIFICADOR = `(function () {
  var P = (window.BaseAudioContext || window.AudioContext).prototype, real = P.decodeAudioData;
  window.__dec = { n: 0, colgadas: 0, tardias: 0, colgar: function () { return false; }, retraso: function () { return 0; } };
  P.decodeAudioData = function (b, ok, mal) {
    var d = window.__dec, n = d.n++;
    if (d.colgar(n)) { d.colgadas++; return new Promise(function () {}); }
    var r = d.retraso(n);
    if (!r) return real.call(this, b, ok, mal);
    return real.call(this, b, function (buf) { setTimeout(function () { d.tardias++; ok(buf); }, r); }, mal);
  };
  var amb;
  Object.defineProperty(window, 'AMBIENTE', { configurable: true, get: function () { return amb; }, set: function (v) { v.diagnostico = '/_log'; amb = v; } });
  window.__log = [];
  var enviar = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (t) { if (typeof t === 'string' && t.indexOf('[audio]') >= 0) window.__log.push(t); return enviar.apply(this, arguments); };
})();`;
const fino = 'AudioWeb.estado()';
// Vigila durante "ms" que lo que espera en memoria no crece sin límite y que nada se descuenta dos veces.
async function vigilarMemoria(p, ms) {
  const m = { listos_s: 0, adelante_s: 0, en_vuelo_min: 0, en_vuelo_s_min: 0 };
  for (let t = 0; t < ms; t += 250) {
    const e = await p.ev(fino);
    if (e.activo) {
      m.listos_s = Math.max(m.listos_s, e.listos_s); m.adelante_s = Math.max(m.adelante_s, e.adelante_s);
      m.en_vuelo_min = Math.min(m.en_vuelo_min, e.en_vuelo); m.en_vuelo_s_min = Math.min(m.en_vuelo_s_min, e.en_vuelo_s);
    }
    await dormir(250);
  }
  return m;
}
const acotada = (m) => m.listos_s <= 15 && m.adelante_s <= 20 && m.en_vuelo_min >= 0 && m.en_vuelo_s_min > -0.001;

const web = '(function(){var e=AudioWeb.estado();return {empalmado:e.empalmado,activo:e.activo,suena:e.suena,huecos:e.huecos,vol:e.vol,pausado:e.pausado,ctx:e.ctx_estado,t:e.ctx_t,err:e.error,fmt:e.formato,adelante:e.adelante_s,decod:e.decod_ms,decSeg:e.decod_seg}})()';
const quietoActivo = "document.getElementById('quieto').classList.contains('activo')";
const motor = 'Musica.estado().motor';

async function videoCorre(p, ms, nombre) {
  const a = await p.ev(cuadros()); await dormir(ms || 3000); const b = await p.ev(cuadros());
  ok(b - a >= (ms || 3000) / 1000 * 15, 'el video de fondo avanza (' + (nombre || '') + ')', (b - a) + ' cuadros en ' + (ms || 3000) + ' ms');
}
async function videoParado(p, ms, nombre) {
  const a = await p.ev(cuadros()); await dormir(ms || 2000); const b = await p.ev(cuadros());
  ok(b - a <= 2, 'el video está suelto/quieto (' + (nombre || '') + ')', (b - a) + ' cuadros');
}
async function negro(p) {   // brillo máximo del fotograma fijo (el canvas es del mismo origen: se puede leer)
  return p.ev("(function(){var g=document.getElementById('video-quieto').getContext('2d');var d=g.getImageData(0,0,1920,1080).data,m=0,i;for(i=0;i<d.length;i+=4*997)m=Math.max(m,d[i],d[i+1],d[i+2]);return m})()");
}

const escenarios = {
  // Radio MP3 por Web Audio con el video a la vez.
  async 'web-radio'(p) {
    await p.ev(`Musica.reproducirRadio({nombre:'MP3', url:'${RADIO}/mp3'}); 1`);
    await p.esperar(web + '.suena', 15000, 'suena');
    ok(await p.ev(motor) === 'web', 'motor Web Audio');
    ok(!(await p.ev(quietoActivo)), 'el fondo sigue siendo el video (sin fotograma fijo)');
    await videoCorre(p, 4000, 'con la radio');
    await dormir(8000);
    const w = await p.ev(web);
    ok(w.huecos === 0 && w.suena && w.ctx === 'running', 'sin huecos tras ~15 s', w);
    ok(w.fmt === 'mp3', 'formato reconocido por los bytes', w.fmt);
    const f = await p.ev('AudioWeb.estado()');
    ok(f.colgados === 0 && f.listos_s < 3 && f.adelante_s <= 15, 'emisora normal: ningún trozo saltado ni cola en espera', { colgados: f.colgados, listos_s: f.listos_s, adelante_s: f.adelante_s });
    const e = await p.ev('Musica.estado()');
    ok(e.motor === 'web' && e.pausado === false && e.listo === 4 && e.tiempo > 5 && e.src.indexOf('/mp3') > 0, 'Musica.estado() con los mismos campos', e);
    ok((await conexiones()).filter((c) => c.ruta === '/mp3').length === 1, 'una sola conexión a la radio');
  },

  // Pausa (corta y reconecta), cambio de emisora y volumen.
  async 'web-controles'(p) {
    await p.ev(`Musica.reproducirRadio({nombre:'A', url:'${RADIO}/mp3?a'}); 1`);
    await p.esperar(web + '.suena', 15000, 'suena A');
    await dormir(3000);
    await p.ev('Musica.alternar(); 1');
    let w = await p.ev(web);
    ok(w.activo === false, 'pausar una radio la corta (no queda colchón viejo)');
    ok(await p.ev('Musica.pausada()'), 'Musica.pausada()');
    await dormir(1500);
    let cx = await conexiones();
    ok(cx[0].cerrada === 'cliente', 'la conexión se cerró al pausar', cx[0].cerrada);
    await videoCorre(p, 2000, 'en pausa');
    await p.ev('Musica.alternar(); 1');
    await p.esperar(web + '.suena', 15000, 'suena tras reanudar');
    cx = await conexiones();
    ok(cx.length === 2, 'al reanudar se reconecta (conexión nueva)', cx.map((c) => c.ruta + ':' + c.cerrada));
    const v = await p.ev('Musica.volumen(0.3)');
    ok(v === 0.3 && (await p.ev(web)).vol === 0.3, 'volumen', v);
    await p.ev(`Musica.reproducirRadio({nombre:'B', url:'${RADIO}/mp3?b'}); 1`);
    await p.esperar(web + '.suena', 15000, 'suena B');
    cx = await conexiones();
    ok(cx.length === 3 && cx[1].cerrada === 'cliente', 'cambio de emisora: la anterior se cierra, una sola activa', cx.map((c) => c.cerrada));
    ok((await p.ev(web)).vol === 0.3, 'el volumen se conserva al cambiar de emisora');
    ok(await p.ev('Musica.titulo()') === 'B', 'título');
    await videoCorre(p, 3000, 'tras cambiar');
  },

  // La emisora corta la conexión: reconecta solo, empalmando con lo que quedaba en el colchón.
  async 'web-corte-de-red'(p) {
    await p.ev(`Musica.reproducirRadio({nombre:'Cortada', url:'${RADIO}/cortada'}); 1`);
    await p.esperar(web + '.suena', 15000, 'suena');
    // espera la segunda conexión (la primera se corta a los 7 s; el reintento llega 3 s después)
    let cx;
    for (let i = 0; i < 60; i++) { cx = await conexiones(); if (cx.length >= 2) break; await dormir(500); }
    ok(cx.length >= 2 && cx[0].cerrada === 'cortada', 'tras el corte se reconecta sola', cx.map((c) => c.cerrada));
    await p.esperar(web + '.suena', 15000, 'suena tras reconectar');
    await dormir(6000);
    const w = await p.ev(web);
    ok(w.suena && w.err === null && w.ctx === 'running', 'sigue sonando tras la reconexión', w);
    ok(await p.ev(motor) === 'web', 'sigue en Web Audio');
    // El primer reintento es a los 0,5 s: el colchón de la sesión cortada (≥2 s) todavía suena y la nueva sigue justo después.
    ok(w.empalmado === true && w.huecos === 0, 'la reconexión empalma con el colchón (sin hueco audible)', { empalmado: w.empalmado, huecos: w.huecos });
    await videoCorre(p, 3000, 'tras el corte');
  },

  // CORS bloqueado: cae al <audio> con el fotograma fijo y lo recuerda.
  async 'respaldo-sin-cors'(p) {
    const url = RADIO + '/mp3-sin-cors';
    await p.ev(`Musica.reproducirRadio({nombre:'Sin CORS', url:'${url}'}); 1`);
    await p.esperar(motor + "==='audio'", 15000, 'pasa al reproductor normal');
    await p.esperar(quietoActivo, 15000, 'fotograma fijo');
    ok(true, 'cayó al <audio> y se mostró el fotograma fijo');
    ok(await p.ev(`${VID}.getAttribute('src')`) === null, 'el video se soltó (decodificador libre)');
    const m = await negro(p);
    ok(m > 8, 'el fotograma capturado no es negro', 'brillo máx. ' + m);
    await p.esperar('(function(){var e=Musica.estado();return e.pausado===false&&e.listo>=3&&e.tiempo>1})()', 15000, '<audio> sonando');
    ok(true, 'el <audio> suena (readyState≥3, avanza)');
    await videoParado(p, 1500, 'en fotograma fijo');
    const rec = await p.ev("localStorage.getItem('ambiente.radioNormal')");
    ok(rec && rec.indexOf('mp3-sin-cors') > 0, 'la emisora queda recordada como "reproductor normal"', rec);
    // Parar la música: vuelve el video
    await p.ev('Musica.detener(); 1');
    await p.esperar(`${VID}.getAttribute('src') && ${VID}.classList.contains('listo')`, 8000, 'vuelve el video');
    await p.esperar('!(' + quietoActivo + ')', 8000, 'se oculta el fotograma');
    await videoCorre(p, 3000, 'tras parar la música');
    // Segunda vez: ni lo intenta por Web Audio
    const antes = (await conexiones()).length;
    await p.ev(`Musica.reproducirRadio({nombre:'Sin CORS', url:'${url}'}); 1`);
    await p.esperar(quietoActivo, 15000, 'fotograma fijo otra vez');
    await dormir(1500);
    const despues = (await conexiones()).length;
    ok(await p.ev(motor) === 'audio' && despues - antes === 1, 'no reintenta Web Audio con una emisora recordada', 'conexiones +' + (despues - antes));
  },

  // Pausar/reanudar en respaldo, y cambiar de ambiente con el fotograma fijo.
  async 'respaldo-pausa-y-ambientes'(p) {
    await p.ev(`Musica.reproducirRadio({nombre:'Sin CORS', url:'${RADIO}/mp3-sin-cors'}); 1`);
    await p.esperar(quietoActivo, 20000, 'fotograma fijo');
    await p.ev('Musica.alternar(); 1');                       // pausa
    await p.esperar(`${VID}.getAttribute('src') && ${VID}.classList.contains('listo')`, 8000, 'vuelve el video al pausar');
    await p.esperar('!(' + quietoActivo + ')', 8000, 'oculta el fotograma al pausar');
    ok(true, 'al pausar la música vuelve el video');
    await p.ev('Musica.alternar(); 1');                       // reanuda
    await p.esperar(quietoActivo, 20000, 'fotograma fijo al reanudar');
    await p.esperar('Musica.estado().pausado===false&&Musica.estado().listo>=3', 15000, '<audio> sonando tras reanudar');
    ok(true, 'al reanudar: fotograma fijo y vuelve a sonar');
    // Otro ambiente de video con la música sonando
    await p.ev("App.setEscena('hexagonos'); 1");
    await p.esperar('!(' + quietoActivo + ')', 3000, 'el fotograma se quita al cambiar de ambiente');
    await p.esperar(quietoActivo + ` && ${VID}.getAttribute('src')===null`, 20000, 'se congela el video nuevo');
    ok(await p.ev('Musica.estado().pausado') === false, 'ambiente de video nuevo: otra vez fotograma fijo y la música sigue');
    // Ambiente sin video con la música sonando
    await p.ev("App.setEscena('aurora'); 1");
    await dormir(1500);
    ok(!(await p.ev(quietoActivo)) && await p.ev(`${VID}.getAttribute('src')`) === null, 'ambiente sin video: sin fotograma y sin video');
    await p.ev('Musica.detener(); 1');
    await dormir(2500);
    ok(await p.ev('App.escena()') === 'aurora' && await p.ev(`${VID}.getAttribute('src')`) === null, 'al parar la música no salta de vuelta al video (el ambiente lo eligió el usuario)');
  },

  // Último recurso: no hay fotograma que capturar → aurora, y vuelve el video al parar.
  async 'respaldo-aurora'(p) {
    // (el video 'bokeh' se cuelga antes de abrir la pestaña, ver más abajo)
    await p.ev(`Musica.reproducirRadio({nombre:'Sin CORS', url:'${RADIO}/mp3-sin-cors'}); 1`);
    await p.esperar("App.escena()==='aurora'", 25000, 'cede a la aurora');
    ok(true, 'sin fotograma: pasa a la aurora (≤10 s)');
    await p.esperar('Musica.estado().pausado===false&&Musica.estado().listo>=3', 15000, '<audio> suena tras la aurora');
    ok(true, 'la música suena igual');
    ok(await p.ev("JSON.parse(localStorage.getItem('ambiente.escena'))") === 'bokeh', 'la aurora no se guarda: sigue elegido "bokeh"');
    await p.ev('Musica.detener(); 1');
    await p.esperar("App.escena()==='bokeh'", 8000, 'vuelve al video elegido');
    ok(true, 'al parar la música vuelve el video elegido');
  },

  // Arranque con una emisora "normal" guardada: el <audio> espera al fotograma.
  async 'arranque-con-respaldo'(p) {
    await p.esperar(quietoActivo, 25000, 'fotograma fijo al arrancar');
    await p.esperar('Musica.estado().pausado===false&&Musica.estado().listo>=3', 15000, '<audio> suena');
    ok(await p.ev("App.escena()") === 'bokeh', 'al abrir la app con una emisora "normal": fotograma fijo, sin pasar por la aurora');
    ok(await p.ev(`${VID}.getAttribute('src')`) === null, 'video suelto');
  },

  // Emisora que no existe: reintenta con espera creciente y a la tercera falla pasa al <audio> (solo esta vez).
  async 'error-repetido'(p) {
    await p.ev(`Musica.reproducirRadio({nombre:'404', url:'${RADIO}/404'}); 1`);
    await dormir(5000);
    ok(await p.ev(motor) === 'web', 'tras 5 s sigue intentando por Web Audio');
    await p.esperar(motor + "==='audio'", 25000, 'pasa al reproductor normal');
    const rec = await p.ev("localStorage.getItem('ambiente.radioNormal')");
    ok(!rec || rec.indexOf('404') < 0, 'un error de la emisora NO la deja marcada para siempre', rec);
    await p.ev('Musica.detener(); 1');
  },

  // AAC (ADTS): el Chromium 69 de la PC no trae AAC. Debe caer al <audio> sin colgarse. (En la TV sí decodifica.)
  async 'aac'(p) {
    await p.ev(`Musica.reproducirRadio({nombre:'AAC', url:'${RADIO}/aac'}); 1`);
    await p.esperar(`(${motor}==='web'&&${web}.suena)||${motor}==='audio'`, 25000, 'suena por algún motor');
    const m = await p.ev(motor);
    ok(true, 'AAC ADTS: ' + (m === 'web' ? 'decodificado por Web Audio' : 'Web Audio no lo decodifica aquí → <audio> + fotograma fijo'));
    if (m === 'audio') { const rec = await p.ev("localStorage.getItem('ambiente.radioNormal')"); ok(rec && rec.indexOf('/aac') > 0, 'AAC no decodificable: queda recordada', rec); }
  },

  // Protector de pantalla de Samsung: webapis simulado (la PC no lo tiene).
  async 'protector'(p) {
    const llamadas = "window.__pp";
    ok(await p.ev(`${llamadas}.length>=1 && ${llamadas}[0]===0`), 'al arrancar: SCREEN_SAVER_OFF', await p.ev(llamadas));
    const ocultar = (h) => p.ev(`Object.defineProperty(document,'hidden',{configurable:true,get:function(){return ${h}}}); document.dispatchEvent(new Event('visibilitychange')); 1`);
    await ocultar(true);
    ok(await p.ev(`${llamadas}[${llamadas}.length-1]`) === 1, 'al ocultarse: SCREEN_SAVER_ON');
    await ocultar(false);
    ok(await p.ev(`${llamadas}[${llamadas}.length-1]`) === 0, 'al volver a primer plano: SCREEN_SAVER_OFF');
    const n = await p.ev(`${llamadas}.length`);
    await p.ev('window.__c5.forEach(function(f){f()}); 1');
    ok(await p.ev(`${llamadas}.length`) === n + 1 && await p.ev(`${llamadas}[${llamadas}.length-1]`) === 0, 'cada 5 min: OFF otra vez', [n, await p.ev(llamadas)]);
    ok(await p.ev('window.__periodo') === 300000, 'el temporizador es de 5 min', await p.ev('window.__periodo'));
    await p.ev('window.__falla = true; 1');                    // setScreenSaver lanza / llama a onerror: la app sigue
    await ocultar(true); await ocultar(false);
    ok(await p.ev('typeof App === "object" && !!document.getElementById("video")'), 'si webapis falla, la app sigue funcionando');
  },

  // Interruptor de emergencia: settings.audioWeb = false manda todo al <audio> normal (con el fotograma fijo).
  async 'sin-web-audio'(p) {
    await p.ev('AMBIENTE.audioWeb = false; 1');
    await p.ev(`Musica.reproducirRadio({nombre:'MP3', url:'${RADIO}/mp3'}); 1`);
    await p.esperar(quietoActivo, 20000, 'fotograma fijo');
    await p.esperar('Musica.estado().pausado===false&&Musica.estado().listo>=3', 15000, '<audio> suena');
    ok(await p.ev(motor) === 'audio' && !(await p.ev('AudioWeb.estado().activo')), 'audioWeb:false → <audio> normal con fotograma fijo');
    const rec = await p.ev("localStorage.getItem('ambiente.radioNormal')");
    ok(!rec, 'y no marca ninguna emisora como "normal"', rec);
  },

  // Flujo que no es audio.
  async 'formato-desconocido'(p) {
    await p.ev(`Musica.reproducirRadio({nombre:'Basura', url:'${RADIO}/basura'}); 1`);
    await p.esperar(motor + "==='audio'", 20000, 'pasa al reproductor normal');
    const rec = await p.ev("localStorage.getItem('ambiente.radioNormal')");
    ok(rec && rec.indexOf('/basura') > 0, 'formato desconocido: recordada como reproductor normal', rec);
    await p.ev('Musica.detener(); 1');
  },

  // La traba de la TV: algún decodeAudioData no responde nunca. El trozo se salta a los ~6 s y la radio sigue.
  async 'decodificador-colgado'(p) {
    await p.ev('__dec.colgar = function (n) { return n === 9 || n === 17; }; 1');
    await p.ev(`Musica.reproducirRadio({nombre:'MP3', url:'${RADIO}/mp3-colchon'}); 1`);
    await p.esperar(web + '.suena', 20000, 'suena');
    const m = await vigilarMemoria(p, 45000);
    const e = await p.ev(fino);
    ok((await p.ev('__dec.colgadas')) === 2 && e.colgados === 2, 'varios trozos sin respuesta, todos dados por perdidos', { colgadas: await p.ev('__dec.colgadas'), saltados: e.colgados });
    ok(acotada(m), 'la memoria queda acotada y nada se descuenta dos veces', m);
    ok(e.suena && e.error === null && e.audio_seg > 35 && e.huecos <= 1, 'la radio sigue sonando, con a lo sumo un hueco', { audio_s: e.audio_seg, huecos: e.huecos, err: e.error });
    ok(e.errores_decode === 0 && await p.ev(motor) === 'web' && !(await p.ev("localStorage.getItem('ambiente.radioNormal')")), 'no cuenta como error de formato: la emisora no queda marcada');
    ok((await conexiones()).length === 1, 'sin reconexiones');
    const ev = await p.ev("__log.filter(function (l) { return l.indexOf('decode_colgado') > 0; })");
    ok(ev.length === 2 && /"motivo":"tiempo"/.test(ev[0]) && /"espera_ms":[67]\d{3},/.test(ev[0]), 'diagnóstico: evento decode_colgado a los ~6 s', ev[0]);
    await p.esperar("__log.some(function (l) { return /\\[audio\\] ventana/.test(l); })", 12000, 'ventana');
    const v = await p.ev("__log.filter(function (l) { return /\\[audio\\] ventana/.test(l); }).pop()");
    ok(/"listos_n":\d+,"listos_s":[\d.]+,"vuelo_max_ms":\d+,"colgados":\d+/.test(v), 'diagnóstico: ventana con listos_n, listos_s y vuelo_max_ms', v);
  },

  // Un trozo que tarda 10 s: se salta a los ~6 s y su respuesta tardía se ignora.
  async 'decodificador-lento'(p) {
    await p.ev('__dec.retraso = function (n) { return n === 5 ? 10000 : 0; }; 1');
    await p.ev(`Musica.reproducirRadio({nombre:'MP3', url:'${RADIO}/mp3'}); 1`);
    await p.esperar(web + '.suena', 20000, 'suena');
    await p.esperar(fino + '.colgados === 1', 15000, 'saltado por tiempo');
    ok((await p.ev('__dec.tardias')) === 0, 'saltado antes de que responda');
    const a = await p.ev(fino);
    const m = await vigilarMemoria(p, 14000);
    const e = await p.ev(fino);
    ok((await p.ev('__dec.tardias')) === 1, 'la respuesta tardía llegó');
    ok(acotada(m) && e.colgados === 1 && e.en_vuelo <= 2, 'se ignora y no se descuenta dos veces', { memoria: m, en_vuelo: e.en_vuelo });
    ok(e.suena && e.error === null && e.audio_seg - a.audio_seg > 10 && e.huecos <= 1, 'la radio sigue sonando, con a lo sumo un hueco', { huecos: e.huecos, audio_s: e.audio_seg });
  },

  // Tope a lo decodificado que espera detrás (aquí bajado a 2 s para que salte antes que el de tiempo).
  async 'decodificador-tope-cola'(p) {
    await p.ev('AudioWeb._cfg.maxListosSeg = 2; __dec.colgar = function (n) { return n === 6; }; 1');
    await p.ev(`Musica.reproducirRadio({nombre:'MP3', url:'${RADIO}/mp3'}); 1`);
    await p.esperar(web + '.suena', 20000, 'suena');
    await p.esperar(fino + '.colgados === 1', 30000, 'saltado');
    const ev = await p.ev("__log.filter(function (l) { return l.indexOf('decode_colgado') > 0; })[0]");
    ok(/"motivo":"cola"/.test(ev), 'se salta al pasar el tope de segundos en espera', ev);
    const m = await vigilarMemoria(p, 5000);
    const e = await p.ev(fino);
    ok(m.listos_s <= 4 && m.en_vuelo_min >= 0 && e.suena && e.huecos <= 1, 'lo que espera no pasa del tope y la radio sigue', { memoria: m, huecos: e.huecos });
  },

  // El decodificador deja de responder del todo: la radio muda se reconecta y vuelve a sonar cuando se recupera.
  async 'decodificador-muerto'(p) {
    await p.ev(`Musica.reproducirRadio({nombre:'MP3', url:'${RADIO}/mp3'}); 1`);
    await p.esperar(web + '.suena', 20000, 'suena');
    await dormir(3000);
    await p.ev('__dec.colgar = function () { return true; }; 1');
    const t0 = Date.now();
    let m = { listos_s: 0, adelante_s: 0, en_vuelo_min: 0, en_vuelo_s_min: 0 }, cx = [];
    while (Date.now() - t0 < 50000 && cx.length < 2) {
      const x = await vigilarMemoria(p, 1000);
      m = { listos_s: Math.max(m.listos_s, x.listos_s), adelante_s: Math.max(m.adelante_s, x.adelante_s), en_vuelo_min: Math.min(m.en_vuelo_min, x.en_vuelo_min), en_vuelo_s_min: Math.min(m.en_vuelo_s_min, x.en_vuelo_s_min) };
      cx = await conexiones();
    }
    ok(cx.length >= 2, 'radio muda: se reconecta sola', { s: Math.round((Date.now() - t0) / 1000), conexiones: cx.length });
    ok(acotada(m), 'memoria acotada mientras estaba muda', m);
    const err = await p.ev("__log.filter(function (l) { return / error \\{/.test(l); })[0]");
    ok(/decodificación colgada/.test(err || ''), 'el motivo es la decodificación colgada', err);
    await p.ev('__dec.colgar = function () { return false; }; 1');
    await p.esperar(web + '.suena', 40000, 'vuelve a sonar');
    await dormir(5000);
    const e = await p.ev(fino);
    ok(e.suena && e.error === null && await p.ev(motor) === 'web', 'recuperado el decodificador, vuelve a sonar por Web Audio', { audio_s: e.audio_seg });
  },

  // Calidad de las uniones entre trozos: el MP3 entero decodificado de una vez frente al mismo MP3 troceado con el módulo de producción
  // (incluye la etiqueta ID3 y la trama Xing del inicio, y entrega por pedazos de 4 KB como una red).
  async 'uniones'(p) {
    const r = await p.ev(`(async function () {
      var buf = new Uint8Array(await (await fetch('/musica/pista1.mp3')).arrayBuffer());
      var ctx = new (window.AudioContext || window.webkitAudioContext)();
      function dec(u8) { return new Promise(function (ok, mal) { ctx.decodeAudioData(u8.buffer, ok, mal); }); }
      var entero = await dec(new Uint8Array(buf)), t = AudioWeb._troceador(), partes = [], i, tr;
      for (i = 0; i < buf.length; i += 4096) { t.empujar(buf.subarray(i, Math.min(i + 4096, buf.length))); while ((tr = t.sacar(1.5))) partes.push(tr); }
      t.terminar(); while ((tr = t.sacar(0, true))) partes.push(tr);
      var piezas = [], n = 0, k, ab, d, ini, uniones = [];
      for (k = 0; k < partes.length; k++) {
        ab = await dec(partes[k].bytes);
        ini = Math.round(partes[k].trim * ab.sampleRate);
        d = ab.getChannelData(0).subarray(ini);
        if (k > 0) uniones.push(n);
        piezas.push(d); n += d.length;
      }
      var unido = new Float32Array(n), off = 0;
      piezas.forEach(function (d) { unido.set(d, off); off += d.length; });
      // "Salto" en cada unión = |x[n]-x[n-1]| frente a la variación media de las ±64 muestras vecinas. Cerca de 1 si la señal es continua;
      // un clic (muestras de más, de menos o desalineadas) lo dispara a decenas. Se mide también en el MP3 entero, en los mismos lugares.
      var ref = entero.getChannelData(0), saltos = [], saltosRef = [], j, t2, der, der2, c;
      function salto(x, c) {
        var d1 = 0, q;
        for (q = -64; q < 64; q++) { if (q !== 0) d1 += Math.abs(x[c + q] - x[c + q - 1]); }
        return Math.abs(x[c] - x[c - 1]) / (d1 / 126 + 1e-9);
      }
      for (j = 0; j < uniones.length; j++) {
        c = uniones[j];
        if (c > 80 && c + 80 < unido.length) saltos.push(salto(unido, c));
        if (c > 80 && c + 80 < ref.length) saltosRef.push(salto(ref, c));
      }
      function max(a) { return a.length ? Math.max.apply(null, a) : null; }
      return { trozos: partes.length, formato: t.formato(), perdidos: t.perdidos(), tramas: t.tramas(), muestras_entero: ref.length, muestras_troceado: unido.length,
        uniones: saltos.length, salto_max: max(saltos), salto_ref_max: max(saltosRef) };
    })()`);
    ok(r.formato === 'mp3' && r.perdidos === 0, 'ID3 + Xing + MP3: formato y tramas', r);
    ok(Math.abs(r.muestras_entero - r.muestras_troceado) <= 2304, 'misma duración (±2 tramas)', [r.muestras_entero, r.muestras_troceado]);
    ok(r.uniones >= 4 && r.salto_max < 4, 'sin clics en las uniones (salto máx. < 4; un clic da decenas)', { salto_max: r.salto_max, referencia_sin_uniones: r.salto_ref_max });
  },

  // MP3 de la "USB": por trozos, siguiente pista, pausa que conserva la posición, y formatos que no son MP3 → <audio>.
  async 'usb'(p) {
    const arch = [{ uri: APP + '/musica/pista1.mp3', titulo: 'Uno' }, { uri: APP + '/musica/pista2.mp3', titulo: 'Dos' }];
    await p.ev(`Musica.reproducirCarpeta({nombre:'USB', uri:'x', archivos:${JSON.stringify(arch)}}); 1`);
    await p.esperar(web + '.suena', 15000, 'suena la pista 1');
    ok(await p.ev(motor) === 'web' && await p.ev('Musica.titulo()') === 'Uno', 'MP3 de la USB por Web Audio');
    await videoCorre(p, 2000, 'con el MP3');
    await p.ev('Musica.alternar(); 1');
    await dormir(600);
    const a = await p.ev(web); await dormir(2000); const b = await p.ev(web);
    ok(a.pausado && a.ctx === 'suspended' && Math.abs(b.t - a.t) < 0.01, 'pausa de archivo: congela el reloj de audio', { antes: a.t, despues: b.t, ctx: a.ctx });
    await p.ev('Musica.alternar(); 1');
    await dormir(1500);
    const c = await p.ev(web);
    ok(!c.pausado && c.ctx === 'running' && c.t > b.t, 'al reanudar sigue donde iba', { t: c.t });
    await p.esperar("Musica.titulo()==='Dos'", 20000, 'pasa a la pista 2');
    await p.esperar(web + '.suena', 15000, 'suena la pista 2');
    ok(await p.ev(motor) === 'web', 'siguiente pista automática por Web Audio');
    await p.ev('Musica.detener(); 1');
    await p.ev(`Musica.reproducirCarpeta({nombre:'USB2', uri:'x', archivos:[{uri:'${APP}/musica/inexistente.ogg', titulo:'Ogg'}]}); 1`);
    ok(await p.ev(motor) === 'audio', 'un archivo que no es MP3/AAC va directo al <audio>');
    await p.ev('Musica.detener(); 1');
  }
};

(async () => {
  const filtro = process.argv.slice(2);
  const servidor = spawn(process.execPath, [path.join(__dirname, 'servidor.js')], { env: Object.assign({}, process.env, { PUERTO: String(PUERTO), AUDIO_DIR }), stdio: 'ignore' });
  await dormir(800);
  const perfil = path.join(process.env.TEMP_DIR || os.tmpdir(), 'deambient-chromium69-' + Date.now());
  const nav = await lanzar(EXE, perfil, DEBUG);
  console.log('Navegador: ' + nav.version + '\n');
  try {
    for (const nombre of Object.keys(escenarios)) {
      if (filtro.length && filtro.indexOf(nombre) < 0) continue;
      console.log('■ ' + nombre);
      await get('/_ctl?reset');
      if (nombre === 'respaldo-aurora') await get('/_ctl?colgar=bokeh'); // este video nunca llega a arrancar
      let sem = Object.assign({}, VIDEO);
      if (nombre === 'arranque-con-respaldo') {
        sem['ambiente.musica'] = { tipo: 'radio', nombre: 'Sin CORS', detalle: '', url: RADIO + '/mp3-sin-cors' };
        sem['ambiente.radioNormal'] = { [RADIO + '/mp3-sin-cors']: Date.now() };
      }
      let extra = '';
      if (nombre === 'protector') extra = `window.__pp=[];window.__falla=false;
        window.webapis={appcommon:{AppCommonScreenSaverState:{SCREEN_SAVER_OFF:0,SCREEN_SAVER_ON:1},
          setScreenSaver:function(s,ok,err){ if(window.__falla){ err({name:'Error'}); throw new Error('x'); } window.__pp.push(s); ok(); }}};
        var __si=window.setInterval; window.setInterval=function(f,t){ if(t===300000){(window.__c5=window.__c5||[]).push(f);window.__periodo=t;} return __si.apply(window,arguments); };`;
      if (nombre.indexOf('decodificador') === 0) extra = DECODIFICADOR;
      const p = await pestana(DEBUG, APP + '/index.html', semilla(sem) + extra);
      try {
        await p.esperar(`${VID}.readyState>=3 && !${VID}.paused`, 20000, 'el video de fondo arranca').catch(() => {});
        await escenarios[nombre](p);
      } catch (e) { ok(false, 'escenario ' + nombre, String(e.message || e)); }
      const errs = p.errores.concat(p.consola.filter((c) => /^(error|log-error)/.test(c) && !/Failed to load resource|404|ERR_|net::|Access-Control-Allow-Origin/i.test(c)));
      ok(errs.length === 0, 'sin errores de script', errs.slice(0, 3));
      await p.cerrar();
      await dormir(500);
    }
  } finally { nav.proc.kill(); servidor.kill(); }
  const mal = resultados.filter((r) => !r.ok);
  console.log('\n' + (resultados.length - mal.length) + ' bien, ' + mal.length + ' mal');
  process.exit(mal.length ? 1 : 0);
})().catch((e) => { console.error('FALLO', e); process.exit(2); });
