// Fuentes de bytes para el reproductor Web Audio. Todas: abrir(cb(err, info)), leer(cb(err, Uint8Array | null al terminar)), cancelar(), info.
//  - red(url):      fetch + ReadableStream (Chromium 69 lo tiene); si no, XHR con x-user-defined. Registra CORS (ok / bloqueado / sin red).
//  - archivo(desc): lee un archivo local por trozos (tizen.filesystem FileStream.readBytes; si falla, Blob.slice + FileReader).
//  - preparar():    descarga el MP3 largo con tizen.download a wgt-private (en la PC no hay Tizen: se lee directo de la URL).
var Fuentes = (function () {
  var TROZO_ARCHIVO = 32768;

  function ahora() { return window.performance ? performance.now() : Date.now(); }
  function aBytes(txt, desde) {
    var n = txt.length - desde, u = new Uint8Array(n), i;
    for (i = 0; i < n; i++) u[i] = txt.charCodeAt(desde + i) & 0xFF;     // x-user-defined: el byte queda en el byte bajo
    return u;
  }

  // ---------------- red ----------------
  function red(url) {
    var info = { via: 'fetch', cors: '?', status: null, tipo: null, url: url, redirigida: null, url_final: null };
    var ctrl = null, lector = null, cancelado = false, xhr = null;
    var cola = [], esperando = null, finXhr = false, errorXhr = null, vistos = 0;

    function sondaCors(listo) {
      // El fetch normal fallo: ¿CORS o red? Con no-cors la respuesta es opaca pero demuestra que el servidor contesta.
      if (!window.fetch) { listo(); return; }
      var c2 = window.AbortController ? new AbortController() : null, ini = { mode: 'no-cors', cache: 'no-store' };
      if (c2) ini.signal = c2.signal;
      fetch(url, ini).then(function () { info.cors = 'bloqueado (la respuesta llega opaca)'; if (c2) c2.abort(); listo(); },
        function () { info.cors = 'sin red'; listo(); });
    }

    function despertar() {
      if (!esperando) return;
      var f = esperando; esperando = null;
      leerXhr(f);
    }
    function leerXhr(cb) {
      if (cola.length) { cb(null, cola.shift()); return; }
      if (errorXhr) { cb(errorXhr); return; }
      if (finXhr) { cb(null, null); return; }
      esperando = cb;
    }

    function abrirXhr(cb) {
      info.via = 'xhr';
      try {
        xhr = new XMLHttpRequest();
        xhr.open('GET', url);
        xhr.overrideMimeType('text/plain; charset=x-user-defined');
        xhr.onreadystatechange = function () {
          if (xhr.readyState === 2) {
            info.status = xhr.status; info.tipo = xhr.getResponseHeader('content-type'); info.cors = 'ok';
            var f = cb; cb = function () { };
            if (xhr.status < 200 || xhr.status > 299) f('HTTP ' + xhr.status, info); else f(null, info);
          }
        };
        xhr.onprogress = function () {
          var txt = xhr.responseText;
          if (txt.length > vistos) { cola.push(aBytes(txt, vistos)); vistos = txt.length; despertar(); }
        };
        xhr.onload = function () { finXhr = true; despertar(); };
        xhr.onerror = function () {
          errorXhr = 'XHR sin respuesta';
          sondaCors(function () { var f = cb; cb = function () { }; f('xhr: sin respuesta (' + info.cors + ')', info); despertar(); });
        };
        xhr.send();
      } catch (e) { cb('xhr: ' + e, info); }
    }

    function abrirFetch(cb) {
      ctrl = window.AbortController ? new AbortController() : null;
      var ini = { cache: 'no-store' };
      if (ctrl) ini.signal = ctrl.signal;
      fetch(url, ini).then(function (r) {
        info.status = r.status; info.tipo = r.headers.get('content-type'); info.cors = 'ok'; info.redirigida = r.redirected; info.url_final = r.url;
        if (!r.ok) { cb('HTTP ' + r.status, info); return; }
        if (!r.body || !r.body.getReader) { try { if (ctrl) ctrl.abort(); } catch (e) { /* nada */ } abrirXhr(cb); return; }
        lector = r.body.getReader();
        cb(null, info);
      }, function (e) {
        sondaCors(function () { cb('fetch: ' + (e && e.message || e) + ' [cors: ' + info.cors + ']', info); });
      });
    }

    return {
      info: info,
      abrir: function (cb) { if (window.fetch) abrirFetch(cb); else abrirXhr(cb); },
      leer: function (cb) {
        if (info.via === 'xhr') { leerXhr(cb); return; }
        lector.read().then(function (r) { if (r.done) cb(null, null); else cb(null, r.value); },
          function (e) { cb(cancelado ? null : 'lectura: ' + (e && e.message || e)); });
      },
      cancelar: function () {
        cancelado = true;
        try { if (ctrl) ctrl.abort(); else if (lector) lector.cancel(); } catch (e) { /* ya cerrado */ }
        try { if (xhr) xhr.abort(); } catch (e2) { /* ya cerrado */ }
      }
    };
  }

  // ---------------- archivo local ----------------
  // desc: { ruta: 'wgt-private/largo.mp3' }  (TV)   |   { url: '...' }  (PC o TV sin filesystem: se baja a un Blob y se lee por rebanadas)
  function archivo(desc) {
    var info = { via: '?', bytes_total: 0, lectura_ms: 0, lecturas: 0, ruta: desc.ruta || desc.url };
    var stream = null, blob = null, pos = 0, cancelado = false;

    function conBlobFetch(cb) {
      info.via = 'blob-fetch';
      fetch(desc.url).then(function (r) { return r.blob(); }).then(function (b) { blob = b; info.bytes_total = b.size; cb(null, info); },
        function (e) { cb('blob: ' + e, info); });
    }
    function conBlobXhr(uri, cb) {
      info.via = 'blob-xhr';
      var x = new XMLHttpRequest();
      x.open('GET', uri); x.responseType = 'blob';
      x.onload = function () { blob = x.response; info.bytes_total = blob ? blob.size : 0; if (blob) cb(null, info); else cb('blob vacio', info); };
      x.onerror = function () { cb('blob-xhr: no se pudo leer ' + uri, info); };
      x.send();
    }

    return {
      info: info,
      abrir: function (cb) {
        if (desc.ruta && typeof tizen !== 'undefined' && tizen.filesystem) {
          try {
            tizen.filesystem.resolve(desc.ruta, function (f) {
              info.bytes_total = f.fileSize;
              f.openStream('r', function (s) { stream = s; info.via = 'tizen.filesystem'; cb(null, info); },
                function () { conBlobXhr(f.toURI(), cb); }, 'UTF-8');
            }, function (e) { cb('no existe ' + desc.ruta + ': ' + (e && e.message), info); }, 'r');
          } catch (e) { cb('filesystem: ' + e, info); }
          return;
        }
        conBlobFetch(cb);
      },
      leer: function (cb) {
        // Siempre asincrono: el reproductor encadena lecturas y asi no crece la pila.
        setTimeout(function () {
          if (cancelado) { cb(null, null); return; }
          var t0 = ahora();
          if (stream) {
            try {
              var disp = stream.bytesAvailable;
              if (!disp || disp < 0) { cb(null, null); return; }
              var arr = stream.readBytes(Math.min(TROZO_ARCHIVO, disp));
              info.lectura_ms += ahora() - t0; info.lecturas++;
              cb(null, new Uint8Array(arr));
            } catch (e) { cb('readBytes: ' + (e && e.message || e)); }
            return;
          }
          if (pos >= blob.size) { cb(null, null); return; }
          var fr = new FileReader(), fin = Math.min(pos + TROZO_ARCHIVO, blob.size);
          fr.onload = function () { info.lectura_ms += ahora() - t0; info.lecturas++; pos = fin; cb(null, new Uint8Array(fr.result)); };
          fr.onerror = function () { cb('FileReader: ' + fr.error); };
          fr.readAsArrayBuffer(blob.slice(pos, fin));
        }, 0);
      },
      cancelar: function () { cancelado = true; try { if (stream) stream.close(); } catch (e) { /* ya cerrado */ } stream = null; }
    };
  }

  // ---------------- descarga del MP3 largo ----------------
  // cb(err, desc, infoDescarga). En la PC (sin tizen.download) no se descarga: desc = { url }.
  function preparar(cb) {
    var L = S.largo;
    if (typeof tizen === 'undefined' || !tizen.download || !tizen.filesystem) { cb(null, { url: L.url }, { pc: true }); return; }
    var ruta = 'wgt-private/' + L.nombre, t0 = Date.now(), ultimo = -1, fin = false;

    function terminar(err, desc, inf) { if (fin) return; fin = true; cb(err, desc, inf); }
    function descargar() {
      setTimeout(function () { terminar('tiempo agotado descargando (180 s)'); }, 180000);
      try {
        try { tizen.filesystem.deleteFile(ruta); } catch (e) { /* no existia */ }
        var pedido = new tizen.DownloadRequest(L.url, 'wgt-private', L.nombre, 'ALL');
        tizen.download.start(pedido, {
          onprogress: function (id, recibido, total) {
            var p = total ? Math.floor(recibido * 4 / total) * 25 : 0;
            if (p !== ultimo) { ultimo = p; Informe.enviar({ ev: 'descarga', progreso_pct: p, bytes: recibido, total: total, ms: Date.now() - t0 }); }
          },
          oncompleted: function (id, ruta2) {
            Informe.enviar({ ev: 'descarga', estado: 'ok', ruta: ruta2, ms: Date.now() - t0 });
            terminar(null, { ruta: ruta }, { descarga_ms: Date.now() - t0, destino: ruta2 });
          },
          onfailed: function (id, err) { terminar('descarga fallida: ' + (err && (err.name + ' ' + err.message))); },
          oncanceled: function () { terminar('descarga cancelada'); }
        });
      } catch (e) { terminar('excepcion en la descarga: ' + (e.name || '') + ' ' + (e.message || e)); }
    }

    // ¿Ya esta de una prueba anterior? Se reutiliza si tiene el tamaño esperado.
    try {
      tizen.filesystem.resolve(ruta, function (f) {
        if (f.fileSize >= L.bytesMin) terminar(null, { ruta: ruta }, { reutilizado: true, bytes: f.fileSize });
        else descargar();
      }, function () { descargar(); }, 'r');
    } catch (e) { descargar(); }
  }

  return { red: red, archivo: archivo, preparar: preparar };
})();
