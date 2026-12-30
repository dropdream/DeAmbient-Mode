// Música de fondo: radios por internet y MP3 desde una memoria USB.
//
// Dos motores:
//  - Web Audio (audio-web.js): el video de fondo sigue corriendo (en algunas TV, p. ej. The Frame 43" 2020,
//    un <audio> deja congelado el <video>). Se usa para las radios y los MP3/AAC de la USB.
//  - <audio> normal: respaldo para lo que Web Audio no puede reproducir (emisora sin CORS, AAC+, otros formatos).
//    Mientras suena, el video de fondo se cambia por un fotograma fijo (fondo-quieto.js).
// Una emisora que Web Audio no puede reproducir se recuerda ("usa el reproductor normal") durante 30 días.
(function () {
  'use strict';

  var App = window.App;
  var S = window.AMBIENTE || {};
  var $ = function (id) { return document.getElementById(id); };

  function leer() {
    try { return JSON.parse(localStorage.getItem('ambiente.musica')); } catch (e) { return null; }
  }
  function guardar(v) {
    try { localStorage.setItem('ambiente.musica', JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ }
  }

  var volumen = typeof S.volumenMusica === 'number' ? S.volumenMusica : 0.8;
  var audio = new Audio();
  audio.preload = 'none';
  audio.volume = volumen;
  if (window.AudioWeb) window.AudioWeb.volumen(volumen);

  // fuente: { tipo: 'radio', nombre, detalle, url }
  //       | { tipo: 'usb', nombre, uri, archivos: [{ uri, titulo }], indice }
  var fuente = null;
  var pausada = false;
  var reintentos = 0, temporizadorReintento = null;
  var motor = null;          // 'web' | 'audio' | null: quién reproduce la fuente actual
  var cargas = 0;            // cada carga nueva invalida las pendientes (respaldo esperando el fotograma, avisos de Web Audio)
  var fallosWeb = 0;         // fallos seguidos de Web Audio sin llegar a sonar
  var soloNormal = false;    // esta radio, por esta vez, por el <audio> normal
  var archivosNormales = {}; // pistas de la USB que Web Audio no pudo leer (solo en esta sesión)

  // Emisoras que Web Audio no puede reproducir: { url: ms }. Caducan a los 30 días por si la emisora cambia.
  var CADUCA = 30 * 24 * 3600 * 1000;
  function leerNormales() {
    try { return JSON.parse(localStorage.getItem('ambiente.radioNormal')) || {}; } catch (e) { return {}; }
  }
  function esNormal(url) {
    var t = leerNormales()[url];
    return !!t && Date.now() - t < CADUCA;
  }
  function marcarNormal(url) {
    var m = leerNormales(), k;
    for (k in m) if (Date.now() - m[k] >= CADUCA) delete m[k];
    m[url] = Date.now();
    try { localStorage.setItem('ambiente.radioNormal', JSON.stringify(m)); } catch (e) { /* sin almacenamiento */ }
  }

  // Registro de diagnóstico (solo con settings.diagnostico, ver audio-web.js).
  function diag(que, extra) { if (window.AudioWeb) window.AudioWeb.registrar('musica ' + que, extra); }

  function radios() { return S.radios || []; }

  function tituloActual() {
    if (!fuente) return '';
    if (fuente.tipo === 'usb') {
      var a = fuente.archivos[fuente.indice];
      return a ? a.titulo : fuente.nombre;
    }
    return fuente.nombre;
  }

  function pintar() {
    var sonando = !!fuente && !pausada;
    document.body.classList.toggle('con-musica', !!fuente);
    document.body.classList.toggle('musica-pausada', !!fuente && pausada);
    $('musica-nombre').textContent = fuente ? tituloActual() + (pausada ? ' · ' + App.t().pausada : '') : '';
    if (App.encuadrar) App.encuadrar(); // la línea de música cambia el alto del reloj
    if (window.Capa) window.Capa.pintar();
    return sonando;
  }

  function pistaActual() { return fuente.archivos[fuente.indice]; }

  function usarWeb() {
    if (!window.AudioWeb || !window.AudioWeb.soportado()) return false;
    if (fuente.tipo === 'radio') return !soloNormal && !esNormal(fuente.url);
    var uri = pistaActual().uri;
    return /\.(mp3|aac)([?#]|$)/i.test(uri) && !archivosNormales[uri];
  }

  function pararAudio() {
    audio.pause();
    if (audio.getAttribute('src')) { audio.removeAttribute('src'); audio.load(); }
  }

  // empalmar: reconexión de una radio por Web Audio (lo que ya estaba programado sigue sonando).
  function cargar(empalmar) {
    clearTimeout(temporizadorReintento);
    clearTimeout(vigilante);
    var id = ++cargas;
    if (!fuente) return;
    if (usarWeb()) iniciarWeb(id, empalmar);
    else iniciarNormal(id);
    pintar();
  }

  function iniciarWeb(id, empalmar) {
    pararAudio();
    motor = 'web';
    if (window.FondoQuieto) window.FondoQuieto.respaldo(false); // si el video estaba en fotograma fijo, vuelve
    var desc = fuente.tipo === 'radio' ? { nombre: fuente.nombre, tipo: 'radio', url: fuente.url } :
      { nombre: tituloActual(), tipo: 'archivo', uri: pistaActual().uri };
    diag('web', { nombre: desc.nombre, tipo: desc.tipo });
    window.AudioWeb.reproducir(desc, function (ev, datos) {
      if (id === cargas) eventoWeb(ev, datos);
    }, !!empalmar);
  }

  function iniciarNormal(id) {
    if (window.AudioWeb) window.AudioWeb.parar();
    motor = 'audio';
    var src = fuente.tipo === 'usb' ? pistaActual().uri : fuente.url;
    diag('normal', { nombre: tituloActual() });
    var arrancar = function () {
      if (id !== cargas || !fuente) return;
      audio.src = src;
      var p = audio.play();
      if (p && p.catch) p.catch(function () { /* el error lo maneja el evento 'error' */ });
    };
    // El video pasa a fotograma fijo ANTES de arrancar el <audio> (si no, la TV lo congela).
    if (window.FondoQuieto) window.FondoQuieto.respaldo(true, arrancar);
    else arrancar();
  }

  // Web Audio no pudo con esto: lo reproduce el <audio> normal (con el video en fotograma fijo).
  function pasarANormal(motivo) {
    diag('pasa al reproductor normal', { motivo: motivo, nombre: tituloActual() });
    if (fuente.tipo === 'radio') soloNormal = true;
    reintentos = 0;
    cargar();
  }

  function eventoWeb(ev, d) {
    if (!fuente) return;
    if (ev === 'suena') {
      reintentos = 0; fallosWeb = 0;
      pintar();
    } else if (ev === 'fin') {
      if (fuente.tipo === 'usb') siguiente(true);
      else fallaRadio();                        // el servidor cerró la transmisión
    } else if (ev === 'error') {
      fallaWeb(d || {});
    }
  }

  function fallaWeb(d) {
    if (pausada) return;
    fallosWeb++;
    if (d.tipo === 'cors' || d.tipo === 'formato') {
      // Falla segura de Web Audio con esta emisora/archivo: se recuerda para no reintentar cada vez.
      if (fuente.tipo === 'radio') marcarNormal(fuente.url); else archivosNormales[pistaActual().uri] = true;
      pasarANormal(d.tipo + ': ' + d.msg);
    } else if (fuente.tipo === 'usb') {
      archivosNormales[pistaActual().uri] = true; // ilegible por Web Audio (o USB retirado): que lo intente el <audio>
      pasarANormal(d.tipo + ': ' + d.msg);
    } else if (fallosWeb >= 3 && d.tipo !== 'red' && navigator.onLine !== false) {
      // Error repetido sin ser falta de red (con la TV recién encendida y sin Wi-Fi no se cambia de motor).
      // Solo por esta vez: puede ser la emisora y no Web Audio.
      pasarANormal('error repetido (' + d.tipo + '): ' + d.msg);
    } else {
      fallaRadio(true);
    }
  }

  var vigilante = null; // detecta una radio que se quedó cargando sin sonar (<audio> normal)
  function vigilar() {
    clearTimeout(vigilante);
    if (!fuente || pausada || fuente.tipo !== 'radio') return;
    vigilante = setTimeout(function () { fallaRadio(); }, 20000);
  }

  // Radio: una caída de red o del servidor no la apaga; reintenta cada vez más espaciado
  // (3 s, 6 s, 12 s… hasta 5 min) mientras siga elegida.
  // empalmar: por Web Audio, mientras se reconecta sigue sonando lo que quedaba en el colchón.
  function fallaRadio(empalmar) {
    clearTimeout(vigilante);
    clearTimeout(temporizadorReintento);
    if (!fuente || pausada || fuente.tipo !== 'radio') return;
    reintentos++;
    if (reintentos === 3) App.aviso(App.t().errorRadio(fuente.nombre), 4000);
    var espera = Math.min(300000, 3000 * Math.pow(2, reintentos - 1));
    // Una radio por Web Audio que se corta en pleno uso: el primer reintento es casi inmediato para que
    // la reconexión llegue mientras aún suena el colchón (si falla, vuelve la espera creciente).
    if (empalmar === true && reintentos === 1) espera = 500;
    temporizadorReintento = setTimeout(function () { cargar(empalmar === true); }, espera);
  }

  audio.addEventListener('playing', function () {
    clearTimeout(vigilante);
    reintentos = 0;
    pintar();
  });
  audio.addEventListener('waiting', vigilar);
  audio.addEventListener('stalled', vigilar);
  audio.addEventListener('ended', function () {
    if (!fuente || motor !== 'audio') return;
    if (fuente.tipo === 'usb') siguiente(true);
    else fallaRadio(); // el servidor cerró la transmisión
  });
  audio.addEventListener('error', function () {
    if (!fuente || pausada || motor !== 'audio') return;
    if (fuente.tipo === 'usb') {
      // Archivo ilegible (o USB retirado): salta, pero sin dar vueltas infinitas.
      if (++reintentos < fuente.archivos.length) siguiente(true);
      else { App.aviso(App.t().errorRadio(fuente.nombre), 4000); detener(true); }
      return;
    }
    fallaRadio();
  });
  // Volvió la red: reconecta de inmediato en vez de esperar el próximo reintento.
  window.addEventListener('online', function () {
    if (fuente && !pausada && fuente.tipo === 'radio' && reintentos > 0) cargar(motor === 'web');
  });

  function reproducir(f, sinAviso) {
    fuente = f;
    pausada = false;
    reintentos = 0;
    fallosWeb = 0;
    soloNormal = false;
    guardar(f);
    cargar();
    if (!sinAviso) App.aviso('♪ ' + tituloActual(), 3000);
  }

  // conservar: deja guardada la elección para reintentar al volver a abrir la app (p. ej. sin red).
  function detener(conservar) {
    clearTimeout(temporizadorReintento);
    clearTimeout(vigilante);
    cargas++;
    fuente = null;
    pausada = false;
    motor = null;
    if (window.AudioWeb) window.AudioWeb.parar();
    pararAudio();
    if (window.FondoQuieto) window.FondoQuieto.respaldo(false); // vuelve el video si estaba en fotograma fijo
    if (conservar !== true) guardar(null);
    pintar();
  }

  function pausar() {
    if (!fuente || pausada) return;
    pausada = true;
    var seguiraWeb = motor === 'web' && fuente.tipo === 'usb';  // la misma sesión de Web Audio sigue al reanudar
    if (!seguiraWeb) cargas++;
    clearTimeout(temporizadorReintento);
    clearTimeout(vigilante);
    if (motor === 'web') {
      // Una radio en vivo se corta (al reanudar se reconecta); un archivo congela el reloj de audio y sigue donde iba.
      if (fuente.tipo === 'radio') window.AudioWeb.parar(); else window.AudioWeb.pausar();
    } else {
      audio.pause();
    }
    if (window.FondoQuieto) window.FondoQuieto.respaldo(false); // sin <audio> sonando, vuelve el video
    pintar();
    App.aviso('❚❚ ' + App.t().pausada);
  }

  function reanudar() {
    if (!fuente) {
      // Sin música elegida: empieza con la primera radio de la lista.
      if (radios().length) reproducir(radioComoFuente(radios()[0]));
      return;
    }
    if (!pausada) return;
    pausada = false;
    if (fuente.tipo === 'radio') {
      cargar(); // una radio en vivo se reconecta para no quedar atrasada
    } else if (motor === 'web') {
      window.AudioWeb.reanudar();
    } else {
      var id = ++cargas;
      var seguir = function () {
        if (id !== cargas || !fuente) return;
        var p = audio.play();
        if (p && p.catch) p.catch(function () {});
      };
      if (window.FondoQuieto) window.FondoQuieto.respaldo(true, seguir); else seguir();
    }
    pintar();
    App.aviso('♪ ' + tituloActual(), 3000);
  }

  function alternar() { if (fuente && !pausada) pausar(); else reanudar(); }

  function radioComoFuente(r) {
    return { tipo: 'radio', nombre: r.nombre, detalle: r.detalle || '', url: r.url };
  }

  // CH+/CH- y ⏭/⏮: siguiente o anterior radio de la lista, o canción de la carpeta.
  function siguiente(automatico, paso) {
    paso = paso || 1;
    if (fuente && fuente.tipo === 'usb') {
      var n = fuente.archivos.length;
      fuente.indice = (fuente.indice + paso + n) % n;
      pausada = false;
      guardar(fuente);
      cargar();
      if (!automatico) App.aviso('♪ ' + tituloActual(), 3000);
      return;
    }
    var lista = radios();
    if (!lista.length) return;
    var i = -1;
    if (fuente) for (var k = 0; k < lista.length; k++) if (lista[k].url === fuente.url) i = k;
    if (i < 0) i = paso > 0 ? -1 : 0;
    reproducir(radioComoFuente(lista[(i + paso + lista.length) % lista.length]));
  }

  // ---------- Teclas multimedia del control ----------
  var TECLAS = {
    MediaPlayPause: 10252, MediaPlay: 415, MediaPause: 19, MediaStop: 413,
    ChannelUp: 427, ChannelDown: 428, MediaTrackNext: 10233, MediaTrackPrevious: 10232,
    MediaFastForward: 417, MediaRewind: 412
  };
  try {
    Object.keys(TECLAS).forEach(function (k) {
      try { tizen.tvinputdevice.registerKey(k); } catch (e) { /* tecla no disponible en este modelo */ }
    });
  } catch (e) { /* fuera de la TV */ }

  // Devuelve true si la tecla era de música.
  function tecla(codigo) {
    switch (codigo) {
      case TECLAS.MediaPlayPause: alternar(); break;
      case TECLAS.MediaPlay: reanudar(); break;
      case TECLAS.MediaPause: pausar(); break;
      case TECLAS.MediaStop: detener(); break;
      case TECLAS.ChannelUp: case TECLAS.MediaTrackNext: case TECLAS.MediaFastForward: siguiente(false, 1); break;
      case TECLAS.ChannelDown: case TECLAS.MediaTrackPrevious: case TECLAS.MediaRewind: siguiente(false, -1); break;
      default: return false;
    }
    return true;
  }

  // ---------- Búsqueda de radios (radio-browser.info, directorio libre) ----------
  function buscarRadios(texto, listo) {
    var url = 'https://all.api.radio-browser.info/json/stations/search?limit=25&hidebroken=true' +
      '&order=clickcount&reverse=true&name=' + encodeURIComponent(texto);
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    xhr.timeout = 15000;
    xhr.onload = function () {
      try {
        var vistas = {};
        var r = JSON.parse(xhr.responseText).filter(function (s) {
          var codec = String(s.codec || '').toUpperCase();
          var url = s.url_resolved || s.url;
          if (!url || !/^(MP3|AAC|AAC\+)$/.test(codec) || /\.m3u8(\?|$)/i.test(url) || vistas[url]) return false;
          vistas[url] = true;
          return true;
        }).slice(0, 12).map(function (s) {
          return {
            nombre: String(s.name || '').trim(),
            detalle: [s.countrycode, s.codec + (s.bitrate ? ' ' + s.bitrate + 'k' : '')].filter(Boolean).join(' · '),
            url: s.url_resolved || s.url
          };
        });
        listo(null, r);
      } catch (e) { listo(e); }
    };
    xhr.onerror = xhr.ontimeout = function () { listo(new Error('red')); };
    xhr.send();
  }

  // ---------- Radios favoritas (guardadas en la TV, sin cuenta) ----------
  // ambiente.favoritas = [{ nombre, url, detalle }] en el orden elegido; `detalle` trae el país y el
  // códec cuando vienen del buscador (p. ej. "CL · MP3 128k"). Se validan al leer.
  var MAX_FAVORITAS = 200;
  function validarFavoritas(v) {
    var vistas = {}, out = [];
    if (!Array.isArray(v)) return out;
    v.forEach(function (f) {
      if (!f || typeof f.nombre !== 'string' || typeof f.url !== 'string' || out.length >= MAX_FAVORITAS) return;
      var nombre = f.nombre.trim().slice(0, 120), url = f.url.trim();
      if (!nombre || url.length > 2000 || !/^https?:\/\//i.test(url) || vistas[url]) return;
      vistas[url] = true;
      out.push({ nombre: nombre, url: url, detalle: typeof f.detalle === 'string' ? f.detalle.slice(0, 120) : '' });
    });
    return out;
  }
  var favoritas = [];
  try { favoritas = validarFavoritas(JSON.parse(localStorage.getItem('ambiente.favoritas'))); } catch (e) { /* sin datos */ }
  function guardarFavoritas() {
    try { localStorage.setItem('ambiente.favoritas', JSON.stringify(favoritas)); } catch (e) { /* sin almacenamiento */ }
  }
  function posicionFavorita(url) {
    for (var i = 0; i < favoritas.length; i++) if (favoritas[i].url === url) return i;
    return -1;
  }
  // Añade la radio si no estaba y la quita si estaba. Devuelve si queda como favorita.
  function alternarFavorita(r) {
    var i = posicionFavorita(r.url), nueva = validarFavoritas([r])[0];
    if (i >= 0) favoritas.splice(i, 1);
    else if (nueva && favoritas.length < MAX_FAVORITAS) favoritas.push(nueva);
    guardarFavoritas();
    return posicionFavorita(r.url) >= 0;
  }
  // paso: -1 sube, 1 baja.
  function moverFavorita(url, paso) {
    var i = posicionFavorita(url), j = i + paso;
    if (i < 0 || j < 0 || j >= favoritas.length) return;
    var f = favoritas[i];
    favoritas[i] = favoritas[j];
    favoritas[j] = f;
    guardarFavoritas();
  }

  window.Musica = {
    favoritas: function () { return favoritas; },
    esFavorita: function (url) { return posicionFavorita(url) >= 0; },
    posicionFavorita: posicionFavorita,
    alternarFavorita: alternarFavorita,
    moverFavorita: moverFavorita,
    actual: function () { return fuente; },
    titulo: tituloActual,
    pausada: function () { return pausada; },
    reproducirRadio: function (r) { reproducir(radioComoFuente(r)); },
    reproducirCarpeta: function (c) {
      reproducir({ tipo: 'usb', nombre: c.nombre, uri: c.uri, archivos: c.archivos, indice: 0 });
    },
    detener: detener,
    volumen: function (v) {
      volumen = Math.max(0, Math.min(1, v));
      audio.volume = volumen;
      if (window.AudioWeb) window.AudioWeb.volumen(volumen);
      return volumen;
    },
    alternar: alternar,
    siguiente: function () { siguiente(false, 1); },
    anterior: function () { siguiente(false, -1); },
    tecla: tecla,
    buscarRadios: buscarRadios,
    radios: radios,
    pintar: pintar,
    // Diagnóstico: estado del reproductor (mismos campos con cualquiera de los dos motores; "motor" dice cuál suena).
    estado: function () {
      if (motor === 'web' && window.AudioWeb) {
        var w = window.AudioWeb.estado();
        return { motor: 'web', pausado: pausada, listo: w.suena ? 4 : 0, tiempo: w.ctx_t || 0,
          error: w.error || null, src: (w.info && (w.info.url_final || w.info.url || w.info.uri)) || '' };
      }
      return { motor: motor, pausado: audio.paused, listo: audio.readyState, tiempo: audio.currentTime,
        error: audio.error && audio.error.code, src: audio.currentSrc };
    }
  };

  // Retoma la última música elegida al abrir la app.
  var guardada = leer();
  if (guardada && (guardada.url || (guardada.archivos && guardada.archivos.length))) {
    if (guardada.tipo === 'usb' && !(guardada.indice < guardada.archivos.length)) guardada.indice = 0;
    reproducir(guardada, true);
  } else {
    pintar();
  }
})();
