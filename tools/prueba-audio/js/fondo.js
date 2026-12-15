// Video de fondo: el <video id="video"> de DeAmbient (muted loop playsinline preload="auto") con un recorte real del catalogo.
// Corre siempre, en todas las escenas, y NO se toca nunca (ni reintentos ni pausas propias): solo se mide.
// Mide cuadros decodificados (fps), cuadros caidos, avance del reloj del video y los eventos pause/waiting/stalled/error.
var Fondo = (function () {
  var EVENTOS = ['loadedmetadata', 'canplay', 'playing', 'pause', 'waiting', 'stalled', 'suspend', 'abort', 'emptied', 'ended', 'error', 'seeking'];
  var SILENCIOSOS = { suspend: 1, seeking: 1, canplay: 1, loadedmetadata: 1 };   // se cuentan pero no se informan uno a uno
  var v = null, c = { pausas: 0, waiting: 0, stalled: 0, errores: 0, emptied: 0, suspend: 0, playing: 0, seeking: 0, bucle: 0 };
  var avance = 0, previoT = null, historia = [], marcaSuena = false;

  function calidad() {
    var q = v.getVideoPlaybackQuality ? v.getVideoPlaybackQuality() : null;
    if (q) return { total: q.totalVideoFrames, caidos: q.droppedVideoFrames };
    return { total: v.webkitDecodedFrameCount || 0, caidos: v.webkitDroppedFrameCount || 0 };
  }

  function describir(evento) {
    var q = calidad(), e = v.error;
    return {
      ev: 'video', evento: evento, t: Informe.r2(v.currentTime), pausado: v.paused, ready: v.readyState, net: v.networkState,
      cuadros: q.total, caidos: q.caidos, error_code: e ? e.code : null, error_msg: e ? (e.message || '') : null,
      audio: api.contexto ? api.contexto() : null
    };
  }

  // El 'waiting' justo en el salto del bucle (t≈0 o t≈final) es normal en un recorte corto: dura unos ms y se cuenta aparte (bucle), no como corte.
  function enSalto() { var d = v.duration; return v.currentTime < 0.5 || (isFinite(d) && v.currentTime > d - 0.5); }

  function alEvento(n) {
    if ((n === 'waiting' || n === 'stalled') && enSalto()) { c.bucle++; Informe.enviar(describir(n + '_bucle')); return; }
    if (n === 'pause') c.pausas++; else if (n === 'waiting') c.waiting++; else if (n === 'stalled') c.stalled++;
    else if (n === 'error') c.errores++; else if (n === 'emptied') c.emptied++; else if (n === 'suspend') c.suspend++;
    else if (n === 'playing') c.playing++; else if (n === 'seeking') c.seeking++;
    if (n === 'playing') v.classList.add('listo');
    if (!SILENCIOSOS[n]) Informe.enviar(describir(n));
  }

  function arrancar() {
    v = document.getElementById('video');
    v.loop = true; v.muted = true;
    EVENTOS.forEach(function (n) { v.addEventListener(n, function () { alEvento(n); }); });
    v.setAttribute('src', S.clip);                    // igual que reproducirVideo() de DeAmbient
    var p = v.play();
    if (p && p.catch) p.catch(function () { Informe.enviar({ ev: 'video', evento: 'play_rechazado' }); });
    // Igual que DeAmbient: si el navegador lo deja pausado antes de empezar, 'canplay' lo arranca. Una vez corriendo no se interviene.
    v.addEventListener('canplay', function () { if (v.paused && !c.playing) { var q = v.play(); if (q && q.catch) q.catch(function () { /* se informa en 'pause' */ }); } });
  }

  // Cada 250 ms desde main.js: acumula el avance del reloj del video (con el salto del bucle) y guarda una historia corta para los fps "ahora".
  function sondear(ahora) {
    if (!v) return;
    var t = v.currentTime;
    if (previoT !== null) {
      var d = t - previoT;
      if (d < -0.5 && isFinite(v.duration)) d += v.duration;      // dio la vuelta (loop)
      if (d > 0 && d < 5) avance += d;
    }
    previoT = t;
    historia.push({ w: ahora, c: calidad().total });
    if (historia.length > 13) historia.shift();
  }

  function muestra() {
    var q = v ? calidad() : { total: 0, caidos: 0 };
    return {
      t: v ? v.currentTime : 0, avance: avance, cuadros: q.total, caidos: q.caidos, pausado: v ? v.paused : null,
      ready: v ? v.readyState : null, net: v ? v.networkState : null,
      pausas: c.pausas, waiting: c.waiting, stalled: c.stalled, errores: c.errores, emptied: c.emptied, bucle: c.bucle
    };
  }

  function fpsAhora() {
    if (historia.length < 2) return 0;
    var a = historia[0], b = historia[historia.length - 1], dt = (b.w - a.w) / 1000;
    return dt > 0 ? Informe.r1((b.c - a.c) / dt) : 0;
  }

  // api.contexto: lo pone main.js; devuelve el estado del audio para que cada evento del video lo lleve (como el registro de DeAmbient).
  var api = { arrancar: arrancar, sondear: sondear, muestra: muestra, fpsAhora: fpsAhora, contexto: null, elemento: function () { return v; } };
  return api;
})();
