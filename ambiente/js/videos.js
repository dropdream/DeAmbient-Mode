// Videos de los ambientes: la app se instala sin ellos (las TV antiguas rechazan paquetes grandes) y
// los descarga en la TV la primera vez que hay internet, de a uno, empezando por el que se está viendo.
// Mientras tanto el video se reproduce en línea desde Pixabay. La lista viene de data/catalogo.js y,
// con internet, de la última versión publicada en GitHub (escenas nuevas sin reinstalar).
// En la PC (sin Tizen) se usan los archivos de ambiente/videos/ (node tools/download-videos.js).
(function () {
  'use strict';

  var S = window.AMBIENTE || {};
  var CATALOGO_REMOTO = S.catalogoRemoto ||
    'https://raw.githubusercontent.com/dropdream/DeAmbient-Mode/main/ambiente/data/catalogo.js';
  var CLAVE_CATALOGO = 'ambiente.catalogo', CLAVE_LOCALES = 'ambiente.videosLocales';
  var hayTizen = typeof tizen !== 'undefined' && !!tizen.download;

  function leer(k, def) {
    try { var v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
  }
  function guardar(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sin espacio */ }
  }

  function valido(c) {
    return c && c.videos && c.videos.length && c.videos.every(function (v) {
      return v && typeof v.id === 'string' && /^[a-z0-9-]+$/.test(v.id) && typeof v.url === 'string' && /^https:\/\//.test(v.url);
    });
  }

  // El catálogo más nuevo entre el incluido y el guardado de GitHub.
  var catalogo = window.CATALOGO;
  var guardado = leer(CLAVE_CATALOGO, null);
  if (valido(guardado) && (!valido(catalogo) || guardado.version >= catalogo.version)) catalogo = guardado;
  if (!valido(catalogo)) catalogo = { version: 0, videos: [] };

  // { id: { url, ruta } } videos ya descargados y completos
  var locales = leer(CLAVE_LOCALES, {}) || {};
  var progreso = {};       // id -> 0..100 mientras se descarga
  var cola = [], actual = null, fallos = 0, reintento = null, ultimoError = '';
  var avisar = function () {};

  function buscar(id) {
    for (var i = 0; i < catalogo.videos.length; i++) if (catalogo.videos[i].id === id) return catalogo.videos[i];
    return null;
  }

  function descargado(v) {
    var l = locales[v.id];
    return !!(l && l.url === v.url && l.ruta);
  }

  // ---------- Qué archivo se reproduce ----------
  function fuente(id) {
    var v = buscar(id);
    if (!v) return '';
    if (!hayTizen) return 'videos/' + v.id + '.mp4';
    if (descargado(v)) return 'file://' + locales[v.id].ruta;
    return v.url; // aún no está en la TV: en línea
  }

  // Si el archivo local falla (borrado, dañado), se olvida y se vuelve a descargar.
  function invalidar(id) {
    if (locales[id]) { delete locales[id]; guardar(CLAVE_LOCALES, locales); }
    var v = buscar(id);
    if (v && hayTizen) encolar(v, true);
    return v ? v.url : '';
  }

  // ---------- Descargas (Tizen) ----------
  function encolar(v, primero) {
    if (!hayTizen || descargado(v) || (actual && actual.id === v.id)) return;
    cola = cola.filter(function (x) { return x.id !== v.id; });
    if (primero) cola.unshift(v); else cola.push(v);
    siguiente();
  }

  function borrarArchivo(ruta) {
    try { if (tizen.filesystem.deleteFile) tizen.filesystem.deleteFile(ruta); } catch (e) { /* no existía */ }
  }

  function siguiente() {
    if (actual || !cola.length || !navigator.onLine) return;
    actual = cola.shift();
    var v = actual, nombre = 'deambient-' + v.id + '.mp4';
    progreso[v.id] = 0;
    avisar();
    var terminar = function (ok) {
      delete progreso[v.id];
      actual = null;
      if (ok) { fallos = 0; siguiente(); }
      else {
        // Sin red, sin espacio o servidor caído: se reintenta más tarde (5, 10… hasta 60 min).
        fallos++;
        cola.unshift(v);
        clearTimeout(reintento);
        reintento = setTimeout(siguiente, Math.min(60, 5 * fallos) * 60000);
      }
      avisar();
    };
    try {
      var destino = 'wgt-private';
      borrarArchivo(destino + '/' + nombre);
      var pedido = new tizen.DownloadRequest(v.url, destino, nombre, 'ALL');
      tizen.download.start(pedido, {
        onprogress: function (id, recibido, total) {
          var p = total ? Math.floor(recibido * 20 / total) * 5 : 0; // de 5 en 5 %: menos repintados del menú
          if (p !== progreso[v.id]) { progreso[v.id] = p; avisar(); }
        },
        oncompleted: function (id, ruta) {
          locales[v.id] = { url: v.url, ruta: ruta };
          guardar(CLAVE_LOCALES, locales);
          terminar(true);
        },
        onfailed: function (id, err) { ultimoError = v.id + ': ' + (err && (err.name + ' ' + err.message)); terminar(false); },
        oncanceled: function () { terminar(false); }
      });
    } catch (e) {
      ultimoError = v.id + ': ' + e.name + ' ' + e.message;
      terminar(false);
    }
  }

  // Descarga lo que falte: primero el video que se está viendo, después el resto.
  function descargarTodo(prioridad) {
    if (!hayTizen) return;
    catalogo.videos.forEach(function (v) { if (v.id !== prioridad) encolar(v); });
    var p = buscar(prioridad);
    if (p) encolar(p, true);
  }

  // ---------- Catálogo remoto ----------
  function actualizarCatalogo(listo) {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', CATALOGO_REMOTO + '?t=' + Math.floor(Date.now() / 3600000)); // como mucho una vez por hora
    xhr.timeout = 15000;
    xhr.onload = function () {
      var c = null;
      try {
        var txt = xhr.responseText;
        c = JSON.parse(txt.slice(txt.indexOf('{'), txt.lastIndexOf('}') + 1));
      } catch (e) { /* respuesta inválida */ }
      if (xhr.status !== 200 || !valido(c) || c.version < catalogo.version) return;
      var cambio = JSON.stringify(c.videos) !== JSON.stringify(catalogo.videos);
      catalogo = c;
      guardar(CLAVE_CATALOGO, c);
      if (cambio && listo) listo();
    };
    xhr.send();
  }

  window.addEventListener('online', function () { clearTimeout(reintento); siguiente(); });

  window.Videos = {
    lista: function () { return catalogo.videos; },
    fuente: fuente,
    invalidar: invalidar,
    descargarTodo: descargarTodo,
    actualizarCatalogo: actualizarCatalogo,
    enTv: function () { return hayTizen; },
    // null (listo o en la PC), { descargando: % } o { pendiente: true }
    estado: function (id) {
      var v = buscar(id);
      if (!v || !hayTizen || descargado(v)) return null;
      if (progreso[id] !== undefined) return { descargando: progreso[id] };
      return { pendiente: true };
    },
    alCambiar: function (fn) { avisar = fn; },
    // Para soporte (settings.diagnostico): qué hay descargado, qué falta y el último error.
    diagnostico: function () {
      return { catalogo: catalogo.version, locales: locales, progreso: progreso, actual: actual && actual.id,
        cola: cola.map(function (v) { return v.id; }), fallos: fallos, ultimoError: ultimoError, enLinea: navigator.onLine };
    }
  };
})();
