// Música por Web Audio (radio en streaming y MP3/AAC de la USB), sin <audio>.
// En algunas TV (p. ej. The Frame 43" 2020, Tizen 5.5) el <audio> y el <video> de fondo se quitan el
// decodificador. Por Web Audio el video sigue a tiempo real (medido en la TV con tools/prueba-audio).
//
// Cómo funciona:
//   1. Fuente de bytes: fetch + ReadableStream (radio) o lectura por trozos de un archivo (USB).
//   2. Troceador: separa el flujo en tramas MP3 / ADTS (AAC) y lo corta en trozos de ~1,5 s en límite de trama.
//      Cada trozo repite al inicio las últimas tramas del anterior (el depósito de bits del MP3 hace que
//      las primeras salgan mal) y el reproductor las salta.
//   3. decodeAudioData por trozo y AudioBufferSourceNode.start(t) encadenados, con un colchón inicial.
//      En la TV un decodeAudioData puede no responder NUNCA: cada trozo tiene tope de tiempo, lo decodificado que
//      espera detrás de él tiene tope de segundos (si no, llena la memoria) y una radio muda se reconecta.
//
// API: window.AudioWeb
//   soportado()
//   reproducir(desc, alEvento, empalmar)  desc = { nombre, tipo: 'radio', url } | { nombre, tipo: 'archivo', uri }
//        alEvento(ev, datos): 'suena' | 'hueco' | 'fin' | 'error' ({ tipo: 'cors'|'formato'|'red'|'http'|'lectura'|'archivo'|'arranque', msg })
//        empalmar: reconexión de una radio; lo que ya estaba programado sigue sonando mientras se reconecta
//   parar(), pausar(), reanudar() (pausar/reanudar suspenden el reloj de audio: para archivos; una radio en vivo se para y se reconecta)
//   volumen(v), estado(), registrar(que, extra)
// Solo con settings.diagnostico: cada evento y un resumen cada 10 s van al log-server (tools/log-server.js).
// ES5 (Chromium 56 de Tizen 4.0 en adelante).
(function () {
  'use strict';

  var S = window.AMBIENTE || {};
  var AC = window.AudioContext || window.webkitAudioContext;
  var CFG = {
    trozoSeg: 1.5,          // duración aproximada de cada trozo que se decodifica
    colchonSeg: 2.5,        // audio ya decodificado antes de empezar a sonar
    maxAdelanteSeg: 12,     // con tanto audio por delante no se lee más (contrapresión)
    solape: 3,              // tramas del trozo anterior que se repiten al inicio del siguiente
    trozoArchivo: 32768,    // bytes por lectura de un archivo local
    sinDatosMs: 15000,      // radio sin recibir un byte durante este tiempo: se da por cortada
    arranqueMaxMs: 20000,   // radio que no llega a sonar en este tiempo
    desvioMaxFrac: 0.2,     // un trozo decodificado que dura >20 % distinto de lo esperado (HE-AAC mal decodificado)
    sondeoFormato: 8192,    // bytes que se miran para reconocer MP3 o AAC
    topeDecodTrozos: 4,     // un trozo que lleva en el decodificador 4 veces su duración (~6 s) se da por perdido
    maxListosSeg: 15,       // audio decodificado esperando detrás de un trozo pendiente: al pasarlo se salta ese trozo
    mudaMs: 20000           // radio que recibe datos pero no programa nada nuevo y ya no le queda qué sonar
  };

  function ahora() { return window.performance ? performance.now() : Date.now(); }
  function r1(x) { return Math.round(10 * x) / 10; }
  function r2(x) { return Math.round(100 * x) / 100; }
  function hex(u, n) { var s = [], i; for (i = 0; i < n && i < u.length; i++) s.push((u[i] < 16 ? '0' : '') + u[i].toString(16)); return s.join(' '); }

  // Informe al log-server, solo si settings.diagnostico tiene una URL. Nunca debe romper la app.
  function registrar(que, extra) {
    if (!S.diagnostico) return;
    try {
      var x = new XMLHttpRequest();
      x.open('POST', S.diagnostico);
      x.setRequestHeader('Content-Type', 'text/plain');
      x.send(new Date().toISOString().slice(11, 23) + ' [audio] ' + que + (extra ? ' ' + JSON.stringify(extra) : ''));
    } catch (e) { /* sin diagnóstico */ }
  }

  // ---------------------------------------------------------------- Troceador
  var BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
  var BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
  var SR = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  var SRA = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000];

  // Encabezado de trama MPEG audio capa III en la posición i, o null. "clave" identifica el flujo (versión + frecuencia), no el bitrate (VBR).
  function cabMp3(b, i) {
    if (b[i] !== 0xFF || (b[i + 1] & 0xE0) !== 0xE0) return null;
    var ver = (b[i + 1] >> 3) & 3, capa = (b[i + 1] >> 1) & 3, bi = (b[i + 2] >> 4) & 15, si = (b[i + 2] >> 2) & 3, pad = (b[i + 2] >> 1) & 1;
    if (ver === 1 || capa !== 1 || bi === 0 || bi === 15 || si === 3) return null;
    var br = (ver === 3 ? BR1 : BR2)[bi] * 1000, rate = SR[ver][si];
    return {
      len: (ver === 3 ? Math.floor(144 * br / rate) : Math.floor(72 * br / rate)) + pad,
      spf: ver === 3 ? 1152 : 576, rate: rate, clave: ver + '/' + rate
    };
  }

  // Encabezado ADTS (AAC) en la posición i, o null.
  function cabAdts(b, i) {
    if (b[i] !== 0xFF || (b[i + 1] & 0xF6) !== 0xF0) return null;
    var si = (b[i + 2] >> 2) & 15;
    if (si > 11) return null;
    var len = ((b[i + 3] & 3) << 11) | (b[i + 4] << 3) | (b[i + 5] >> 5);
    if (len < 7) return null;
    return { len: len, spf: 1024, rate: SRA[si], clave: 'aac/' + si };
  }

  function unir(a, b) {
    var r = new Uint8Array(a.length + b.length);
    r.set(a, 0); r.set(b, a.length);
    return r;
  }

  // Parte un flujo MP3 o AAC (ADTS) en trozos cortados EN LÍMITES DE TRAMA. El formato se reconoce solo
  // mirando los primeros bytes (una trama confirmada por el encabezado de la siguiente).
  function crearTroceador() {
    var cab = null, min = 4, formato = null, desconocido = false;
    var resto = new Uint8Array(0), saltar = 0, id3Visto = false;
    var tramas = [], solape = [], meta = null, perdidos = 0, segCola = 0, tramasTotal = 0;

    // 'mp3' | 'aac' | 0 (faltan bytes para decidir) | null (no parece ninguno)
    function detectar() {
      var n = resto.length, j, h, h2;
      for (j = 0; j + 8 <= n && j < CFG.sondeoFormato; j++) {
        h = cabMp3(resto, j);
        if (h) {
          if (j + h.len + 4 > n) return 0;
          h2 = cabMp3(resto, j + h.len);
          if (h2 && h2.clave === h.clave) return 'mp3';
        }
        h = cabAdts(resto, j);
        if (h) {
          if (j + h.len + 7 > n) return 0;
          h2 = cabAdts(resto, j + h.len);
          if (h2 && h2.clave === h.clave) return 'aac';
        }
      }
      return j >= CFG.sondeoFormato ? null : 0;
    }

    function analizar() {
      var n, i = 0, h, h2;
      if (!id3Visto) {                                     // etiqueta ID3 al inicio: se salta sin guardarla
        if (resto.length < 10) return;
        id3Visto = true;
        if (resto[0] === 0x49 && resto[1] === 0x44 && resto[2] === 0x33) {
          var tam = ((resto[6] & 0x7F) << 21) | ((resto[7] & 0x7F) << 14) | ((resto[8] & 0x7F) << 7) | (resto[9] & 0x7F);
          tam += 10 + ((resto[5] & 0x10) ? 10 : 0);
          if (tam > resto.length) { saltar = tam - resto.length; resto = new Uint8Array(0); return; }
          resto = resto.subarray(tam);
        }
      }
      if (!cab) {
        var f = detectar();
        if (f === 0) return;
        if (f === null) { desconocido = true; return; }
        formato = f; cab = f === 'aac' ? cabAdts : cabMp3; min = f === 'aac' ? 7 : 4;
      }
      n = resto.length;
      while (i + min <= n) {
        h = cab(resto, i);
        if (!h) { i++; perdidos++; continue; }
        if (i + h.len + min > n) break;                    // falta el encabezado siguiente para confirmar que es una trama de verdad
        h2 = cab(resto, i + h.len);
        if (!h2 || h2.clave !== h.clave) { i++; perdidos++; continue; }
        tramas.push(resto.subarray(i, i + h.len));
        tramasTotal++;
        meta = h; segCola += h.spf / h.rate; i += h.len;
      }
      resto = resto.subarray(i);
    }

    return {
      empujar: function (datos) {
        if (desconocido) return;
        if (saltar) {
          if (datos.length <= saltar) { saltar -= datos.length; return; }
          datos = datos.subarray(saltar); saltar = 0;
        }
        resto = resto.length ? unir(resto, datos) : datos;
        analizar();
      },
      // Siguiente trozo (o null si aún no hay minSeg de audio; con vaciar=true entrega lo que haya).
      sacar: function (minSeg, vaciar) {
        if (!tramas.length || (!vaciar && segCola < minSeg)) return null;
        var nuevas = tramas.length, todas = solape.concat(tramas), total = 0, off = 0, j;
        for (j = 0; j < todas.length; j++) total += todas[j].length;
        var bytes = new Uint8Array(total);
        for (j = 0; j < todas.length; j++) { bytes.set(todas[j], off); off += todas[j].length; }
        var r = { bytes: bytes, trim: solape.length * meta.spf / meta.rate, esperado: segCola, nuevas: nuevas, spf: meta.spf, rate: meta.rate };
        solape = tramas.slice(Math.max(0, nuevas - CFG.solape));
        tramas = []; segCola = 0;
        return r;
      },
      // Fin del flujo: la última trama no tiene encabezado siguiente que la confirme; se acepta si cuadra exacta con lo que queda.
      terminar: function () {
        if (cab && resto.length >= min) {
          var h = cab(resto, 0);
          if (h && h.len <= resto.length) { tramas.push(resto.subarray(0, h.len)); meta = h; segCola += h.spf / h.rate; tramasTotal++; }
        }
        resto = new Uint8Array(0);
      },
      formato: function () { return formato; },
      desconocido: function () { return desconocido; },
      perdidos: function () { return perdidos; },
      tramas: function () { return tramasTotal; }
    };
  }

  // ---------------------------------------------------------------- Fuentes de bytes
  // Todas: abrir(cb(err, info)), leer(cb(err, Uint8Array | null al terminar)), cancelar(), info.   err = { tipo, msg }
  function fuenteRed(url) {
    var info = { via: 'fetch', cors: '?', status: null, tipo: null, url: url, url_final: null };
    var ctrl = null, lector = null, cancelado = false;

    // El fetch falló: ¿CORS o red? Con no-cors la respuesta es opaca pero demuestra que el servidor contesta
    // (se corta enseguida para no bajar el flujo; sin AbortController se pide solo la cabecera, con HEAD).
    function sondaCors(listo) {
      var c2 = window.AbortController ? new AbortController() : null, hecho = false, tm;
      var ini = { mode: 'no-cors', cache: 'no-store', method: c2 ? 'GET' : 'HEAD' };
      if (c2) ini.signal = c2.signal;
      function fin(v) {
        if (hecho) return;
        hecho = true; clearTimeout(tm); info.cors = v;
        try { if (c2) c2.abort(); } catch (e) { /* ya cerrada */ }
        listo();
      }
      tm = setTimeout(function () { fin('sin respuesta'); }, 6000);
      fetch(url, ini).then(function () { fin('bloqueado'); }, function () { fin('sin red'); });
    }

    return {
      info: info,
      abrir: function (cb) {
        if (!window.fetch) { cb({ tipo: 'formato', msg: 'sin fetch' }, info); return; }
        ctrl = window.AbortController ? new AbortController() : null;
        var ini = { cache: 'no-store' };
        if (ctrl) ini.signal = ctrl.signal;
        fetch(url, ini).then(function (r) {
          if (cancelado) { try { if (ctrl) ctrl.abort(); } catch (e) { /* ya cerrada */ } return; }
          info.status = r.status; info.tipo = r.headers.get('content-type'); info.cors = 'ok'; info.url_final = r.url;
          if (!r.ok) { cb({ tipo: 'http', msg: 'HTTP ' + r.status }, info); return; }
          if (!r.body || !r.body.getReader) {               // sin streaming no hay radio por Web Audio (el XHR acumularía el flujo entero en memoria)
            try { if (ctrl) ctrl.abort(); } catch (e2) { /* ya cerrada */ }
            cb({ tipo: 'formato', msg: 'fetch sin ReadableStream' }, info);
            return;
          }
          lector = r.body.getReader();
          cb(null, info);
        }, function (e) {
          if (cancelado) return;
          sondaCors(function () {
            cb(info.cors === 'bloqueado' ? { tipo: 'cors', msg: 'CORS bloqueado' } : { tipo: 'red', msg: 'sin red: ' + (e && e.message || e) }, info);
          });
        });
      },
      leer: function (cb) {
        lector.read().then(function (r) { if (r.done) cb(null, null); else cb(null, r.value); },
          function (e) { cb(cancelado ? null : { tipo: 'lectura', msg: String(e && e.message || e) }); });
      },
      cancelar: function () {
        cancelado = true;
        try { if (ctrl) ctrl.abort(); else if (lector) lector.cancel(); } catch (e) { /* ya cerrado */ }
      }
    };
  }

  // Archivo local (USB): tizen.filesystem (FileStream.readBytes) o, si no se puede abrir así, un Blob leído por rebanadas.
  function fuenteArchivo(uri) {
    var info = { via: '?', uri: uri, bytes_total: 0 };
    var stream = null, blob = null, pos = 0, cancelado = false;

    function conBlob(cb) {
      info.via = 'blob-xhr';
      try {
        var x = new XMLHttpRequest();
        x.open('GET', uri); x.responseType = 'blob';
        x.onload = function () { blob = x.response; info.bytes_total = blob ? blob.size : 0; if (blob && blob.size) cb(null, info); else cb({ tipo: 'archivo', msg: 'archivo vacío' }, info); };
        x.onerror = function () { cb({ tipo: 'archivo', msg: 'no se pudo leer el archivo' }, info); };
        x.send();
      } catch (e) { cb({ tipo: 'archivo', msg: String(e) }, info); }
    }

    return {
      info: info,
      abrir: function (cb) {
        if (typeof tizen !== 'undefined' && tizen.filesystem) {
          try {
            tizen.filesystem.resolve(uri, function (f) {
              info.bytes_total = f.fileSize;
              f.openStream('r', function (s) { stream = s; info.via = 'tizen.filesystem'; cb(null, info); }, function () { conBlob(cb); });
            }, function () { conBlob(cb); }, 'r');
          } catch (e) { conBlob(cb); }
          return;
        }
        conBlob(cb);
      },
      leer: function (cb) {
        setTimeout(function () {                            // siempre asíncrono: así no crece la pila al encadenar lecturas
          if (cancelado) { cb(null, null); return; }
          if (stream) {
            try {
              var disp = stream.bytesAvailable;
              if (!disp || disp < 0) { cb(null, null); return; }
              cb(null, new Uint8Array(stream.readBytes(Math.min(CFG.trozoArchivo, disp))));
            } catch (e) { cb({ tipo: 'lectura', msg: 'readBytes: ' + (e && e.message || e) }); }
            return;
          }
          if (pos >= blob.size) { cb(null, null); return; }
          var fr = new FileReader(), fin = Math.min(pos + CFG.trozoArchivo, blob.size);
          fr.onload = function () { pos = fin; cb(null, new Uint8Array(fr.result)); };
          fr.onerror = function () { cb({ tipo: 'lectura', msg: 'FileReader' }); };
          fr.readAsArrayBuffer(blob.slice(pos, fin));
        }, 0);
      },
      cancelar: function () { cancelado = true; try { if (stream) stream.close(); } catch (e) { /* ya cerrado */ } stream = null; blob = null; }
    };
  }

  // ---------------------------------------------------------------- Reproductor
  var ctx = null, gan = null, vol = typeof S.volumenMusica === 'number' ? S.volumenMusica : 0.8;
  var sesion = 0, st = null, reloj = null, huerfanas = [], ultimaVentana = null;

  function contexto() {
    if (ctx && ctx.state !== 'closed') return ctx;
    ctx = new AC();
    gan = ctx.createGain();
    gan.gain.value = vol;
    gan.connect(ctx.destination);
    registrar('contexto', { estado: ctx.state, sample_rate: ctx.sampleRate });
    return ctx;
  }
  // Si el sistema dejó el contexto suspendido (política de autoplay), cualquier tecla lo despierta.
  function despertar() {
    if (ctx && ctx.state === 'suspended' && ctx.resume && (!st || !st.pausado)) { try { ctx.resume(); } catch (e) { /* sin gesto */ } }
  }
  document.addEventListener('keydown', despertar, true);

  function nuevoSt(desc, cb) {
    return {
      id: ++sesion, desc: desc, cb: cb, tipo: desc.tipo, tPeticion: ahora(), fuente: null, troc: crearTroceador(),
      seq: 0, proxSeq: 0, listos: {}, cola: [], pendSeg: 0, vuelo: {}, enVuelo: 0, enVueloSeg: 0, colgados: 0,
      sigVisto: -1, tSig: 0, bytesSig: 0,
      arrancado: false, siguiente: 0, empalme: 0, tInicioCtx: 0, arranqueMs: null, tSuena: 0, finFuente: false, finDecod: false,
      terminado: false, pausado: false, ultimoByte: ahora(),
      bytes: 0, audioSeg: 0, decodMs: 0, decodMsMax: 0, decodSeg: 0, trozos: 0, huecos: 0, huecoMs: 0, errDecode: 0, jsMs: 0,
      desvioMax: 0, perdidosSeg: 0, fuentes: [], ctxAvance: 0, paredAvance: 0, prevCtx: null, prevPared: 0,
      hitos: {}, error: null, tPausa: 0, erroresMostrados: 0
    };
  }

  function emitir(evento, extra) {
    var o = {}, k;
    if (extra) for (k in extra) o[k] = extra[k];
    if (st) { o.emisora = st.desc.nombre; o.ms = Math.round(ahora() - st.tPeticion); }
    registrar(evento, o);
    if (st && st.cb && (evento === 'suena' || evento === 'hueco' || evento === 'fin' || evento === 'error')) {
      try { st.cb(evento, o); } catch (e) { registrar('error en el aviso', { evento: evento, msg: String(e) }); }
    }
  }

  // Segundos de audio leído que aún no ha sonado: programado (o en la cola inicial), decodificándose y
  // decodificado pero esperando un trozo anterior. Todo cuenta para dejar de leer: todo ocupa memoria.
  function adelante(s) {
    var ya = s.arrancado ? Math.max(0, s.siguiente - ctx.currentTime) : s.pendSeg;
    return ya + s.enVueloSeg + segListos(s);
  }
  function segListos(s) {
    var k, t = 0;
    for (k in s.listos) if (s.listos[k].buf) t += s.listos[k].esperado;
    return t;
  }
  function vueloMaxMs(s) {
    var k, t = ahora(), m = 0;
    for (k in s.vuelo) m = Math.max(m, t - s.vuelo[k].desde);
    return m;
  }
  // Sesión sustituida o parada: se suelta el audio que no llegó a programarse. Un decodeAudioData que no responde
  // retiene sus avisos y, con ellos, la sesión entera.
  function vaciar(s) { s.listos = {}; s.cola = []; s.pendSeg = 0; s.vuelo = {}; }

  // Error de la sesión. tipo: 'cors' | 'formato' | 'red' | 'http' | 'lectura' | 'archivo' | 'arranque'.
  // Lo ya programado sigue sonando (si es una radio que se cortó, la reconexión puede empalmar con eso).
  function fallo(s, tipo, msg) {
    if (s.terminado) return;
    s.error = tipo + ': ' + msg; s.terminado = true;
    emitir('error', { tipo: tipo, msg: msg, info: s.fuente && s.fuente.info });
  }

  // ---------- bucle de lectura ----------
  function bucle(s) {
    if (s.id !== sesion || s.terminado || s.finFuente) return;
    // contrapresión: no se lee más (y ese tiempo sin leer no cuenta como silencio)
    if (adelante(s) > CFG.maxAdelanteSeg) { s.ultimoByte = ahora(); setTimeout(function () { bucle(s); }, 200); return; }
    s.fuente.leer(function (err, datos) {
      if (s.id !== sesion) return;
      if (err) { fallo(s, err.tipo || 'lectura', err.msg || String(err)); return; }
      var t0 = ahora(), tr;
      if (!datos) {
        s.finFuente = true;
        s.troc.terminar();
        while ((tr = s.troc.sacar(0, true))) decodificar(s, tr);
        s.jsMs += ahora() - t0;
        if (!s.troc.formato() && !s.terminado) fallo(s, 'formato', 'no es MP3 ni AAC (ADTS)');
        revisarFin(s);
        return;
      }
      s.ultimoByte = t0;
      if (s.hitos.primer_byte === undefined) { s.hitos.primer_byte = Math.round(t0 - s.tPeticion); emitir('primer_byte', { bytes: datos.length }); }
      s.bytes += datos.length;
      s.troc.empujar(datos);
      if (s.troc.desconocido()) { s.jsMs += ahora() - t0; fallo(s, 'formato', 'no es MP3 ni AAC (ADTS): ' + hex(datos, 8)); return; }
      while ((tr = s.troc.sacar(CFG.trozoSeg))) decodificar(s, tr);
      s.jsMs += ahora() - t0;
      bucle(s);
    });
  }

  // ---------- decodificación ----------
  function decodificar(s, tr) {
    var seq = s.seq++, t0 = ahora(), hecho = false, nBytes = tr.bytes.length, inicio = hex(tr.bytes, 8);   // decodeAudioData deja el buffer vacío (lo traspasa)
    s.vuelo[seq] = { desde: t0, perder: perder };             // "desde": para el tope (se corre si la app estuvo bloqueada o en pausa)
    s.enVuelo++; s.enVueloSeg += tr.esperado;

    // Único sitio donde el trozo deja de estar en vuelo: responda, falle o se dé por perdido, se descuenta una sola vez.
    function salir() {
      if (hecho) return false;
      hecho = true; delete s.vuelo[seq];
      if (s.id !== sesion) return false;
      s.enVuelo--; s.enVueloSeg -= tr.esperado;
      return true;
    }
    // El decodificador no responde: el trozo se salta como uno fallido. No cuenta como error de formato
    // (eso dejaría la emisora marcada 30 días como "reproductor normal"). motivo: 'tiempo' | 'cola'.
    function perder(motivo) {
      if (!salir()) return;
      s.colgados++;
      s.listos[seq] = { error: true, esperado: tr.esperado };
      emitir('decode_colgado', { seq: seq, motivo: motivo, espera_ms: Math.round(ahora() - t0), en_vuelo: s.enVuelo, listos_s: r1(segListos(s)) });
    }
    function ok(buf) {
      if (!salir()) return;                                    // respuesta tardía de un trozo ya saltado: se ignora
      var ms = ahora() - t0, esperadoTotal = tr.trim + tr.esperado, desvio = (buf.duration - esperadoTotal) * 1000;
      s.decodMs += ms; if (ms > s.decodMsMax) s.decodMsMax = ms;
      s.decodSeg += tr.esperado; s.trozos++;
      if (Math.abs(desvio) > s.desvioMax) s.desvioMax = Math.abs(desvio);
      if (s.hitos.primer_trozo === undefined) {
        s.hitos.primer_trozo = Math.round(ahora() - s.tPeticion);
        emitir('primer_trozo', {
          decod_ms: Math.round(ms), canales: buf.numberOfChannels, rate: buf.sampleRate, dur_s: r2(buf.duration), esperado_s: r2(esperadoTotal),
          desvio_ms: Math.round(desvio), bytes: nBytes, tramas: tr.nuevas, spf: tr.spf, rate_fuente: tr.rate, formato: s.troc.formato()
        });
      }
      // Un trozo que dura mucho menos o más de lo esperado es un decodificador que no entiende el flujo (p. ej. HE-AAC a media frecuencia).
      if (s.trozos <= 3 && esperadoTotal >= 1 && Math.abs(desvio) > esperadoTotal * 1000 * CFG.desvioMaxFrac) {
        fallo(s, 'formato', 'duración decodificada ' + r2(buf.duration) + ' s, se esperaba ' + r2(esperadoTotal) + ' s');
        return;
      }
      s.listos[seq] = { buf: buf, trim: tr.trim, esperado: tr.esperado };
      programar(s); revisarFin(s);
    }
    function mal(e) {
      if (!salir()) return;
      s.errDecode++;
      if (s.erroresMostrados++ < 5) emitir('decode_error', { seq: seq, bytes: nBytes, inicio: inicio, msg: String(e && (e.message || e.name) || e) });
      s.listos[seq] = { error: true, esperado: tr.esperado };
      programar(s);
      if (s.errDecode >= 3 && s.errDecode * 3 > s.trozos) fallo(s, 'formato', 'decodeAudioData no acepta este flujo (' + s.errDecode + ' errores, ' + s.trozos + ' trozos bien)');
      else revisarFin(s);
    }
    try {
      var p = ctx.decodeAudioData(tr.bytes.buffer, ok, mal);
      if (p && p.catch) p.catch(function () { /* ya lo atiende mal() */ });
    } catch (e) { mal(e); }
  }
  // Trozos que llevan demasiado en el decodificador: se saltan y lo que esperaba detrás sigue.
  function revisarVuelo(s) {
    var k, t = ahora(), tope = CFG.topeDecodTrozos * CFG.trozoSeg * 1000, saltados = 0;
    for (k in s.vuelo) if (t - s.vuelo[k].desde > tope) { s.vuelo[k].perder('tiempo'); saltados++; }
    if (saltados) { programar(s); revisarFin(s); }
  }

  // ---------- programación encadenada ----------
  function programar(s) {
    var it, falta;
    for (;;) {
      while (s.listos[s.proxSeq]) {
        it = s.listos[s.proxSeq]; delete s.listos[s.proxSeq]; s.proxSeq++;
        if (it.error) { s.perdidosSeg += it.esperado; continue; }
        if (!s.arrancado) {
          s.cola.push(it); s.pendSeg += Math.max(0, it.buf.duration - it.trim);
          if (s.pendSeg >= CFG.colchonSeg) arrancar(s);
          continue;
        }
        colocar(s, it);
      }
      // Lo decodificado detrás de un trozo pendiente no crece sin límite: pasado el tope, ese trozo se salta.
      falta = s.vuelo[s.proxSeq];
      if (!falta || segListos(s) <= CFG.maxListosSeg) break;
      falta.perder('cola');
    }
    if (!s.arrancado && s.finDecod && s.cola.length) arrancar(s);   // archivo corto: sin colchón completo
  }

  function arrancar(s) {
    var c = ctx.currentTime;
    s.arrancado = true;
    s.siguiente = Math.max(c + 0.1, s.empalme);      // en una reconexión, justo después de lo que ya sonaba
    s.tInicioCtx = s.siguiente;
    s.arranqueMs = Math.round(ahora() - s.tPeticion + 100);
    s.hitos.arranque_programado = s.arranqueMs;
    s.empalmado = s.empalme > c;
    emitir('arranca', { arranque_ms: s.arranqueMs, colchon_s: r2(s.pendSeg), ctx: ctx.state, empalmado: s.empalmado });
    var cola = s.cola; s.cola = []; s.pendSeg = 0;
    cola.forEach(function (it) { colocar(s, it); });
  }

  function colocar(s, it) {
    var now = ctx.currentTime, dur = Math.max(0, it.buf.duration - it.trim);
    if (s.siguiente < now + 0.005) {                           // se agotó lo programado: hueco audible
      var hueco = now + 0.05 - s.siguiente;
      s.huecos++; s.huecoMs += hueco * 1000;
      emitir('hueco', { n: s.huecos, hueco_ms: Math.round(hueco * 1000), en_vuelo: s.enVuelo });
      s.siguiente = now + 0.05;
    }
    var src = ctx.createBufferSource();
    src.buffer = it.buf;
    src.connect(gan);
    src.onended = function () { var i = s.fuentes.indexOf(src); if (i >= 0) s.fuentes.splice(i, 1); try { src.disconnect(); } catch (e) { /* ya suelta */ } };
    src.start(s.siguiente, it.trim);                           // desde "trim": se salta el solape (las tramas repetidas del trozo anterior)
    s.fuentes.push(src);
    s.siguiente += dur; s.audioSeg += dur;
  }

  function revisarFin(s) {
    if (s.finFuente && s.enVuelo === 0 && !s.finDecod) {
      s.finDecod = true;
      programar(s);
      if (!s.arrancado && !s.cola.length && !s.terminado) fallo(s, s.tipo === 'radio' ? 'lectura' : 'archivo', 'el flujo terminó sin audio');
    }
  }

  // ---------- reloj (cada 250 ms) ----------
  function alReloj() {
    var s = st;
    if (!s || !ctx) return;
    var c = ctx.currentTime, t = ahora(), k;
    // Los topes no cuentan el tiempo en pausa ni el que la app estuvo bloqueada (un tic tarde vale, como mucho, 1 s).
    var quieto = !s.prevPared ? 0 : s.pausado ? t - s.prevPared : Math.max(0, t - s.prevPared - 1000);
    if (quieto) { s.tSig += quieto; for (k in s.vuelo) s.vuelo[k].desde += quieto; }
    if (s.arrancado && s.siguiente !== s.sigVisto) { s.sigVisto = s.siguiente; s.tSig = t; s.bytesSig = s.bytes; }
    if (s.prevCtx !== null && !s.pausado) { s.ctxAvance += c - s.prevCtx; s.paredAvance += (t - s.prevPared) / 1000; }
    // El reloj va cada 250 ms: si tardó mucho más, la app estuvo bloqueada y los datos esperaban. No es silencio.
    if (s.prevPared && t - s.prevPared > 1000) s.ultimoByte = Math.min(t, s.ultimoByte + (t - s.prevPared));
    s.prevCtx = s.pausado ? null : c; s.prevPared = t;
    if (s.arrancado && !s.tSuena && c >= s.tInicioCtx && c > 0) {
      s.tSuena = t;
      emitir('suena', { arranque_ms: s.arranqueMs, ctx_t: r2(c) });
    }
    if (s.terminado || s.pausado) return;
    revisarVuelo(s);
    if (s.terminado) return;
    if (s.finDecod && s.arrancado && c >= s.siguiente) {
      s.terminado = true;
      emitir('fin', { audio_s: r1(s.audioSeg), huecos: s.huecos, errores_decode: s.errDecode });
      return;
    }
    if (s.tipo === 'radio') {
      // Una radio que se queda colgada sin cerrar la conexión nunca avisa: se vigila.
      if (!s.finFuente && s.arrancado && c >= s.siguiente && s.bytes > s.bytesSig && t - s.tSig > CFG.mudaMs) fallo(s, 'lectura', 'decodificación colgada');
      else if (!s.finFuente && t - s.ultimoByte > CFG.sinDatosMs && adelante(s) < CFG.maxAdelanteSeg / 2) fallo(s, 'lectura', 'sin datos durante ' + Math.round((t - s.ultimoByte) / 1000) + ' s');
      else if (!s.tSuena && t - s.tPeticion > CFG.arranqueMaxMs) fallo(s, 'arranque', 'no llegó a sonar en ' + Math.round(CFG.arranqueMaxMs / 1000) + ' s (contexto ' + ctx.state + ')');
    }
  }

  function resumen() {
    var e = estado();
    if (!e.activo) return;
    var v = document.getElementById('video'), o = {
      suena: e.suena, ctx: e.ctx_estado, adelante_s: r1(e.adelante_s), huecos: e.huecos, errores_decode: e.errores_decode,
      decod_ms_por_s: e.decod_seg ? Math.round(e.decod_ms / e.decod_seg) : null, desvio_max_ms: Math.round(e.desvio_max_ms),
      listos_n: e.listos_n, listos_s: r1(e.listos_s), vuelo_max_ms: Math.round(e.vuelo_max_ms), colgados: e.colgados,
      deriva: e.pared_avance_s > 1 ? r2(e.ctx_avance_s / e.pared_avance_s) : null, tramas_perdidas: e.tramas_perdidas, bytes: e.bytes
    };
    if (v && v.getAttribute('src')) {
      var tv = v.currentTime, p = ahora(), src = v.getAttribute('src');
      if (ultimaVentana && ultimaVentana.src === src && p > ultimaVentana.p) {
        // El video está en bucle: si volvió a empezar, a lo avanzado se le suman las vueltas (se deducen del tiempo real, a ~1x).
        var pared = (p - ultimaVentana.p) / 1000, dur = v.duration, avance = tv - ultimaVentana.t;
        if (dur > 0 && isFinite(dur) && Math.abs(avance) >= 0.05) {   // currentTime igual que antes = video detenido (no se cuentan vueltas)
          avance = ((avance % dur) + dur) % dur;
          avance += dur * Math.max(0, Math.round((pared - avance) / dur));
        }
        o.video_avance = r2(avance / pared);
      }
      ultimaVentana = { t: tv, p: p, src: src };
      o.video = { pausado: v.paused, rs: v.readyState, t: r1(tv) };
    } else ultimaVentana = null;
    registrar('ventana', o);
  }

  // ---------- API ----------
  function soltarFuentes(s) {
    s.fuentes.forEach(function (n) { try { n.onended = null; n.stop(0); n.disconnect(); } catch (e) { /* ya parada */ } });
    s.fuentes = [];
  }

  function parar() {
    sesion++;
    if (reloj) { clearInterval(reloj); reloj = null; }
    if (st) {
      try { if (st.fuente) st.fuente.cancelar(); } catch (e) { /* ya cerrada */ }
      soltarFuentes(st);
      vaciar(st);
      st = null;
    }
    huerfanas.forEach(soltarFuentes);
    huerfanas = [];
    ultimaVentana = null;
  }

  function iniciar(desc, cb, empalmar) {
    if (!AC) return;
    var previo = st, tFin = 0;
    sesion++;
    if (reloj) { clearInterval(reloj); reloj = null; }
    if (previo) {
      try { if (previo.fuente) previo.fuente.cancelar(); } catch (e) { /* ya cerrada */ }
      if (empalmar && previo.arrancado && ctx && previo.siguiente > ctx.currentTime) {
        tFin = previo.siguiente;
        huerfanas.push(previo);                   // lo ya programado sigue sonando mientras se reconecta
      } else soltarFuentes(previo);
      vaciar(previo);
    }
    if (empalmar) huerfanas = huerfanas.filter(function (h) { return h.fuentes.length > 0; });
    else { huerfanas.forEach(soltarFuentes); huerfanas = []; }
    var s = nuevoSt(desc, cb);
    s.empalme = tFin;
    st = s;
    try { contexto(); } catch (e2) { fallo(s, 'formato', 'AudioContext: ' + e2); return; }
    despertar();
    emitir('inicio', { tipo: desc.tipo, destino: desc.url || desc.uri, empalmar: !!tFin });
    s.fuente = desc.tipo === 'radio' ? fuenteRed(desc.url) : fuenteArchivo(desc.uri);
    reloj = setInterval(alReloj, 250);
    s.fuente.abrir(function (err, info) {
      if (s.id !== sesion) return;
      s.hitos.headers = Math.round(ahora() - s.tPeticion);
      if (err) { fallo(s, err.tipo || 'red', err.msg || String(err)); return; }
      emitir('abierta', info);
      bucle(s);
    });
  }

  // Pausa de un archivo: congela el reloj de audio (se retoma donde iba).
  function pausar() {
    var s = st;
    if (!s || s.pausado || !ctx) return;
    s.pausado = true; s.tPausa = ahora(); s.prevCtx = null;
    emitir('pausa', { adelante_s: r1(adelante(s)) });
    try { ctx.suspend(); } catch (e) { registrar('error', { donde: 'suspend', msg: String(e) }); }
  }
  function reanudar() {
    var s = st;
    if (!s || !s.pausado || !ctx) return;
    s.pausado = false; s.prevCtx = null;
    emitir('reanuda', { pausado_s: r1((ahora() - s.tPausa) / 1000) });
    try { ctx.resume(); } catch (e) { registrar('error', { donde: 'resume', msg: String(e) }); }
  }

  function volumen(v) {
    vol = Math.max(0, Math.min(1, v));
    if (gan) { try { gan.gain.setTargetAtTime(vol, ctx.currentTime, 0.03); } catch (e) { gan.gain.value = vol; } }
    return vol;
  }

  function estado() {
    var s = st, k, listosN = s ? s.cola.length : 0;
    if (!s || !ctx) return { activo: false, vol: vol };
    for (k in s.listos) if (s.listos[k].buf) listosN++;
    return {
      listos_n: listosN, listos_s: segListos(s) + s.pendSeg, vuelo_max_ms: vueloMaxMs(s), colgados: s.colgados, en_vuelo: s.enVuelo, en_vuelo_s: s.enVueloSeg,
      activo: true, nombre: s.desc.nombre, tipo: s.tipo, empalmado: !!s.empalmado, formato: s.troc.formato(), ctx_estado: ctx.state, ctx_t: ctx.currentTime, vol: vol,
      pausado: s.pausado, arrancado: s.arrancado, suena: !!s.tSuena, arranque_ms: s.arranqueMs, hitos: s.hitos, adelante_s: adelante(s),
      bytes: s.bytes, audio_seg: s.audioSeg, decod_ms: s.decodMs, decod_seg: s.decodSeg, trozos: s.trozos, huecos: s.huecos, hueco_ms: s.huecoMs,
      errores_decode: s.errDecode, desvio_max_ms: s.desvioMax, ctx_avance_s: s.ctxAvance, pared_avance_s: s.paredAvance,
      terminado: s.terminado, error: s.error, info: s.fuente && s.fuente.info, tramas_perdidas: s.troc.perdidos(), tramas: s.troc.tramas()
    };
  }

  if (S.diagnostico) setInterval(resumen, 10000);

  window.AudioWeb = {
    soportado: function () {
      return !!(AC && S.audioWeb !== false && window.Uint8Array && window.fetch && window.Promise);
    },
    reproducir: iniciar, parar: parar, pausar: pausar, reanudar: reanudar, volumen: volumen, estado: estado, registrar: registrar,
    // Para las pruebas de lógica en el PC.
    _troceador: crearTroceador, _cfg: CFG
  };
})();
