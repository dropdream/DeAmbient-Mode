// Simulador de las APIs de Tizen que usa js/descargas.js (download, filesystem, systeminfo), solo para probar
// la ruta "TV" en un navegador de la PC (tools/probar-descargas/probar-descargas.js). Sigue la forma de las APIs
// de Tizen 4.0+: tizen.download.start/cancel, tizen.filesystem.resolve / File.openStream / FileStream.readBytes,
// File.moveTo, deleteFile y systeminfo STORAGE. No prueba la TV: solo la lógica de la app contra esa forma.
(function () {
  var FS = {};               // nombre -> Uint8Array
  var libre = 285 * 1048576; // espacio libre simulado (la TV de 43" tiene unos 285 MB)
  var id = 0, activos = {}, registro = [];
  window.__mock = {
    fs: function () { var o = {}; for (var k in FS) o[k] = FS[k].length; return o; },
    libre: function (v) { if (v !== undefined) libre = v; return libre; },
    registro: function () { return registro; },
    descargasActivas: function () { return Object.keys(activos).length; }
  };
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
