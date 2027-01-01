// Miniaturas de los álbumes (1.12.1): la primera foto de cada ambiente propio, reducida a 176×100 (JPEG, unos 6 KB).
// Se hacen una vez —al crear el álbum o al cambiar su primera foto— y se guardan aparte (ambiente.miniaturas): abrir el
// menú solo lee la ya hecha. Las de álbumes que ya existían se hacen después de arrancar, de una en una, con el menú
// cerrado y sin video ni descarga en marcha. Si no caben, se descartan ellas, nunca un álbum.
(function () {
  'use strict';

  var CLAVE = 'ambiente.miniaturas';
  var ANCHO = 176, ALTO = 100, CALIDAD = 0.8;
  var ARRANQUE_MS = 45000;   // las de álbumes que ya existían no compiten con el arranque
  var ENTRE_MS = 4000;       // entre una y otra, en segundo plano
  var OCUPADA_MS = 15000;    // con el menú abierto, un video o una descarga: se vuelve a mirar más tarde
  var TOPE_MS = 30000;       // una foto que no abre ni falla no deja la cola parada

  function leer() {
    try {
      var o = JSON.parse(localStorage.getItem(CLAVE));
      return o && typeof o === 'object' && !(o instanceof Array) ? o : {};
    } catch (e) { return {}; }
  }

  var mapa = leer();         // { idAlbum: { u: uri de la foto, d: 'data:image/jpeg;base64,…' } }
  var fallidas = {};         // uri -> 1: no se pudo abrir (p. ej. era del USB y no está puesto)
  var urgentes = {};         // ids que la persona acaba de crear o cambiar: no esperan a que se cierre el menú
  var conector = null;       // { albumes(), ocupado(), menuAbierto(), hecha(id) } lo pone main.js
  var temporizador = null, trabajando = false, inicio = Date.now(), arranqueMs = ARRANQUE_MS;
  var cuenta = { hechas: 0, fallos: 0, ms: 0, maxMs: 0 };

  // Si no caben, se descartan las miniaturas guardadas (en memoria siguen hasta salir de la app).
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(mapa)); return true; }
    catch (e) { descartar(); return false; }
  }
  // Libera su sitio (lo usa main.js cuando un álbum no cabe). true si había algo que soltar.
  function descartar() {
    try {
      if (localStorage.getItem(CLAVE) === null) return false;
      localStorage.removeItem(CLAVE);
      return true;
    } catch (e) { return false; }
  }

  // La foto que representa al álbum: la primera que no es un video ('' si es solo de videos).
  function primera(a) {
    var l = a && a.items ? a.items : [];
    for (var i = 0; i < l.length; i++) if (l[i].tipo !== 'video') return l[i].uri;
    return '';
  }

  function de(a) {
    var m = a && mapa[a.id];
    return m && m.d && m.u === primera(a) ? m.d : null;
  }

  function dibujar(img) {
    var cv = document.createElement('canvas');
    cv.width = ANCHO;
    cv.height = ALTO;
    var x = cv.getContext('2d');
    if ('imageSmoothingQuality' in x) x.imageSmoothingQuality = 'high';
    var w = img.naturalWidth, h = img.naturalHeight;
    var e = Math.max(ANCHO / w, ALTO / h), sw = ANCHO / e, sh = ALTO / e; // recorte centrado, como «cover»
    x.drawImage(img, (w - sw) / 2, (h - sh) / 2, sw, sh, 0, 0, ANCHO, ALTO);
    var d = cv.toDataURL('image/jpeg', CALIDAD);
    cv.width = 0;
    cv.height = 0;
    return d;
  }

  // cb(dataURL | null). Si el navegador no deja leer el canvas de un archivo (origen file://), se lee como Blob.
  function hacer(uri, cb, comoBlob) {
    var img = new Image(), hecho = false, url = '';
    var tope = setTimeout(function () { fin(null); }, TOPE_MS);
    function fin(d, reintentar) {
      if (hecho) return;
      hecho = true;
      clearTimeout(tope);
      img.onload = img.onerror = null;
      img.src = '';
      if (url) URL.revokeObjectURL(url);
      if (reintentar) hacer(uri, cb, true); else cb(d);
    }
    img.onload = function () {
      var d = null;
      try { d = dibujar(img); } catch (e) { fin(null, !comoBlob); return; }
      fin(d);
    };
    img.onerror = function () { fin(null); };
    if (!comoBlob) { img.src = uri; return; }
    try {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', uri);
      xhr.responseType = 'blob';
      xhr.onload = function () { if (hecho) return; url = URL.createObjectURL(xhr.response); img.src = url; };
      xhr.onerror = function () { fin(null); };
      xhr.send();
    } catch (e) { fin(null); }
  }

  function programar(ms) {
    clearTimeout(temporizador);
    temporizador = setTimeout(siguiente, ms);
  }

  // Quita las de álbumes borrados.
  function limpiar(l) {
    var vivos = {}, cambio = false, id, i;
    for (i = 0; i < l.length; i++) vivos[l[i].id] = true;
    for (id in mapa) if (!vivos[id]) { delete mapa[id]; cambio = true; }
    if (cambio) guardar();
  }

  function siguiente() {
    if (trabajando || !conector) return;
    var l = conector.albumes(), i, a, u;
    var elegido = null, urgente = false;
    limpiar(l);
    for (i = 0; i < l.length; i++) {
      a = l[i];
      u = primera(a);
      if (!u || fallidas[u] || (mapa[a.id] && mapa[a.id].u === u)) { delete urgentes[a.id]; continue; }
      if (urgentes[a.id]) { elegido = a; urgente = true; break; }
      if (!elegido) elegido = a;
    }
    if (!elegido) return;
    if (!urgente) {
      var falta = inicio + arranqueMs - Date.now();
      if (falta > 0) { programar(falta); return; }
    }
    if (conector.ocupado() || (!urgente && conector.menuAbierto())) { programar(OCUPADA_MS); return; }
    var uri = primera(elegido), idElegido = elegido.id, t0 = Date.now();
    trabajando = true;
    hacer(uri, function (d) {
      trabajando = false;
      if (d) {
        var ms = Date.now() - t0;
        cuenta.hechas++;
        cuenta.ms += ms;
        if (ms > cuenta.maxMs) cuenta.maxMs = ms;
        mapa[idElegido] = { u: uri, d: d };
        guardar();
        conector.hecha(idElegido);
      } else {
        cuenta.fallos++;
        fallidas[uri] = true;
      }
      delete urgentes[idElegido];
      programar(urgente ? 200 : ENTRE_MS);
    });
  }

  window.Miniaturas = {
    conectar: function (o) { conector = o; programar(arranqueMs); },
    // Algo cambió en los álbumes. id: el que acaba de crear o cambiar la persona (se hace enseguida).
    revisar: function (id) {
      if (!conector) return;
      limpiar(conector.albumes());
      if (id) urgentes[id] = true;
      programar(id ? 200 : ENTRE_MS);
    },
    // Volvió el USB: lo que no se pudo abrir se prueba de nuevo.
    reintentar: function () { fallidas = {}; if (conector) programar(ENTRE_MS); },
    de: de,
    primera: primera,
    descartar: descartar,
    // Para las pruebas: adelanta la espera del arranque.
    sinEspera: function () { arranqueMs = 0; if (conector) programar(0); },
    diagnostico: function () {
      var bytes = 0, n = 0, id;
      for (id in mapa) { n++; bytes += (mapa[id].d || '').length; }
      return { guardadas: n, caracteres: bytes, hechas: cuenta.hechas, fallos: cuenta.fallos, msTotal: cuenta.ms, msMax: cuenta.maxMs };
    }
  };
})();
