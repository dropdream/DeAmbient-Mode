// Busca carpetas con fotos o música en la TV (biblioteca multimedia y memorias USB).
(function () {
  'use strict';

  var EXT = {
    IMAGE: /\.(jpe?g|png|webp|bmp|gif)$/i,
    AUDIO: /\.(mp3|m4a|aac|ogg|oga|wav|flac)$/i
  };
  var MAX_ARCHIVOS = 300;

  function hayTizen() { return typeof window.tizen !== 'undefined'; }

  function nombreDeCarpeta(uri) {
    var partes = decodeURIComponent(String(uri || '')).replace(/\/+$/, '').split('/');
    return partes[partes.length - 1] || uri;
  }
  function sinExtension(nombre) { return String(nombre || '').replace(/\.[^.]+$/, ''); }

  // Cada carpeta: { nombre, origen: 'usb'|'tv', uri, archivos: [{ uri, titulo }] }
  // ---------- Vía 1: biblioteca multimedia de la TV (tizen.content) ----------
  function carpetasDesdeContenido(tipo, listo) {
    try {
      tizen.content.getDirectories(function (dirs) {
        var pendientes = dirs.length, resultado = [];
        if (!pendientes) { listo(null, []); return; }
        var filtro = new tizen.AttributeFilter('type', 'EXACTLY', tipo);
        dirs.forEach(function (d) {
          tizen.content.find(function (items) {
            var archivos = items.filter(function (it) { return it.contentURI; }).map(function (it) {
              return { uri: it.contentURI, titulo: it.title || sinExtension(it.name) };
            });
            if (archivos.length) {
              resultado.push({
                nombre: d.title || nombreDeCarpeta(d.directoryURI),
                origen: d.storageType === 'EXTERNAL' ? 'usb' : 'tv',
                uri: d.directoryURI,
                archivos: archivos.slice(0, MAX_ARCHIVOS)
              });
            }
            if (--pendientes === 0) listo(null, resultado);
          }, function () {
            if (--pendientes === 0) listo(null, resultado);
          }, d.id, filtro);
        });
      }, function (e) { listo(e); });
    } catch (e) { listo(e); }
  }

  // ---------- Vía 2: recorrer memorias USB (tizen.filesystem) ----------
  function recorrer(dir, ext, profundidad, resultado, listo) {
    dir.listFiles(function (lista) {
      var archivos = [], subdirs = [];
      lista.forEach(function (f) {
        if (f.isDirectory) { if (f.name.charAt(0) !== '.') subdirs.push(f); }
        else if (ext.test(f.name)) archivos.push({ uri: f.toURI(), titulo: sinExtension(f.name) });
      });
      if (archivos.length) {
        resultado.push({ nombre: dir.name, origen: 'usb', uri: dir.toURI(), archivos: archivos.slice(0, MAX_ARCHIVOS) });
      }
      if (profundidad <= 0 || !subdirs.length) { listo(); return; }
      var pendientes = subdirs.length;
      subdirs.forEach(function (s) {
        recorrer(s, ext, profundidad - 1, resultado, function () { if (--pendientes === 0) listo(); });
      });
    }, function () { listo(); });
  }

  function carpetasDesdeUsb(tipo, listo) {
    try {
      tizen.filesystem.listStorages(function (storages) {
        var usb = storages.filter(function (s) { return s.type === 'EXTERNAL' && s.state === 'MOUNTED'; });
        var resultado = [], pendientes = usb.length;
        if (!pendientes) { listo(null, []); return; }
        usb.forEach(function (s) {
          tizen.filesystem.resolve(s.label, function (raiz) {
            recorrer(raiz, EXT[tipo], 2, resultado, function () { if (--pendientes === 0) listo(null, resultado); });
          }, function () { if (--pendientes === 0) listo(null, resultado); }, 'r');
        });
      }, function (e) { listo(e); });
    } catch (e) { listo(e); }
  }

  // Carpetas con archivos del tipo pedido ('IMAGE' o 'AUDIO'). Usa la biblioteca y, si no hay, recorre los USB.
  function buscar(tipo, listo) {
    if (!hayTizen()) { listo([]); return; }
    carpetasDesdeContenido(tipo, function (err, carpetas) {
      if (!err && carpetas && carpetas.length) { listo(carpetas); return; }
      carpetasDesdeUsb(tipo, function (err2, carpetasUsb) { listo(carpetasUsb || []); });
    });
  }

  // Fotos: mantiene el formato usado por "Crear ambiente" (lista de URIs en `fotos`).
  function buscarCarpetas(listo) {
    buscar('IMAGE', function (carpetas) {
      listo(carpetas.map(function (c) {
        return { nombre: c.nombre, origen: c.origen, uri: c.uri, fotos: c.archivos.map(function (a) { return a.uri; }) };
      }));
    });
  }

  // Informe técnico de lo que la app puede ver (solo se usa con settings.diagnostico).
  function diagnostico(listo) {
    var info = { tizen: hayTizen(), ua: navigator.userAgent };
    if (!hayTizen()) { listo(info); return; }
    carpetasDesdeContenido('IMAGE', function (err, carpetas) {
      info.contenido = err ? ('error: ' + (err.name || '') + ' ' + (err.message || err)) :
        carpetas.map(function (c) { return c.origen + ' ' + c.uri + ' (' + c.archivos.length + ')'; });
      try {
        tizen.filesystem.listStorages(function (st) {
          info.storages = st.map(function (s) { return s.label + ' ' + s.type + ' ' + s.state; });
          carpetasDesdeUsb('IMAGE', function (err2, usb) {
            info.usb = err2 ? ('error: ' + (err2.name || '') + ' ' + (err2.message || err2)) :
              usb.map(function (c) { return c.uri + ' (' + c.archivos.length + ')'; });
            listo(info);
          });
        }, function (e) { info.storages = 'error: ' + e.name + ' ' + e.message; listo(info); });
      } catch (e) { info.storages = 'excepción: ' + e.message; listo(info); }
    });
  }

  window.Fotos = {
    buscarCarpetas: buscarCarpetas,
    buscarMusica: function (listo) { buscar('AUDIO', listo); },
    diagnostico: diagnostico
  };
})();
