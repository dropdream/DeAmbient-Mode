// Controlador de la prueba de audio (ES5): escenas, ventanas de medicion, HUD, teclas e informes.
// El video de fondo corre siempre (Fondo). Cada 10 s sale una "ventana" con: fps del video, cuadros caidos, pausas/waiting del video,
// y, segun la escena, el estado del audio (huecos, decodificacion, CPU de JS, deriva del reloj de audio, kbps) o del <audio> de control.
(function () {
  var hud = document.getElementById('hud');
  var idx = 0, estado = 'cargando', corrida = 0, escena = null, infoEscena = {}, hudOculto = false, motivo = '', resumenes = [];
  var med = null;                    // medicion en curso
  var lag = { max: 0, suma: 0, n: 0 }, rafN = 0, previoReloj = 0;
  var r1 = Informe.r1, r2 = Informe.r2;

  // Contadores acumulados del reproductor Web Audio de los que se informa la diferencia por ventana.
  var ACUM = ['bytes', 'audio_seg', 'decod_ms', 'decod_seg', 'trozos', 'huecos', 'hueco_ms', 'errores_decode', 'js_ms', 'desvio_abs_ms', 'ctx_avance_s', 'pared_avance_s'];

  function ahora() { return window.performance ? performance.now() : Date.now(); }
  function copiar(a, b) { return Informe.copiar(a, b); }

  // ---------- informes del audio ----------
  Reproductor.alEvento = function (o) { o.ev = 'audio'; o.escena = escena ? escena.id : null; Informe.enviar(o); };
  Fondo.contexto = function () {
    var a = Reproductor.estado(), t = ControlAudio.estado();
    if (a.activo) return { wa: true, suena: a.suena, pausado: a.pausado, ctx: a.ctx_estado, adelante_s: r1(a.adelante_s), huecos: a.huecos };
    if (t.activo) return { tag: true, sonando: t.sonando, pausado: t.pausado, listo: t.listo };
    return null;
  };

  function inicioApp() {
    var ca = document.createElement('audio'), cv = document.createElement('video');
    var o = {
      ev: 'inicio', ua: navigator.userAgent, pantalla: screen.width + 'x' + screen.height, ventana: window.innerWidth + 'x' + window.innerHeight,
      tizen: typeof tizen !== 'undefined',
      audioctx: Reproductor.soportado(), fetch: !!window.fetch, readable_stream: !!(window.ReadableStream), abort_controller: !!window.AbortController,
      memoria_api: !!(window.performance && performance.memory), mem_mb: Informe.memoriaMb(),
      can_play: {
        mp3: ca.canPlayType('audio/mpeg'), aac: ca.canPlayType('audio/aac'), mp4a: ca.canPlayType('audio/mp4; codecs="mp4a.40.2"'),
        h264_high_1080p60: cv.canPlayType('video/mp4; codecs="avc1.640032"')
      },
      escenas: Escenas.map(function (e) { return e.id; }), ajustes: { duracion: S.duracion, ventana: S.ventana, auto: S.auto, trozo_s: S.trozoSeg, colchon_s: S.colchonSeg }
    };
    try { if (typeof tizen !== 'undefined' && tizen.systeminfo) { tizen.systeminfo.getPropertyValue('MEMORY', function (m) { Informe.enviar({ ev: 'sistema', memoria: m }); }, function () { /* sin info */ }); } } catch (e) { /* sin tizen */ }
    Informe.enviar(o);
  }

  // ---------- escenas ----------
  function duracionEscena() { return S.duracionFija ? S.duracion : (escena.duracion || S.duracion); }

  function irA(n, forzar) {
    if (n < 0 || n >= Escenas.length) return;
    if (n === idx && escena && !forzar) return;
    corrida++;
    var mia = corrida;
    med = null;
    if (escena) { try { escena.parar(); } catch (e) { /* ya parada */ } }
    idx = n; escena = Escenas[n]; estado = 'cargando'; motivo = ''; infoEscena = {};
    try {
      escena.iniciar(function (info) {
        if (mia !== corrida) return;
        infoEscena = info || {};
        if (infoEscena.omitir) {
          estado = 'omitida'; motivo = infoEscena.error || 'no disponible';
          Informe.enviar(copiar({ ev: 'escena_omitida', escena: escena.id, motivo: motivo }, infoEscena));
          if (S.auto) setTimeout(function () { if (mia === corrida) siguienteAuto(); }, 3000);
          return;
        }
        medir(mia);
      });
    } catch (e) {
      estado = 'omitida'; motivo = 'excepcion: ' + (e && e.message || e);
      Informe.enviar({ ev: 'escena_omitida', escena: escena.id, motivo: motivo });
      if (S.auto) setTimeout(function () { if (mia === corrida) siguienteAuto(); }, 3000);
    }
  }

  function medir(mia) {
    estado = 'midiendo';
    var t = ahora();
    med = {
      mia: mia, t0: t, tV: t, n: 0, ultSeg: 0, dur: duracionEscena(), prevVideo: Fondo.muestra(), prevAudio: Reproductor.estado(), prevTag: ControlAudio.estado(),
      fps: [], huecos: 0, memIni: Informe.memoriaMb(), memMax: 0, lagMaxTotal: 0
    };
    lag = { max: 0, suma: 0, n: 0 }; rafN = 0;
    Informe.enviar(copiar({ ev: 'escena_inicio', escena: escena.id, nombre: escena.nombre, segundos: med.dur, mem_mb: med.memIni }, infoEscena));
  }

  function delta(a, b, k) { return (a[k] || 0) - (b[k] || 0); }

  function cerrarVentana(t) {
    var dt = (t - med.tV) / 1000;
    if (dt <= 0) return;
    var a = Fondo.muestra(), p = med.prevVideo, v;
    v = {
      ev: 'ventana', escena: escena.id, ventana: ++med.n, t_s: Math.round((t - med.t0) / 1000),
      video_fps: r1((a.cuadros - p.cuadros) / dt), video_caidos: a.caidos - p.caidos, video_avance: r2((a.avance - p.avance) / dt),
      video_pausado: a.pausado, video_pausas: a.pausas - p.pausas, video_waiting: (a.waiting - p.waiting) + (a.stalled - p.stalled), video_errores: a.errores - p.errores,
      raf_fps: Math.min(60, r1(rafN / dt)), lag_max_ms: Math.round(lag.max), lag_medio_ms: lag.n ? Math.round(lag.suma / lag.n) : 0, mem_mb: Informe.memoriaMb()
    };
    med.fps.push(v.video_fps);
    if (v.mem_mb && v.mem_mb > med.memMax) med.memMax = v.mem_mb;
    if (lag.max > med.lagMaxTotal) med.lagMaxTotal = lag.max;

    var r = Reproductor.estado();
    if (r.activo) {
      var d = {}, i, pa = med.prevAudio.activo ? med.prevAudio : {};
      for (i = 0; i < ACUM.length; i++) d[ACUM[i]] = delta(r, pa, ACUM[i]);
      v.audio = {
        ctx: r.ctx_estado, pausado: r.pausado, suena: r.suena, adelante_s: r1(r.adelante_s), huecos: d.huecos, hueco_ms: Math.round(d.hueco_ms),
        errores_decode: d.errores_decode, trozos: d.trozos,
        decod_ms_por_s_audio: d.decod_seg > 0 ? Math.round(d.decod_ms / d.decod_seg) : null,       // ms de decodificacion (reloj de pared) por segundo de audio decodificado
        js_ms_por_s: r1(d.js_ms / dt),                                                                // ms de hilo principal que gasta el reproductor por segundo real
        desvio_ms: d.trozos > 0 ? r1(d.desvio_abs_ms / d.trozos) : null,                              // |duracion decodificada - esperada| por trozo (SBR, retardo del codec)
        kbps: r1(d.bytes * 8 / 1000 / dt), deriva: d.pared_avance_s > 0 ? r2(d.ctx_avance_s / d.pared_avance_s) : null   // deriva = avance del reloj de audio / reloj de pared (1.00 = bien)
      };
      med.huecos += d.huecos;
    }
    var c = ControlAudio.estado();
    if (c.activo) {
      var pt = med.prevTag.activo ? med.prevTag : {};
      v.tag = { sonando: c.sonando, pausado: c.pausado, listo: c.listo, pausas: c.pausas - (pt.pausas || 0), waiting: (c.waiting - (pt.waiting || 0)) + (c.stalled - (pt.stalled || 0)),
        errores: c.errores - (pt.errores || 0), avance: r2((c.avance_s - (pt.avance_s || 0)) / dt) };
    }
    Informe.enviar(v);
    med.prevVideo = a; med.prevAudio = r; med.prevTag = c; med.tV = t; lag = { max: 0, suma: 0, n: 0 }; rafN = 0;
  }

  function terminarMedicion(t) {
    var mia = med.mia, a = Fondo.muestra();
    var r = Reproductor.estado(), c = ControlAudio.estado(), seg = (t - med.t0) / 1000;
    var suma = 0, mn = 9999, i;
    for (i = 0; i < med.fps.length; i++) { suma += med.fps[i]; if (med.fps[i] < mn) mn = med.fps[i]; }
    var fpsMedia = med.fps.length ? suma / med.fps.length : 0;
    var deriva = r.activo && r.pared_avance_s > 0 ? r.ctx_avance_s / r.pared_avance_s : null;
    var res = {
      ev: 'resumen', escena: escena.id, nombre: escena.nombre, duracion_s: Math.round(seg), ventanas: med.fps.length,
      video_fps_media: r1(fpsMedia), video_fps_min_ventana: med.fps.length ? mn : null,
      video_pausas: a.pausas, video_waiting: a.waiting + a.stalled, video_errores: a.errores, video_caidos: a.caidos, video_pausado_al_final: a.pausado,
      lag_max_ms: Math.round(med.lagMaxTotal), mem_inicio_mb: med.memIni, mem_max_mb: med.memMax || null, mem_fin_mb: Informe.memoriaMb()
    };
    if (r.activo) {
      res.audio = {
        emisora: r.nombre, formato: r.formato, arranque_ms: r.arranque_ms, hitos_ms: r.hitos, huecos: r.huecos, hueco_ms: Math.round(r.hueco_ms), errores_decode: r.errores_decode,
        trozos: r.trozos, audio_s: r1(r.audio_seg), kbps_medio: seg > 0 ? r1(r.bytes * 8 / 1000 / seg) : null,
        decod_ms_por_s_audio: r.decod_seg > 0 ? Math.round(r.decod_ms / r.decod_seg) : null, decod_max_ms: Math.round(r.decod_max_ms),
        js_ms_por_s: r1(r.js_ms / seg), desvio_ms_medio: r.trozos ? r1(r.desvio_abs_ms / r.trozos) : null, desvio_ms_max: Math.round(r.desvio_max_ms),
        deriva: deriva === null ? null : r2(deriva), tramas: r.tramas, tramas_perdidas: r.tramas_perdidas, perdidos_s: r1(r.perdidos_seg),
        terminado: r.terminado, error: r.error, info: r.info, ctx: r.ctx_estado, ctx_rate: r.ctx_rate
      };
      res.veredicto = {
        sin_cortes: r.huecos === 0 && r.errores_decode === 0 && !r.error && (r.terminado || r.suena) && (deriva === null || deriva >= 0.97),
        video_ok: fpsMedia >= S.fpsOk && a.pausas === 0 && a.errores === 0 && a.waiting + a.stalled === 0,
        arranque_ok: r.arranque_ms !== null && r.arranque_ms < S.arranqueOkMs
      };
      res.veredicto.cumple = res.veredicto.sin_cortes && res.veredicto.video_ok && res.veredicto.arranque_ok;
    }
    if (c.activo) {
      res.tag = { arranque_ms: c.arranque_ms, sonando: c.sonando, pausas: c.pausas, waiting: c.waiting, stalled: c.stalled, errores: c.errores, avance_s: r1(c.avance_s) };
      res.conflicto = (a.pausas + a.waiting + a.stalled > 0) || c.pausas > 0 || c.waiting > 0 || c.stalled > 0 || !c.sonando;
    }
    resumenes.push(res);
    Informe.enviar(res);
    estado = 'listo';
    med = null;
    if (S.auto) setTimeout(function () { if (mia === corrida) siguienteAuto(); }, 1000);
  }

  function siguienteAuto() {
    if (idx + 1 < Escenas.length) { irA(idx + 1); return; }
    estado = 'fin de la tanda';
    Informe.enviar({
      ev: 'tanda_fin', escenas: resumenes.length,
      tabla: resumenes.map(function (r) {
        return r.escena + ' video ' + r.video_fps_media + ' fps' + (r.veredicto ? ' | huecos ' + r.audio.huecos + ' arranque ' + r.audio.arranque_ms + ' ms | cumple=' + r.veredicto.cumple : '') + (r.conflicto !== undefined ? ' | conflicto=' + r.conflicto : '');
      })
    });
  }

  // ---------- reloj de 250 ms ----------
  function reloj() {
    var t = ahora();
    if (previoReloj) {
      var l = t - previoReloj - 250;
      if (l < 0) l = 0;
      if (med) { lag.suma += l; lag.n++; if (l > lag.max) lag.max = l; }
    }
    previoReloj = t;
    Fondo.sondear(t); ControlAudio.sondear();
    if (!med) return;
    var seg = Math.floor((t - med.t0) / 1000);
    if (seg !== med.ultSeg) {
      med.ultSeg = seg;
      if (escena.alSegundo) { try { escena.alSegundo(seg); } catch (e) { /* guion */ } }
    }
    if (t - med.tV >= S.ventana * 1000) cerrarVentana(t);
    if (t - med.t0 >= med.dur * 1000) {
      if (t - med.tV >= 2000) cerrarVentana(t);
      terminarMedicion(t);
    }
  }
  setInterval(reloj, 250);
  (function contarRaf() { rafN++; requestAnimationFrame(contarRaf); })();

  // ---------- HUD ----------
  function dibujarHud() {
    if (hudOculto) { hud.className = 'oculto'; return; }
    hud.className = '';
    var e = Escenas[idx], l = Informe.estado(), v = Fondo.muestra(), a = Reproductor.estado(), c = ControlAudio.estado();
    var t = estado === 'midiendo' && med ? Math.round((ahora() - med.t0) / 1000) + ' / ' + med.dur + ' s' : estado;
    var lineas = [
      '[' + (idx + 1) + '/' + Escenas.length + '] ' + e.nombre,
      e.nota,
      'estado: ' + t + (motivo ? '  (' + motivo + ')' : '') + (S.auto ? '   AUTO' : ''),
      'VIDEO: ' + Fondo.fpsAhora() + ' fps   pausado=' + v.pausado + '  pausas ' + v.pausas + '  waiting ' + (v.waiting + v.stalled) + '  caidos ' + v.caidos
    ];
    if (a.activo) {
      var inf = a.info || {};
      lineas.push('AUDIO WA: ' + (a.error ? 'ERROR ' + a.error : (a.pausado ? 'PAUSADO' : (a.suena ? 'SUENA' : 'cargando...'))) + '   ' + a.nombre + ' (' + a.formato + ')');
      lineas.push('  adelante ' + r1(a.adelante_s) + ' s   huecos ' + a.huecos + ' (' + Math.round(a.hueco_ms) + ' ms)   trozos ' + a.trozos + '   dec.err ' + a.errores_decode + '   vol ' + Math.round(a.vol * 100) + '%');
      lineas.push('  arranque ' + (a.arranque_ms === null ? '-' : a.arranque_ms + ' ms') + '   ctx ' + a.ctx_estado + ' ' + a.ctx_rate + ' Hz   via ' + (inf.via || '-') + '  cors ' + (inf.cors || '-'));
    } else if (c.activo) {
      lineas.push('AUDIO <audio>: ' + (c.sonando ? 'SUENA' : (c.pausado ? 'pausado' : 'cargando')) + '  t ' + r1(c.t) + '  listo ' + c.listo + '  pausas ' + c.pausas + '  waiting ' + (c.waiting + c.stalled));
    } else {
      lineas.push('AUDIO: apagado');
    }
    lineas.push('mem ' + (Informe.memoriaMb() === null ? '-' : Informe.memoriaMb() + ' MB') + '   log: ' + l.ok + ' ok, ' + l.fallos + ' fallos');
    lineas.push('< > escena   OK reinicia   1 pausa   4/5 vol   6 emisora   3 auto   7 dur ' + S.duracion + ' s   2 HUD');
    hud.textContent = lineas.join('\n');
  }
  setInterval(dibujarHud, 500);

  // ---------- teclas ----------
  function siguienteEmisora() {
    var a = Reproductor.estado(), n, e;
    if (!a.activo) return;
    n = (Escenas.indiceEmisora(idDeNombre(a.nombre)) + 1) % S.emisoras.length;
    e = S.emisoras[n];
    Reproductor.cambiar(Escenas.descRed(e));
  }
  function idDeNombre(nombre) {
    var i;
    for (i = 0; i < S.emisoras.length; i++) if (S.emisoras[i].nombre === nombre) return S.emisoras[i].id;
    return S.emisoras[0].id;
  }

  try { ['0', '1', '2', '3', '4', '5', '6', '7'].forEach(function (k) { try { tizen.tvinputdevice.registerKey(k); } catch (e) { /* no disponible */ } }); } catch (e1) { /* fuera de la TV */ }
  document.addEventListener('keydown', function (ev) {
    Reproductor.despertar();            // el primer gesto desbloquea el AudioContext en el navegador de la PC
    switch (ev.keyCode) {
      case 37: irA(idx - 1); break;
      case 39: irA(idx + 1); break;
      case 13: irA(idx, true); break;
      case 49: if (Escenas[idx].tipo === 'tag') ControlAudio.alternarPausa(); else Reproductor.alternarPausa(); break;
      case 50: hudOculto = !hudOculto; dibujarHud(); break;
      case 51: S.auto = !S.auto; if (S.auto && estado === 'listo') siguienteAuto(); break;
      case 52: Reproductor.volumen(Reproductor.vol() - 0.1); break;
      case 53: Reproductor.volumen(Reproductor.vol() + 0.1); break;
      case 54: siguienteEmisora(); break;
      case 55: S.duracion = S.duracion === 300 ? 60 : 300; S.duracionFija = true; break;
      case 10009: case 27: try { tizen.application.getCurrentApplication().exit(); } catch (e) { /* fuera de la TV */ } break;
      default: return;
    }
    ev.preventDefault();
  });

  // Parametros por URL en el navegador de la PC: ?auto=1&log=http://127.0.0.1:5183&dur=20&ventana=5&escena=1&clip=assets/clip-pc.webm
  (function () {
    var q = (location.search || '').replace(/^\?/, '').split('&'), i, kv;
    for (i = 0; i < q.length; i++) {
      kv = q[i].split('=');
      if (kv[0] === 'auto') S.auto = kv[1] === '1';
      if (kv[0] === 'log') S.logUrl = decodeURIComponent(kv[1] || '');
      if (kv[0] === 'dur') { S.duracion = Number(kv[1]) || S.duracion; S.duracionFija = true; }
      if (kv[0] === 'ventana') S.ventana = Number(kv[1]) || S.ventana;
      if (kv[0] === 'clip') S.clip = decodeURIComponent(kv[1] || '') || S.clip;   // solo PC: assets/clip-pc.webm (Chromium 69 de la PC no trae H.264)
      if (kv[0] === 'escena') idx = Math.max(0, Math.min(Escenas.length - 1, Number(kv[1]) || 0));
    }
  })();

  Fondo.arrancar();
  inicioApp();
  irA(idx, true);
})();
