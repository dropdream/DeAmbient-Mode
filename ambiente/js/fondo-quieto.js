// Fotograma fijo del video de fondo mientras la música suena por el reproductor normal (<audio>).
//
// Algunas TV (p. ej. The Frame 43" 2020) dan el decodificador a un solo elemento multimedia: si suena un
// <audio>, el <video> de fondo se congela. Por Web Audio no pasa (ver audio-web.js), pero una emisora que
// Web Audio no puede reproducir (CORS, AAC+ …) cae al <audio>. Entonces, en vez de dejar el video congelado:
//   1. se captura el fotograma actual del video en un canvas (#video-quieto),
//   2. se suelta el video (se libera el decodificador) y el canvas se queda con un zoom muy lento,
//   3. recién entonces arranca el <audio>,
//   4. al pausar o parar la música vuelve el video.
// Último recurso, si no hay fotograma que capturar (video sin arrancar, captura en negro): la aurora (sin guardarla).
//
// API: window.FondoQuieto
//   respaldo(activo, listo)  musica.js: activo = va a sonar (o suena) el <audio>; listo() se llama cuando ya se puede
//                            arrancar el <audio> (el fondo ya está resuelto). Con activo=false vuelve el video.
//   escena(esVideo, ganchos) main.js, en cada aplicarEscena(). ganchos = { reanudar(), aurora() }
(function () {
  'use strict';

  var video = document.getElementById('video');
  var caja = document.getElementById('quieto');
  var lienzo = document.getElementById('video-quieto');
  if (!video || !caja || !lienzo) return;

  var ANCHO = 1920, ALTO = 1080, ESPERA_MAX = 10000;
  var respaldo = false;       // el <audio> suena o está por sonar
  var esVideo = false;        // el ambiente actual es un video
  var ganchos = null;
  var congelado = false;      // el fondo es el fotograma (el video está suelto)
  var pendiente = false;      // hay que devolver el video cuando pare el <audio>
  var espera = null, ocultar = null, token = 0;
  var esperandoListo = [];    // avisos de musica.js que esperan a que el fondo quede resuelto

  // Textos propios (no se toca i18n.js): solo para el aviso del último recurso.
  (function () {
    var tx = window.TEXTOS;
    if (!tx) return;
    if (tx.es && !tx.es.sinDecodificador) tx.es.sinDecodificador = 'Esta TV no puede reproducir el video y esta emisora a la vez: se muestra la aurora mientras suene';
    if (tx.en && !tx.en.sinDecodificador) tx.en.sinDecodificador = 'This TV cannot play the video and this station at the same time: showing the aurora while it plays';
  })();

  function registrar(que, extra) {
    if (!window.AudioWeb) return;
    var o = { paused: video.paused, rs: video.readyState, t: Math.round(video.currentTime * 10) / 10 };
    if (extra) for (var k in extra) o[k] = extra[k];
    window.AudioWeb.registrar('fondo ' + que, o);
  }

  function hayFotograma() {
    return !!video.getAttribute('src') && video.readyState >= 2 && video.videoWidth > 0 && video.classList.contains('listo');
  }

  // Como #video (object-fit: cover): se recorta el video para llenar la pantalla.
  function dibujar() {
    var w = video.videoWidth, h = video.videoHeight;
    var escala = Math.max(ANCHO / w, ALTO / h), sw = ANCHO / escala, sh = ALTO / escala;
    var g = lienzo.getContext('2d');
    g.drawImage(video, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, ANCHO, ALTO);
    // ¿Salió en negro? (en algunas TV el video va por una capa de hardware y no se deja copiar). Si el lienzo está
    // "manchado" por ser de otro origen no se puede leer y se da por bueno.
    try {
      var c = document.createElement('canvas');
      c.width = 16; c.height = 9;
      var g2 = c.getContext('2d');
      g2.drawImage(lienzo, 0, 0, 16, 9);
      var d = g2.getImageData(0, 0, 16, 9).data, mayor = 0, i;
      for (i = 0; i < d.length; i += 4) mayor = Math.max(mayor, d[i], d[i + 1], d[i + 2]);
      registrar('captura', { mayor_brillo: mayor });
      return mayor > 2;
    } catch (e) {
      registrar('captura', { leible: false });
      return true;
    }
  }

  function mostrar() {
    clearTimeout(ocultar);
    caja.classList.add('activo');
  }
  function ocultarLienzo(inmediato) {
    clearTimeout(ocultar);
    if (inmediato) {
      caja.style.transition = 'none';
      caja.classList.remove('activo');
      void caja.offsetWidth;
      caja.style.transition = '';
    } else caja.classList.remove('activo');
  }

  // Suelta el decodificador (igual que main.js al cambiar a un ambiente sin video).
  function soltar() {
    video.pause();
    video.removeAttribute('src');
    video.load();
    video.classList.remove('listo');
  }

  function aurora(motivo) {
    registrar('aurora', { motivo: motivo });
    if (ganchos && ganchos.aurora) { ganchos.aurora(); pendiente = true; }
  }

  function congelar() {
    var bien = false;
    try { bien = dibujar(); } catch (e) { registrar('captura fallida', { error: String(e) }); }
    if (!bien) { aurora('captura'); return; }
    mostrar();
    soltar();
    congelado = true; pendiente = true;
    registrar('fotograma fijo');
  }

  function cancelarEspera() { clearTimeout(espera); espera = null; token++; }
  function vaciar() {
    var l = esperandoListo;
    esperandoListo = [];
    l.forEach(function (f) { try { f(); } catch (e) { /* el aviso es de otro módulo */ } });
  }

  // Espera a que el video tenga un fotograma y lo congela; luego avisa a quien espera (para arrancar el <audio>).
  function resolver(listo) {
    if (listo) esperandoListo.push(listo);
    var mio = ++token, t0 = Date.now();
    clearTimeout(espera);
    (function revisar() {
      if (mio !== token) return;                                // otra espera, o se canceló
      if (!respaldo || !esVideo || congelado) { vaciar(); return; }
      if (hayFotograma()) { congelar(); vaciar(); return; }
      if (Date.now() - t0 > ESPERA_MAX) { aurora('sin fotograma'); vaciar(); return; }
      espera = setTimeout(revisar, 250);
    })();
  }

  // Vuelve el video; el fotograma se queda hasta que el video ya se ve.
  function liberar() {
    cancelarEspera();
    vaciar();
    if (!pendiente) return;
    pendiente = false;
    var estabaCongelado = congelado;
    congelado = false;
    registrar('vuelve el video');
    if (ganchos && ganchos.reanudar) ganchos.reanudar();
    if (!estabaCongelado) return;
    var fin = function () { video.removeEventListener('playing', alVideo); clearTimeout(ocultar); ocultar = setTimeout(function () { ocultarLienzo(false); }, 1400); };
    var alVideo = function () { fin(); };
    video.addEventListener('playing', alVideo);
    ocultar = setTimeout(fin, 6000);                            // por si el video no llega a arrancar
  }

  window.FondoQuieto = {
    respaldo: function (activo, listo) {
      respaldo = !!activo;
      if (!activo) { liberar(); if (listo) listo(); return; }
      if (!esVideo || congelado) { if (listo) listo(); return; }
      resolver(listo);
    },
    escena: function (v, g) {
      // Cambio de ambiente: el fotograma sobra (el ambiente nuevo se encarga de lo suyo).
      esVideo = !!v; ganchos = g;
      cancelarEspera();
      pendiente = false; congelado = false;
      ocultarLienzo(true);
      if (esVideo && respaldo) resolver(null);                  // otro video con el <audio> sonando: vuelve a quedar en fotograma
      else vaciar();
    }
  };
})();
