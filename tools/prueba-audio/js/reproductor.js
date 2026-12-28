// Reproductor Web Audio en streaming (ES5): lee bytes de una fuente (Fuentes), los parte en trozos de trama (Troceador), decodifica cada
// trozo con decodeAudioData y los encadena SIN HUECOS programando AudioBufferSourceNode.start(t) uno tras otro, con un colchon inicial.
// No usa ningun <audio>. Mide: latencia de arranque, huecos (underruns), tiempo de decodificacion, CPU de JS, avance del reloj de audio.
//   desc = { nombre, formato: 'mp3' | 'aac', url, fuente: function () { return Fuentes.red(url) | Fuentes.archivo(...) } }
var Reproductor = (function () {
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, gan = null, vol = 1, sesion = 0, st = null, reloj = null;

  function ahora() { return window.performance ? performance.now() : Date.now(); }
  function r1(x) { return Math.round(10 * x) / 10; }
  function r2(x) { return Math.round(100 * x) / 100; }
  function hex(u, n) { var s = [], i; for (i = 0; i < n && i < u.length; i++) s.push((u[i] < 16 ? '0' : '') + u[i].toString(16)); return s.join(' '); }

  function emitir(evento, extra) {
    var o = { evento: evento }, k;
    if (st) { o.emisora = st.desc.nombre; o.ms = Math.round(ahora() - st.tPeticion); }
    if (extra) for (k in extra) o[k] = extra[k];
    if (api.alEvento) api.alEvento(o);
  }

  function contexto() {
    if (ctx && ctx.state !== 'closed') return ctx;
    ctx = new AC();
    gan = ctx.createGain();
    gan.gain.value = vol;
    gan.connect(ctx.destination);
    var o = { estado: ctx.state, sample_rate: ctx.sampleRate, base_latency: ctx.baseLatency === undefined ? null : r2(ctx.baseLatency) };
    if (ctx.outputLatency !== undefined) o.output_latency = r2(ctx.outputLatency);
    emitir('contexto', o);
    return ctx;
  }
  function despertar() {
    // Autoplay: en la TV suele estar permitido; en la PC hace falta un gesto (cualquier tecla). Se reintenta en cada tecla desde main.js.
    if (ctx && ctx.state === 'suspended' && ctx.resume && (!st || !st.pausado)) { try { ctx.resume(); } catch (e) { /* sin gesto */ } }
  }

  function nuevoSt(desc) {
    return {
      id: ++sesion, desc: desc, tPeticion: ahora(), fuente: null, troc: Troceador.crear(desc.formato),
      seq: 0, proxSeq: 0, listos: {}, cola: [], pendSeg: 0, enVuelo: 0, enVueloSeg: 0,
      arrancado: false, siguiente: 0, tInicioCtx: 0, arranqueMs: null, tSuena: 0, finFuente: false, finDecod: false, terminado: false, pausado: false,
      bytes: 0, audioSeg: 0, decodMs: 0, decodMsMax: 0, decodSeg: 0, trozos: 0, huecos: 0, huecoMs: 0, errDecode: 0, jsMs: 0,
      desvioAbs: 0, desvioMax: 0, perdidosSeg: 0, fuentes: [], ctxAvance: 0, paredAvance: 0, prevCtx: null, prevPared: 0,
      hitos: {}, error: null, tPausa: 0, esperaReanuda: null, erroresMostrados: 0
    };
  }

  function adelante(s) {
    var ya = s.arrancado ? Math.max(0, s.siguiente - ctx.currentTime) : s.pendSeg;
    return ya + s.enVueloSeg;
  }

  function fallo(s, donde, err) {
    if (s.terminado) return;
    s.error = donde + ': ' + err; s.terminado = true;
    emitir('error', { donde: donde, error: String(err), info: s.fuente && s.fuente.info });
  }

  // ---------- bucle de lectura ----------
  function bucle(s) {
    if (s.id !== sesion || s.terminado || s.finFuente) return;
    if (adelante(s) > S.maxAdelanteSeg) { setTimeout(function () { bucle(s); }, 200); return; }   // contrapresion: no se lee mas red
    s.fuente.leer(function (err, datos) {
      if (s.id !== sesion) return;
      if (err) { fallo(s, 'leer', err); return; }
      var t0 = ahora(), tr;
      if (!datos) {
        s.finFuente = true;
        s.troc.terminar();
        while ((tr = s.troc.sacar(0, true))) decodificar(s, tr);
        s.jsMs += ahora() - t0;
        revisarFin(s);
        return;
      }
      if (s.hitos.primer_byte === undefined) { s.hitos.primer_byte = Math.round(t0 - s.tPeticion); emitir('primer_byte', { bytes: datos.length }); }
      s.bytes += datos.length;
      s.troc.empujar(datos);
      while ((tr = s.troc.sacar(S.trozoSeg))) decodificar(s, tr);
      s.jsMs += ahora() - t0;
      bucle(s);
    });
  }

  // ---------- decodificacion ----------
  function decodificar(s, tr) {
    var seq = s.seq++, t0 = ahora(), hecho = false, nBytes = tr.bytes.length, inicio = hex(tr.bytes, 8);   // decodeAudioData deja el buffer vacio (lo traspasa)
    s.enVuelo++; s.enVueloSeg += tr.esperado;

    function ok(buf) {
      if (hecho) return; hecho = true;
      if (s.id !== sesion) return;
      var ms = ahora() - t0, esperadoTotal = tr.trim + tr.esperado, desvio = (buf.duration - esperadoTotal) * 1000;
      s.enVuelo--; s.enVueloSeg -= tr.esperado;
      s.decodMs += ms; if (ms > s.decodMsMax) s.decodMsMax = ms;
      s.decodSeg += tr.esperado; s.trozos++;
      s.desvioAbs += Math.abs(desvio); if (Math.abs(desvio) > s.desvioMax) s.desvioMax = Math.abs(desvio);
      if (s.hitos.primer_trozo === undefined) {
        s.hitos.primer_trozo = Math.round(ahora() - s.tPeticion);
        emitir('primer_trozo', {
          decod_ms: Math.round(ms), canales: buf.numberOfChannels, rate: buf.sampleRate, dur_s: r2(buf.duration), esperado_s: r2(esperadoTotal),
          desvio_ms: Math.round(desvio), bytes: nBytes, tramas: tr.nuevas, spf: tr.spf, rate_fuente: tr.rate, trim_s: r2(tr.trim)
        });
      }
      s.listos[seq] = { buf: buf, trim: tr.trim, esperado: tr.esperado };
      programar(s); revisarFin(s);
    }
    function mal(e) {
      if (hecho) return; hecho = true;
      if (s.id !== sesion) return;
      s.enVuelo--; s.enVueloSeg -= tr.esperado;
      s.errDecode++;
      if (s.erroresMostrados++ < 5) emitir('decode_error', { seq: seq, bytes: nBytes, inicio: inicio, msg: String(e && (e.message || e.name) || e) });
      s.listos[seq] = { error: true, esperado: tr.esperado };
      programar(s);
      if (s.errDecode >= 3 && s.trozos === 0) fallo(s, 'formato', 'decodeAudioData no acepta este flujo (' + s.desc.formato + ')');
      else revisarFin(s);
    }
    try {
      var p = ctx.decodeAudioData(tr.bytes.buffer, ok, mal);
      if (p && p.catch) p.catch(function () { /* ya lo atiende mal() */ });
    } catch (e) { mal(e); }
  }

  // ---------- programacion encadenada ----------
  function programar(s) {
    var it;
    while (s.listos[s.proxSeq]) {
      it = s.listos[s.proxSeq]; delete s.listos[s.proxSeq]; s.proxSeq++;
      if (it.error) { s.perdidosSeg += it.esperado; continue; }
      if (!s.arrancado) {
        s.cola.push(it); s.pendSeg += Math.max(0, it.buf.duration - it.trim);
        if (s.pendSeg >= S.colchonSeg) arrancar(s);
        continue;
      }
      colocar(s, it);
    }
    if (!s.arrancado && s.finDecod && s.cola.length) arrancar(s);   // archivo corto: sin colchon completo
  }

  function arrancar(s) {
    var c = ctx.currentTime, t = ahora();
    s.arrancado = true; s.siguiente = c + 0.1; s.tInicioCtx = s.siguiente;
    s.arranqueMs = Math.round(t - s.tPeticion + 100);          // hasta el instante programado del primer sonido (el reloj de audio se vigila abajo)
    s.hitos.arranque_programado = s.arranqueMs;
    emitir('arranca', { arranque_ms: s.arranqueMs, colchon_s: r2(s.pendSeg), ctx: ctx.state });
    var cola = s.cola; s.cola = []; s.pendSeg = 0;
    cola.forEach(function (it) { colocar(s, it); });
  }

  function colocar(s, it) {
    var now = ctx.currentTime, dur = Math.max(0, it.buf.duration - it.trim);
    if (s.siguiente < now + 0.005) {                           // se agoto lo programado: hueco audible
      var hueco = now + 0.05 - s.siguiente;
      s.huecos++; s.huecoMs += hueco * 1000;
      emitir('hueco', { n: s.huecos, hueco_ms: Math.round(hueco * 1000), adelante_s: 0, enVuelo: s.enVuelo });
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
    }
  }

  // ---------- reloj (cada 250 ms) ----------
  function alReloj() {
    var s = st;
    if (!s || !ctx) return;
    var c = ctx.currentTime, t = ahora();
    if (s.prevCtx !== null && !s.pausado) { s.ctxAvance += c - s.prevCtx; s.paredAvance += (t - s.prevPared) / 1000; }
    s.prevCtx = s.pausado ? null : c; s.prevPared = t;
    if (s.arrancado && !s.tSuena && c >= s.tInicioCtx) {
      s.tSuena = t;
      emitir('suena', { arranque_ms: s.arranqueMs, ctx_t: r2(c) });
    }
    if (s.esperaReanuda && !s.pausado && c > s.esperaReanuda.c0 + 0.05) {
      emitir('reanuda_audible', { ms: Math.round(t - s.esperaReanuda.t0), pausado_s: s.esperaReanuda.pausado_s, adelante_s: r1(adelante(s)) });
      s.esperaReanuda = null;
    }
    if (s.finDecod && !s.terminado && s.arrancado && c >= s.siguiente) {
      s.terminado = true;
      emitir('fin', { audio_s: r1(s.audioSeg), huecos: s.huecos, errores_decode: s.errDecode });
    }
  }

  // ---------- API ----------
  function parar(cerrar) {
    sesion++;
    if (reloj) { clearInterval(reloj); reloj = null; }
    if (st) {
      try { if (st.fuente) st.fuente.cancelar(); } catch (e) { /* ya cerrada */ }
      st.fuentes.forEach(function (n) { try { n.onended = null; n.stop(0); n.disconnect(); } catch (e) { /* ya parada */ } });
      st = null;
    }
    if (cerrar && ctx) { try { if (ctx.close) ctx.close(); } catch (e) { /* sin close */ } ctx = null; gan = null; }
  }

  function iniciar(desc) {
    if (!AC) { emitir('error', { donde: 'contexto', error: 'sin AudioContext' }); return; }
    parar(false);
    var s = nuevoSt(desc);
    st = s;
    contexto(); despertar();
    emitir('inicio', { url: desc.url || (desc.ruta || ''), formato: desc.formato, motivo: desc.motivo || 'escena' });
    s.fuente = desc.fuente();
    reloj = setInterval(alReloj, 250);
    s.fuente.abrir(function (err, info) {
      if (s.id !== sesion) return;
      s.hitos.headers = Math.round(ahora() - s.tPeticion);
      if (err) { fallo(s, 'abrir', err); return; }
      emitir('abierta', info);
      bucle(s);
    });
  }

  function pausar() {
    var s = st;
    if (!s || s.pausado || !ctx) return;
    s.pausado = true; s.tPausa = ahora(); s.prevCtx = null;
    var t0 = ahora();
    emitir('pausa', { adelante_s: r1(adelante(s)) });
    try { var p = ctx.suspend(); if (p && p.then) p.then(function () { emitir('pausa_ok', { ms: Math.round(ahora() - t0), ctx: ctx && ctx.state }); }); } catch (e) { emitir('error', { donde: 'suspend', error: String(e) }); }
  }
  function reanudar() {
    var s = st;
    if (!s || !s.pausado || !ctx) return;
    var t0 = ahora(), c0 = ctx.currentTime;
    s.pausado = false; s.prevCtx = null;
    s.esperaReanuda = { t0: t0, c0: c0, pausado_s: r1((t0 - s.tPausa) / 1000) };
    try { var p = ctx.resume(); if (p && p.then) p.then(function () { emitir('reanuda_ok', { ms: Math.round(ahora() - t0), ctx: ctx && ctx.state }); }); } catch (e) { emitir('error', { donde: 'resume', error: String(e) }); }
  }
  function alternarPausa() { if (st && st.pausado) reanudar(); else pausar(); }

  function volumen(v) {
    vol = Math.max(0, Math.min(1, Math.round(v * 100) / 100));
    if (gan) { try { gan.gain.setTargetAtTime(vol, ctx.currentTime, 0.03); } catch (e) { gan.gain.value = vol; } }
    emitir('volumen', { vol: vol });
    return vol;
  }

  function cambiar(desc) {
    var ctxPausado = st && st.pausado;
    emitir('cambio', { a: desc.nombre, estaba_pausado: !!ctxPausado });
    desc.motivo = 'cambio';
    iniciar(desc);        // conserva el AudioContext y la ganancia: es lo que haria la app al cambiar de emisora
  }

  function estado() {
    var s = st;
    if (!s || !ctx) return { activo: false, vol: vol };
    return {
      activo: true, nombre: s.desc.nombre, formato: s.desc.formato, ctx_estado: ctx.state, ctx_t: ctx.currentTime, ctx_rate: ctx.sampleRate, vol: vol,
      pausado: s.pausado, arrancado: s.arrancado, suena: !!s.tSuena, arranque_ms: s.arranqueMs, hitos: s.hitos, adelante_s: adelante(s),
      bytes: s.bytes, audio_seg: s.audioSeg, decod_ms: s.decodMs, decod_max_ms: s.decodMsMax, decod_seg: s.decodSeg, trozos: s.trozos,
      huecos: s.huecos, hueco_ms: s.huecoMs, errores_decode: s.errDecode, js_ms: s.jsMs, desvio_abs_ms: s.desvioAbs, desvio_max_ms: s.desvioMax,
      ctx_avance_s: s.ctxAvance, pared_avance_s: s.paredAvance, perdidos_seg: s.perdidosSeg, fuentes_vivas: s.fuentes.length,
      terminado: s.terminado, error: s.error, info: s.fuente && s.fuente.info, tramas_perdidas: s.troc.perdidos(), tramas: s.troc.tramas()
    };
  }

  var api = {
    iniciar: iniciar, parar: parar, pausar: pausar, reanudar: reanudar, alternarPausa: alternarPausa, volumen: volumen, cambiar: cambiar,
    estado: estado, despertar: despertar, vol: function () { return vol; }, alEvento: null,
    soportado: function () { return !!AC; }
  };
  return api;
})();
