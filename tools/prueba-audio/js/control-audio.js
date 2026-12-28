// Control: la misma radio por un <audio> normal, como la reproduce DeAmbient hoy (musica.js). Aqui se espera ver el conflicto conocido
// (el <audio> y el <video> de fondo se quitan el turno). Solo se mide; no se corrige nada. ES5.
var ControlAudio = (function () {
  var EVENTOS = ['loadstart', 'loadedmetadata', 'canplay', 'playing', 'pause', 'waiting', 'stalled', 'ended', 'error', 'emptied'];
  var a = null, c = { pausas: 0, waiting: 0, stalled: 0, errores: 0, playing: 0 }, tPeticion = 0, tSuena = 0, avance = 0, previoT = null, escena = '';

  function ahora() { return window.performance ? performance.now() : Date.now(); }
  function sonando() { return !!a && !a.paused && a.readyState >= 3; }

  function informar(n) {
    // waiting/stalled ANTES del primer 'playing' es el buffering normal del arranque: no cuenta como corte
    if (n === 'pause') c.pausas++; else if (n === 'waiting' && c.playing) c.waiting++; else if (n === 'stalled' && c.playing) c.stalled++;
    else if (n === 'error') c.errores++; else if (n === 'playing') { c.playing++; if (!tSuena) tSuena = ahora(); }
    var o = { ev: 'radio_tag', escena: escena, evento: n, ms: Math.round(ahora() - tPeticion), t: Informe.r1(a ? a.currentTime : 0),
      pausado: a ? a.paused : null, listo: a ? a.readyState : null, error: a && a.error ? a.error.code : null, video: Fondo.muestra() };
    Informe.enviar(o);
  }

  function iniciar(idEscena, url) {
    parar();
    escena = idEscena; tPeticion = ahora(); tSuena = 0; avance = 0; previoT = null;
    c = { pausas: 0, waiting: 0, stalled: 0, errores: 0, playing: 0 };
    a = new Audio();
    a.preload = 'none';
    EVENTOS.forEach(function (n) { a.addEventListener(n, function () { informar(n); }); });
    a.src = url;
    var p = a.play();
    if (p && p.catch) p.catch(function (e) { Informe.enviar({ ev: 'radio_tag', escena: escena, evento: 'play_rechazado', error: String(e) }); });
  }

  function parar() {
    if (!a) return;
    try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) { /* ya parado */ }
    a = null;
  }

  function alternarPausa() {
    if (!a) return;
    if (a.paused) { var p = a.play(); if (p && p.catch) p.catch(function () { /* se informa en 'pause' */ }); } else a.pause();
  }

  function sondear() {
    if (!a) return;
    var t = a.currentTime;
    if (previoT !== null && t > previoT && t - previoT < 5) avance += t - previoT;
    previoT = t;
  }

  function estado() {
    if (!a) return { activo: false };
    return {
      activo: true, sonando: sonando(), pausado: a.paused, listo: a.readyState, t: a.currentTime, avance_s: avance,
      arranque_ms: tSuena ? Math.round(tSuena - tPeticion) : null, pausas: c.pausas, waiting: c.waiting, stalled: c.stalled, errores: c.errores
    };
  }

  return { iniciar: iniciar, parar: parar, alternarPausa: alternarPausa, sondear: sondear, estado: estado };
})();
