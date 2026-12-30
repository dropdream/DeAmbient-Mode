// Simulador de las APIs de Tizen que usa js/descargas.js (download, filesystem, systeminfo), solo para probar
// la ruta "TV" en un navegador de la PC (tools/probar-descargas/probar-descargas.js). Sigue la forma de las APIs
// de Tizen 4.0+: tizen.download.start/cancel, tizen.filesystem.resolve / File.openStream / FileStream.readBytes,
// File.moveTo, deleteFile y systeminfo STORAGE. No prueba la TV: solo la lógica de la app contra esa forma.
(function () {
  var FS = {};               // nombre -> Uint8Array
  var libre = 285 * 1048576; // espacio libre simulado (la TV de 43" tiene unos 285 MB)
  var id = 0, activos = {}, registro = [], cacheImg = {};
  window.__mock = {
    fs: function () { var o = {}; for (var k in FS) o[k] = FS[k].length; return o; },
    libre: function (v) { if (v !== undefined) libre = v; return libre; },
    registro: function () { return registro; },
    descargasActivas: function () { return Object.keys(activos).length; },
    // un archivo guardado como Blob, para decodificarlo en la prueba (tamaño real, tipo)
    // un archivo suelto (un resto de un apagón): se siembra en la carpeta sin que nadie lo registre
    sembrar: function (nombre, bytes) { FS[nombre] = new Uint8Array(bytes); libre -= bytes; },
    blob: function (nombre) { var d = FS[nombre]; return d ? new Blob([d], { type: d[0] === 0xFF ? 'image/jpeg' : d[0] === 0x89 ? 'image/png' : '' }) : null; }
  };
  // La página no puede abrir file:// del simulador: un <img> que apunta a un archivo guardado (dl-…) se lee de FS.
  (function () {
    var d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    Object.defineProperty(HTMLImageElement.prototype, 'src', {
      configurable: true, enumerable: d.enumerable, get: d.get,
      set: function (v) {
        var m = typeof v === 'string' && /^file:\/\/.*\/(dl-[^\/]+)$/.exec(v);
        // Como el navegador de la TV: lo que se abrió una vez por una dirección se sirve de la caché aunque el archivo haya cambiado
        // (si dos archivos distintos compartieran dirección, el segundo se vería como el primero).
        if (m && (FS[m[1]] || cacheImg[v])) {
          if (!cacheImg[v]) cacheImg[v] = URL.createObjectURL(new Blob([FS[m[1]]]));
          v = cacheImg[v];
        }
        d.set.call(this, v);
      }
    });
  })();
  window.__PRUEBAS_HTTP = true;
  function DownloadRequest(url, destino, nombre, red) { this.url = url; this.destination = destino; this.fileName = nombre; this.networkType = red; }
  var RUTA = '/opt/usr/home/owner/apps_rw/AmbFrame01/data/';
  window.tizen = {
    DownloadRequest: DownloadRequest,
    download: {
      start: function (req, l) {
        var n = ++id, xhr = new XMLHttpRequest();
        if (!/^dl-/.test(req.fileName)) return n; // los videos del catálogo no se descargan en la prueba
        registro.push('start ' + req.fileName);
        xhr.open('GET', req.url);
        xhr.responseType = 'arraybuffer';
        activos[n] = { xhr: xhr };
        xhr.onprogress = function (e) { if (l.onprogress) l.onprogress(n, e.loaded, e.lengthComputable ? e.total : 0); };
        xhr.onload = function () {
          delete activos[n];
          if (xhr.status !== 200) { l.onfailed(n, { name: 'NetworkError', message: 'http ' + xhr.status }); return; }
          FS[req.fileName] = new Uint8Array(xhr.response);
          libre -= xhr.response.byteLength;
          l.oncompleted(n, RUTA + req.fileName);
        };
        xhr.onerror = function () { delete activos[n]; l.onfailed(n, { name: 'NetworkError', message: 'red' }); };
        xhr.onabort = function () { delete activos[n]; registro.push('cancelada ' + req.fileName); l.oncanceled(n); };
        xhr.send();
        return n;
      },
      cancel: function (n) { if (activos[n]) activos[n].xhr.abort(); }
    },
    filesystem: {
      deleteFile: function (ruta, ok, err) {
        var nm = ruta.split('/').pop();
        registro.push('borrar ' + nm);
        if (FS[nm]) { libre += FS[nm].length; delete FS[nm]; if (ok) ok(); } else if (err) err({ name: 'NotFoundError' });
      },
      resolve: function (loc, ok, err, modo) {
        if (loc === 'wgt-private') {
          ok({
            createFile: function (nombre) {
              if (FS[nombre]) throw { name: 'IOError', message: 'existe' };
              registro.push('crear ' + nombre);
              return {
                openStream: function (m, bien) {
                  setTimeout(function () {
                    bien({
                      writeBase64: function (b64) {
                        var bin = atob(b64), a = new Uint8Array(bin.length);
                        for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
                        FS[nombre] = a; libre -= a.length;
                      },
                      close: function () {}
                    });
                  }, 0);
                }
              };
            },
            listFiles: function (bien) { bien(Object.keys(FS).map(function (n) { return { name: n, isDirectory: false }; })); },
            moveTo: function (origen, destino, sobre, bien, mal) {
              var a = origen.split('/').pop(), b = destino.split('/').pop();
              if (!FS[a]) { if (mal) mal({ name: 'NotFoundError' }); return; }
              FS[b] = FS[a]; delete FS[a];
              registro.push('mover ' + a + ' ' + b);
              if (bien) bien(destino);
            }
          });
          return;
        }
        var nm = loc.split('/').pop();
        if (!FS[nm]) { if (err) err({ name: 'NotFoundError' }); return; }
        var datos = FS[nm];
        ok({
          fileSize: datos.length,
          openStream: function (m, bien, mal, cod) {
            var pos = 0;
            setTimeout(function () {
              bien({
                get position() { return pos; },
                set position(v) { pos = v; },
                readBytes: function (n) { var a = Array.prototype.slice.call(datos.subarray(pos, pos + n)); pos += a.length; return a; },
                read: function (n) { var t = new TextDecoder('utf-8').decode(datos.subarray(pos, pos + n)); pos += n; return t; },
                close: function () {}
              });
            }, 0);
          }
        });
      }
    },
    systeminfo: {
      getPropertyValue: function (p, ok) { setTimeout(function () { ok({ units: [{ type: 'INTERNAL', capacity: 4099670016, availableCapacity: libre }] }); }, 0); }
    }
  };
})();
