// Descargar contenido (1.10.0, índices y caché rotativa en la 1.11.0): fotos, animaciones (WebP animado y Lottie), videos MP4 y colecciones desde
// una dirección https. Desde la 1.11.0 también lee índices de colecciones (docs/coleccion.md) y mantiene colecciones
// «rotativas»: solo unas pocas obras en la TV, que se renuevan a diario (ver «Caché rotativa» más abajo). Nada se guarda sin comprobar antes lo que de verdad es el archivo (sus primeros
// bytes, no la extensión): jamás se guarda ni se ejecuta código (HTML, JavaScript).
//
// Cómo se descarga:
//  · En la TV (Tizen 4.0 a 6.5) con tizen.download, igual que los videos de js/videos.js: lo hace el sistema,
//    sigue las redirecciones de Google Drive y Dropbox y no depende de CORS (un XHR cruzado fallaría en los
//    servidores que no lo permiten). Después se lee el archivo con tizen.filesystem para validarlo y, si no
//    sirve, se borra. Antes de empezar se hace un sondeo con XHR (mejor esfuerzo, sin CORS se omite) para
//    rechazar a tiempo una página web o un archivo demasiado grande sin gastar espacio.
//  · En la PC (sin Tizen, solo para probar) con XHR a un Blob; el archivo no se guarda: se usa su dirección.
// Las fotos se reducen al guardarlas al tamaño de la pantalla (JPEG 0,88; ver «Reducir las fotos» más abajo).
// Lo descargado vive en wgt-private/ (el mismo sitio que los videos) y se registra en localStorage.
(function () {
  'use strict';

  var S = window.AMBIENTE || {};
  var hayTizen = typeof tizen !== 'undefined' && !!tizen.download && !!tizen.filesystem;
  var MB = 1048576;
  var ultimoLibre;   // el último espacio libre medido (null = la TV no lo informó; undefined = aún no se midió)
  var DIR = 'wgt-private';
  var CLAVE_ITEMS = 'ambiente.descargas', CLAVE_FUENTES = 'ambiente.fuentesDescarga', CLAVE_FAV = 'ambiente.fotosFavoritas';

  // Límites. La TV de 43" tiene ~285 MB libres: se deja siempre una reserva para el sistema.
  var LIM = { imagen: 25 * MB, lottie: 3 * MB, coleccion: 1 * MB, video: 250 * MB };
  var MAX_PIXELES = 36e6;       // una foto de 100 Mpx no cabe en la memoria de la TV
  var MAX_VIDEO_W = 1920, MAX_VIDEO_H = 1088;
  var MAX_ELEMENTOS = 60;       // por colección
  var RESERVA = 50 * MB;        // espacio que debe quedar libre
  var CUPO_SIN_DATOS = 120 * MB; // si la TV no informa su espacio: tope de lo descargado en total
  var SIN_PROGRESO_MS = 60000;  // una descarga que no avanza en 1 min se da por caída
  var PAUSA_SILENCIOSA_MS = 6000;  // entre foto y foto de una renovación en segundo plano
  var CEDE_MS = 60;             // respiro entre los pasos de reducir una foto
  LIM.pausaSilenciosaMs = PAUSA_SILENCIOSA_MS;   // (en LIMITES: las pruebas la acortan)
  var TEXTO_MAX = 120;          // largo máximo de cualquier texto de un archivo de colección o de índice
  var MAX_INDICE = 100;         // colecciones que se leen de un índice
  var MAX_URL_INDICE = 500;     // largo de la dirección de una colección en un índice (un índice hostil no llena el registro)
  // Caché rotativa. La TV de 43" tenía 77 MB libres con RESERVA de 50: lo rotativo debe ser poco y nunca tocar la reserva.
  var OBRAS_ROTATIVA = [6, 12, 24];            // obras que se guardan por colección
  var OBRAS_ROTATIVA_DEF = 12;
  var MAX_ROTATIVAS = 3;                       // colecciones rotativas a la vez
  var EST_OBRA = Math.round(0.7 * MB);         // lo que ocupa una obra reducida (medido: 0,67 MB de media, máx. 1,2 MB)
  var CUPO_ROTATIVA = 20 * MB;                 // tope compartido de todo lo rotativo
  var CUPO_ROTATIVA_SIN_DATOS = 12 * MB;       // si la TV no informa su espacio
  var MIN_ROTATIVA = 3 * MB;                   // aunque falte espacio, la caché no se vacía del todo
  var MARGEN_ROTATIVA = 10 * MB;               // la renovación exige RESERVA + este margen libres
  var RENOVAR_CADA = 20 * 3600000;             // una renovación al día (20 h desde la última)
  var REINTENTOS_MS = [3600000, 3 * 3600000, 6 * 3600000];   // tras fallar: 1 h, luego 3 h, luego 6 h
  var ESPERA_INICIAL_MS = 120000, VIGILA_CADA_MS = 3600000;

  function leer(k, def) {
    try { var v = localStorage.getItem(k); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
  }
  function guardar(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; /* sin espacio */ }
  }

  // ---------- Direcciones ----------
  function resolver(base, rel) {
    try { return new URL(rel, base).href; } catch (e) { return ''; }
  }

  // Devuelve { url, via } o { error }. via: 'drive' | 'dropbox' | 'github' | null (enlace convertido).
  // Errores: 'vacia', 'url', 'https', 'pagina' (página de archive.org en vez de un archivo).
  function normalizarUrl(texto, base) {
    var t = String(texto || '').replace(/[\s​]+/g, '');
    if (!t) return { error: 'vacia' };
    if (!/^[a-z][a-z0-9+.\-]*:/i.test(t)) t = base ? resolver(base, t) : 'https://' + t;
    if (!t || t.length > 2000) return { error: 'url' };
    var m = /^(https?):\/\/([^\/?#]*)([^?#]*)(\?[^#]*)?(#.*)?$/i.exec(t);
    if (!m) return { error: 'url' };
    var esquema = m[1].toLowerCase(), auth = m[2], ruta = m[3] || '/', query = m[4] || '';
    if (auth.indexOf('@') >= 0) return { error: 'url' };
    var host = auth.toLowerCase().replace(/:\d+$/, '');
    var local = /^(localhost|127\.0\.0\.1)$/.test(host);
    if (!host || (host.indexOf('.') < 0 && !local)) return { error: 'url' };
    // Solo https. En la PC (pruebas) también http contra el propio equipo.
    if (esquema === 'http' && !(local && (!hayTizen || window.__PRUEBAS_HTTP === true))) return { error: 'https' };
    var via = null, id;
    if (host === 'drive.google.com' || host === 'docs.google.com') {
      id = /\/d\/([\w\-]{10,})/.exec(ruta) || /[?&]id=([\w\-]{10,})/.exec(query);
      if (id) return { url: 'https://drive.google.com/uc?export=download&id=' + id[1], via: 'drive' };
    }
    if (host === 'www.dropbox.com' || host === 'dropbox.com') {
      var q = query.replace(/^\?/, '').split('&').filter(function (p) { return p && !/^(dl|raw)=/.test(p); });
      q.push('raw=1');
      return { url: 'https://' + host + ruta + '?' + q.join('&'), via: 'dropbox' };
    }
    if (host === 'github.com') {
      var g = /^\/([^\/]+)\/([^\/]+)\/blob\/(.+)$/.exec(ruta);
      if (g) return { url: 'https://raw.githubusercontent.com/' + g[1] + '/' + g[2] + '/' + g[3], via: 'github' };
    }
    if ((host === 'archive.org' || host === 'www.archive.org') && /^\/details\//.test(ruta)) return { error: 'pagina' };
    return { url: esquema + '://' + auth + ruta + query, via: via };
  }

  function nombreDeUrl(url) {
    var m = /^[a-z]+:\/\/[^\/]+([^?#]*)/i.exec(url), n = m ? m[1].split('/').pop() : '';
    try { n = decodeURIComponent(n); } catch (e) { /* tal cual */ }
    n = n.replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
    if (!n || n === 'uc') n = hostDe(url);
    return n.slice(0, 60);
  }
  function hostDe(url) {
    var m = /^[a-z]+:\/\/([^\/?#:]+)/i.exec(url);
    return m ? m[1].toLowerCase().replace(/^www\./, '') : '';
  }
  function extDeUrl(url) {
    var m = /\.([a-z0-9]{2,5})(?:[?#]|$)/i.exec((/^[a-z]+:\/\/[^\/]+([^?#]*)/i.exec(url) || [0, ''])[1]);
    var e = m ? m[1].toLowerCase() : '';
    if (e === 'jpeg') e = 'jpg';
    return /^(jpg|png|webp|mp4|json)$/.test(e) ? e : 'bin';
  }
  // Texto de un archivo de colección o de índice: sin caracteres de control y de 120 como máximo (si se corta, termina en «…»).
  function txt(v, max) {
    if (typeof v !== 'string') return '';
    // Sin caracteres de control (C0 y C1) ni de dirección del texto (U+202E y parecidos: reescriben lo que se ve).
    var s = v.replace(/[\u0000-\u001f\u007f-\u009f\u200e\u200f\u202a-\u202e\u2066-\u2069]+/g, ' ').replace(/\s+/g, ' ').trim();
    max = max || TEXTO_MAX;
    if (s.length <= max) return s;
    var corte = max - 1, c = s.charCodeAt(corte - 1);
    if (c >= 0xD800 && c <= 0xDBFF) corte--;   // no partir un emoji (par sustituto)
    return s.slice(0, corte).replace(/\s+$/, '') + '…';
  }

  // ---------- Qué es de verdad un archivo ----------
  function ascii(b, i, n) {
    var s = '';
    for (var k = 0; k < n && i + k < b.length; k++) s += String.fromCharCode(b[i + k]);
    return s;
  }
  function u32(b, i) { return ((b[i] * 16777216) + (b[i + 1] << 16) + (b[i + 2] << 8) + b[i + 3]); }

  // Por los primeros bytes. clase: 'imagen' | 'animado' | 'video' | 'json' | 'html' | 'noadmitido' | 'desconocido'
  function detectar(b) {
    if (b.length >= 3 && b[0] === 0xFF && b[1] === 0xD8 && b[2] === 0xFF) return { formato: 'jpg', clase: 'imagen' };
    if (b.length >= 8 && b[0] === 0x89 && ascii(b, 1, 3) === 'PNG') return { formato: 'png', clase: 'imagen' };
    if (b.length >= 12 && ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') {
      var anim = ascii(b, 12, 4) === 'VP8X' && b.length > 20 && (b[20] & 2) !== 0;
      return { formato: anim ? 'webp-anim' : 'webp', clase: anim ? 'animado' : 'imagen' };
    }
    if (b.length >= 12 && ascii(b, 4, 4) === 'ftyp') {
      var marca = ascii(b, 8, 4);
      if (/^(heic|heix|hevc|hevx|mif1|msf1|avif|avis|qt  |3g|M4A|M4B|crx)/.test(marca)) return { formato: marca, clase: 'noadmitido' };
      return { formato: 'mp4', clase: 'video' };
    }
    if (ascii(b, 0, 3) === 'GIF') return { formato: 'gif', clase: 'noadmitido' };
    var i = 0;
    if (b.length >= 3 && b[0] === 0xEF && b[1] === 0xBB && b[2] === 0xBF) i = 3;
    while (i < b.length && (b[i] === 32 || b[i] === 9 || b[i] === 10 || b[i] === 13)) i++;
    if (i >= b.length) return { formato: '', clase: 'desconocido' };
    if (b[i] === 0x7B || b[i] === 0x5B) return { formato: 'json', clase: 'json' };     // { o [
    if (b[i] === 0x3C) return { formato: 'html', clase: 'html' };                        // <
    return { formato: '', clase: 'desconocido' };
  }

  // Ancho y alto de una imagen (o null si no se sabe) para no abrir fotos gigantes en la TV.
  function dimensiones(b, formato) {
    var i;
    if (formato === 'png' && b.length >= 24) return { w: u32(b, 16), h: u32(b, 20) };
    if (formato === 'jpg') {
      i = 2;
      while (i + 9 < b.length) {
        if (b[i] !== 0xFF) return null;
        var m = b[i + 1];
        if (m === 0xFF) { i++; continue; }
        if (m === 0xD8 || m === 0x01 || (m >= 0xD0 && m <= 0xD7)) { i += 2; continue; }
        if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8] };
        i += 2 + ((b[i + 2] << 8) | b[i + 3]);
      }
      return null;
    }
    if ((formato === 'webp' || formato === 'webp-anim') && b.length >= 30) {
      var c = ascii(b, 12, 4);
      if (c === 'VP8X') return { w: 1 + (b[24] | (b[25] << 8) | (b[26] << 16)), h: 1 + (b[27] | (b[28] << 8) | (b[29] << 16)) };
      if (c === 'VP8 ') return { w: (b[26] | (b[27] << 8)) & 0x3fff, h: (b[28] | (b[29] << 8)) & 0x3fff };
      if (c === 'VP8L') return { w: 1 + (b[21] | ((b[22] & 0x3f) << 8)), h: 1 + ((b[22] >> 6) | (b[23] << 2) | ((b[24] & 0x0f) << 10)) };
    }
    return null;
  }

  // ---------- Lectores: la misma validación para un archivo de la TV y para un Blob de la PC ----------
  // lector = { size, leer(pos, n, cb(err, Uint8Array)), texto(cb(err, string)) }
  function lectorBlob(blob) {
    return {
      size: blob.size,
      leer: function (pos, n, cb) {
        var fr = new FileReader();
        fr.onload = function () { cb(null, new Uint8Array(fr.result)); };
        fr.onerror = function () { cb(new Error('lectura')); };
        fr.readAsArrayBuffer(blob.slice(pos, pos + n));
      },
      texto: function (cb) {
        var fr = new FileReader();
        fr.onload = function () { cb(null, String(fr.result)); };
        fr.onerror = function () { cb(new Error('lectura')); };
        fr.readAsText(blob);
      }
    };
  }

  // Un archivo de wgt-private/ por la API de archivos de Tizen.
  function lectorTizen(nombre, cb) {
    try {
      tizen.filesystem.resolve(DIR + '/' + nombre, function (f) {
        var tam = f.fileSize;
        function abrir(fn, codificacion) {
          f.openStream('r', function (s) {
            try { fn(s); } catch (e) { try { s.close(); } catch (x) { /* ya cerrado */ } fn.fallo(e); }
          }, function (e) { fn.fallo(e); }, codificacion);
        }
        cb(null, {
          size: tam,
          leer: function (pos, n, listo) {
            var fn = function (s) { s.position = pos; var a = s.readBytes(n); s.close(); listo(null, new Uint8Array(a)); };
            fn.fallo = function (e) { listo(e || new Error('lectura')); };
            abrir(fn);
          },
          texto: function (listo) {
            var fn = function (s) { var t = s.read(tam); s.close(); listo(null, t); };
            fn.fallo = function (e) { listo(e || new Error('lectura')); };
            abrir(fn, 'UTF-8');
          }
        });
      }, function (e) { cb(e || new Error('sin archivo')); }, 'r');
    } catch (e) { cb(e); }
  }

  // ---------- MP4: ¿H.264 y de un tamaño que la TV reproduce? ----------
  // Se lee la estructura del archivo (cajas ftyp/moov/trak/stsd/avcC) sin crear un <video>: una TV solo
  // decodifica un video a la vez y no debe cortarse el que se está viendo.
  function cajas(b, ini, fin, fn) {
    var p = ini;
    while (p + 8 <= fin) {
      var s = u32(b, p), t = ascii(b, p + 4, 4), c = 8;
      if (s === 1) { s = u32(b, p + 8) * 4294967296 + u32(b, p + 12); c = 16; } else if (s === 0) s = fin - p;
      if (s < c || p + s > fin) break;
      fn(t, p + c, p + s);
      p += s;
    }
  }

  function parsearMoov(b) {
    var r = { error: 'sinVideo' };
    cajas(b, 0, b.length, function (t, i, f) {
      if (t !== 'trak' || !r.error) return;
      var vide = false, entrada = null;
      cajas(b, i, f, function (t2, i2, f2) {
        if (t2 !== 'mdia') return;
        cajas(b, i2, f2, function (t3, i3, f3) {
          if (t3 === 'hdlr') vide = ascii(b, i3 + 8, 4) === 'vide';
          if (t3 !== 'minf') return;
          cajas(b, i3, f3, function (t4, i4, f4) {
            if (t4 !== 'stbl') return;
            cajas(b, i4, f4, function (t5, i5, f5) { if (t5 === 'stsd') entrada = { ini: i5 + 8, fin: f5 }; });
          });
        });
      });
      if (vide && entrada) r = entradaVideo(b, entrada.ini, entrada.fin);
    });
    return r;
  }

  function entradaVideo(b, ini, fin) {
    var t = ascii(b, ini + 4, 4);
    if (t !== 'avc1' && t !== 'avc3') return { error: 'noH264', codec: t };
    var r = { w: (b[ini + 32] << 8) | b[ini + 33], h: (b[ini + 34] << 8) | b[ini + 35] };
    cajas(b, ini + 86, fin, function (t2, i2) {
      if (t2 !== 'avcC') return;
      var hex = function (n) { return (n < 16 ? '0' : '') + n.toString(16); };
      r.codec = 'avc1.' + hex(b[i2 + 1]) + hex(b[i2 + 2]) + hex(b[i2 + 3]);
    });
    if (!r.codec) return { error: 'noH264', codec: t };
    return r;
  }

  function analizarMp4(lector, cb) {
    var pos = 0, pasos = 0;
    (function caja() {
      if (pos >= lector.size || ++pasos > 64) { cb({ error: 'sinMoov' }); return; }
      lector.leer(pos, 16, function (err, h) {
        if (err || h.length < 8) { cb({ error: 'sinMoov' }); return; }
        var s = u32(h, 0), t = ascii(h, 4, 4), cab = 8;
        if (s === 1 && h.length >= 16) { s = u32(h, 8) * 4294967296 + u32(h, 12); cab = 16; } else if (s === 0) s = lector.size - pos;
        if (s < cab) { cb({ error: 'sinMoov' }); return; }
        if (t === 'moov') {
          if (s > 4 * MB) { cb({ error: 'sinMoov' }); return; } // readBytes devuelve un arreglo de números: 4 MB ya pesan bastante
          lector.leer(pos + cab, s - cab, function (e2, m) { cb(e2 ? { error: 'sinMoov' } : parsearMoov(m)); });
          return;
        }
        pos += s;
        caja();
      });
    })();
  }

  // ---------- JSON: animación Lottie o archivo de colección ----------
  function esLottie(o) {
    return !!o && typeof o === 'object' && typeof o.fr === 'number' && typeof o.ip === 'number' && typeof o.op === 'number' &&
      typeof o.w === 'number' && typeof o.h === 'number' && o.layers instanceof Array;
  }
  // Sin imágenes externas: lo que no viene dentro del archivo no se descarga a escondidas.
  function lottieSeguro(o) {
    var a = o.assets instanceof Array ? o.assets : [];
    if (o.w > 4096 || o.h > 4096 || o.layers.length > 300) return false;
    for (var i = 0; i < a.length; i++) {
      if (a[i] && typeof a[i].p === 'string' && !/^data:image\//.test(a[i].p)) return false;
    }
    return true;
  }

  var TIPOS_PISTA = ['photo', 'animated', 'lottie', 'video'];
  // (no `html`: un servidor que contesta una página pasajera —Drive, un cortafuegos— no debe vetar la obra para siempre; ni `tipo` con el
  // archivo vacío: vacio = true)
  var RECHAZOS_DEFINITIVOS = ['tipo', 'noH264', 'videoGrande', 'videoNoSoporta', 'grande', 'pixeles', 'lottie'];
  var UNA_SEMANA = 7 * 24 * 3600000;

  // Archivo de índice (docs/coleccion.md): { format: 'deambient-index', version: 1, title, source, site,
  // collections: [{ url, title, description, orientation, count }] }. Por compatibilidad también se lee la forma
  // provisional que publicó Wallside: format 'deambient-collection' con `collections` y sin `items`.
  function esIndice(o) {
    if (!o || typeof o !== 'object' || !(o.collections instanceof Array)) return false;
    return o.format === 'deambient-index' || (o.format === 'deambient-collection' && !(o.items instanceof Array));
  }
  function leerIndice(o, base) {
    if (!esIndice(o)) return { error: 'indice' };
    var ind = { titulo: txt(o.title), fuente: txt(o.source) || txt(o.provider), sitio: '', colecciones: [] };
    if (typeof o.site === 'string' && /^https:\/\//i.test(o.site.trim()) && o.site.trim().length <= 200) ind.sitio = o.site.trim();
    for (var i = 0; i < o.collections.length && ind.colecciones.length < MAX_INDICE; i++) {
      var e = o.collections[i];
      if (!e || typeof e.url !== 'string') continue;
      var titulo = txt(e.title);
      if (!titulo) continue;
      var u = normalizarUrl(e.url, base);
      if (u.error || u.url.length > MAX_URL_INDICE) continue;
      var n = typeof e.count === 'number' && e.count >= 1 && e.count < 100000 ? Math.floor(e.count) : 0;
      ind.colecciones.push({ url: u.url, titulo: titulo, descripcion: txt(e.description),
        orientacion: /^(landscape|portrait|mixed)$/.test(e.orientation) ? e.orientation : '', n: n });
    }
    return ind.colecciones.length ? ind : { error: 'indice' };
  }

  // Archivo de colección (docs/coleccion.md): { format: 'deambient-collection', version: 1, title, author,
  // license, source, items: [{ url, type, title, author, license, museum, source }] }
  function leerColeccion(o, base) {
    if (!o || typeof o !== 'object' || o.format !== 'deambient-collection' || !(o.items instanceof Array) || !o.items.length) return { error: 'coleccion' };
    var c = { titulo: txt(o.title), autor: txt(o.author), licencia: txt(o.license), fuente: txt(o.source), elementos: [] };
    for (var i = 0; i < o.items.length && c.elementos.length < MAX_ELEMENTOS; i++) {
      var e = o.items[i];
      if (!e || typeof e.url !== 'string') continue;
      var u = normalizarUrl(e.url, base);
      if (u.error) continue;
      c.elementos.push({ url: u.url, titulo: txt(e.title), autor: txt(e.author) || c.autor, licencia: txt(e.license) || c.licencia,
        museo: txt(e.museum), fuente: txt(e.source) || c.fuente, tipo: TIPOS_PISTA.indexOf(e.type) >= 0 ? e.type : '' });
    }
    return c.elementos.length ? c : { error: 'coleccion' };
  }

  // ---------- Validar un archivo ya leíble ----------
  // cb(res): { ok: true, clase: 'foto'|'animado'|'lottie'|'video'|'coleccion'|'indice', formato, w, h, codec, datos? }
  //          { ok: false, error: 'html'|'tipo'|'grande'|'pixeles'|'noH264'|'videoGrande'|'videoNoSoporta'|'lottie'|'coleccion'|'lectura' }
  function validar(lector, cb) {
    if (!lector.size) { cb({ ok: false, error: 'tipo', vacio: true }); return; }
    lector.leer(0, Math.min(65536, lector.size), function (err, b) {
      if (err || !b) { cb({ ok: false, error: 'lectura' }); return; }
      var d = detectar(b);
      if (d.clase === 'html') { cb({ ok: false, error: 'html' }); return; }
      if (d.clase === 'imagen' || d.clase === 'animado') {
        if (lector.size > LIM.imagen) { cb({ ok: false, error: 'grande' }); return; }
        var dim = dimensiones(b, d.formato);
        if (dim && (!dim.w || !dim.h || dim.w * dim.h > MAX_PIXELES)) { cb({ ok: false, error: 'pixeles' }); return; }
        cb({ ok: true, clase: d.clase === 'animado' ? 'animado' : 'foto', formato: d.formato, w: dim && dim.w, h: dim && dim.h,
          alfa: tieneAlfa(b, d.formato) });
        return;
      }
      if (d.clase === 'video') {
        if (lector.size > LIM.video) { cb({ ok: false, error: 'grande' }); return; }
        analizarMp4(lector, function (v) {
          if (v.error) { cb({ ok: false, error: 'noH264' }); return; }
          if (v.w > MAX_VIDEO_W || v.h > MAX_VIDEO_H) { cb({ ok: false, error: 'videoGrande' }); return; }
          var el = document.createElement('video');
          if (el.canPlayType && !el.canPlayType('video/mp4; codecs="' + v.codec + '"')) { cb({ ok: false, error: 'videoNoSoporta' }); return; }
          cb({ ok: true, clase: 'video', formato: 'mp4', w: v.w, h: v.h, codec: v.codec });
        });
        return;
      }
      if (d.clase === 'json') {
        if (lector.size > LIM.lottie) { cb({ ok: false, error: 'grande' }); return; }
        lector.texto(function (e2, texto) {
          var o = null;
          if (!e2) { try { o = JSON.parse(texto); } catch (e) { o = null; } }
          if (esLottie(o)) {
            cb(lottieSeguro(o) ? { ok: true, clase: 'lottie', formato: 'json', w: o.w, h: o.h } : { ok: false, error: 'lottie' });
          } else if (esIndice(o)) {
            cb(lector.size > LIM.coleccion ? { ok: false, error: 'grande' } : { ok: true, clase: 'indice', formato: 'json', datos: o });
          } else if (o && o.format === 'deambient-collection') {
            cb(lector.size > LIM.coleccion ? { ok: false, error: 'grande' } : { ok: true, clase: 'coleccion', formato: 'json', datos: o });
          } else {
            cb({ ok: false, error: 'tipo' });
          }
        });
        return;
      }
      cb({ ok: false, error: 'tipo' });
    });
  }

  // ---------- Reducir las fotos al tamaño de la pantalla ----------
  // Una foto de 5000 px pesa varios MB y la TV solo muestra 1920×1080: al guardarla se escala con canvas al tamaño
  // justo para CUBRIR la pantalla (escala = max(1920/w, 1080/h), nunca se agranda; una vertical conserva su largo) y
  // se guarda como JPEG de calidad 0,88. Se salta: lo que ya cabe, los WebP animados (no son 'foto'), los PNG y WebP
  // con canal alfa (el JPEG lo perdería) y lo que al reducir no pesaría menos. Si algo falla, queda el original.
  var PANTALLA_W = 1920, PANTALLA_H = 1080, CALIDAD_JPEG = 0.88;
  var reducidas = {};   // solo en la PC (el archivo no se guarda): id -> Blob reducido, para poder inspeccionarlo

  function tamanoReducido(w, h) {
    if (!w || !h) return null;
    var e = Math.max(PANTALLA_W / w, PANTALLA_H / h);
    if (e >= 1) return null;
    return { w: Math.max(1, Math.round(w * e)), h: Math.max(1, Math.round(h * e)) };
  }

  // ¿Trae canal alfa (transparencia) según su cabecera? PNG con alfa o paleta, WebP VP8X con alfa, VP8L con alfa.
  function tieneAlfa(b, formato) {
    if (formato === 'png') return b.length > 25 && (b[25] === 3 || b[25] === 4 || b[25] === 6);
    if (formato === 'webp' && b.length > 25) {
      var c = ascii(b, 12, 4);
      if (c === 'VP8X') return (b[20] & 0x10) !== 0;
      if (c === 'VP8L') return ((b[24] >> 4) & 1) === 1;
    }
    return false;
  }

  function dataUrlABlob(u) {
    var bin = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return new Blob([a], { type: 'image/jpeg' });
  }

  // canvas.toBlob (Chromium 50+); si no está o falla, toDataURL.
  function canvasABlob(cv, cb) {
    function porUrl() { try { cb(dataUrlABlob(cv.toDataURL('image/jpeg', CALIDAD_JPEG))); } catch (e) { cb(null); } }
    if (!cv.toBlob) { porUrl(); return; }
    try { cv.toBlob(function (b) { if (b) cb(b); else porUrl(); }, 'image/jpeg', CALIDAD_JPEG); } catch (e) { porUrl(); }
  }

  // Lo que tardó cada paso de la última reducción (la autoprueba lo mide en la TV).
  var tiempos = null;

  // Escala la imagen de src. Entre abrir, escalar y comprimir se cede un momento: lo más que se bloquea la app es lo que
  // tarda el paso más lento y no la suma. cb(null) si no hay que reducirla o no se pudo; cb({ blob, w, h, w0, h0 }).
  // La imagen y el canvas se liberan siempre (ancho/alto 0, src vacío) para que la memoria vuelva.
  function reducirImagen(src, bytes, cb) {
    var img = new Image(), cv = null, hecho = false, vigilante = null, t0 = Date.now();
    function fin(r) {
      if (hecho) return;
      hecho = true;
      clearTimeout(vigilante);
      img.onload = img.onerror = null;
      img.src = '';
      if (cv) { cv.width = 0; cv.height = 0; cv = null; }
      cb(r);
    }
    vigilante = setTimeout(function () { fin(null); }, 60000);
    img.onerror = function () { fin(null); };
    img.onload = function () {
      var w0 = img.naturalWidth, h0 = img.naturalHeight, d = tamanoReducido(w0, h0);
      if (!d) { fin(null); return; }
      var t = tiempos = { abrirMs: 0, escalarMs: 0, comprimirMs: 0, escribirMs: 0 };
      function abierta() {
        t.abrirMs = Date.now() - t0;
        setTimeout(escalar, CEDE_MS);
      }
      function escalar() {
        if (hecho) return;
        var antes = Date.now();
        try {
          cv = document.createElement('canvas');
          cv.width = d.w;
          cv.height = d.h;
          var cx = cv.getContext('2d');
          if ('imageSmoothingQuality' in cx) cx.imageSmoothingQuality = 'high';
          cx.drawImage(img, 0, 0, d.w, d.h);
        } catch (e) { fin(null); return; }
        t.escalarMs = Date.now() - antes;
        setTimeout(comprimir, CEDE_MS);
      }
      function comprimir() {
        if (hecho) return;
        var antes = Date.now();
        canvasABlob(cv, function (blob) {
          t.comprimirMs = Date.now() - antes;
          if (!blob || (bytes && blob.size >= bytes)) { fin(null); return; }
          fin({ blob: blob, w: d.w, h: d.h, w0: w0, h0: h0 });
        });
      }
      // decode() descodifica sin detener la app (donde exista); si no puede, se sigue igual
      if (img.decode) img.decode().then(abierta, abierta); else abierta();
    };
    img.src = src;
  }

  // Escribe un Blob como archivo de wgt-private/ (writeBase64 de Tizen). cb(err)
  function escribirBlob(nombre, blob, cb) {
    var fr = new FileReader();
    fr.onerror = function () { cb(new Error('lectura')); };
    fr.onload = function () {
      var b64 = String(fr.result).slice(String(fr.result).indexOf(',') + 1);
      try {
        tizen.filesystem.resolve(DIR, function (dir) {
          try {
            var f = dir.createFile(nombre);
            f.openStream('w', function (s) {
              try { s.writeBase64(b64); s.close(); cb(null); } catch (e) { try { s.close(); } catch (x) { /* ya cerrado */ } cb(e); }
            }, function (e) { cb(e || new Error('escritura')); });
          } catch (e) { cb(e); }
        }, function (e) { cb(e || new Error('sin carpeta')); }, 'rw');
      } catch (e) { cb(e); }
    };
    fr.readAsDataURL(blob);
  }

  function comprobarArchivo(nombre, cb) {   // cb(existe)
    try {
      tizen.filesystem.resolve(DIR + '/' + nombre, function () { cb(true); }, function () { cb(false); }, 'r');
    } catch (e) { cb(false); }
  }

  // Después de nombrarFinal: reduce la foto ya guardada (TV) o descargada (PC). cb(r): r = null si queda como está, o
  // { nombre, bytes, w, h, formato: 'jpg', antes: { bytes, w, h } }.
  function reducirFoto(v, nombre, yo, cb) {
    if (v.clase !== 'foto' || v.alfa || (v.w && v.h && !tamanoReducido(v.w, v.h))) { cb(null); return; }
    yo.fase = 'reduciendo';
    notificar(true);
    var url = hayTizen ? 'file://' + (v.ruta ? v.ruta.replace(/[^\/]+$/, nombre) : '') : (v.blob ? URL.createObjectURL(v.blob) : '');
    if (!url) { cb(null); return; }
    reducirImagen(url, v.bytes, function (r) {
      if (!hayTizen) { try { URL.revokeObjectURL(url); } catch (e) { /* nada */ } }
      if (!r) { cb(null); return; }
      var res = { nombre: '', bytes: r.blob.size, w: r.w, h: r.h, formato: 'jpg', antes: { bytes: v.bytes, w: r.w0, h: r.h0 } };
      if (!hayTizen) { res.blob = r.blob; cb(res); return; }
      // El reducido se queda con su PROPIO nombre (…-r.jpg), no con el del original: si tuviera la misma dirección file://, el
      // navegador podría seguir sirviendo la imagen grande de su caché (se vio en la 43″: el registro decía 1920×1448 y al abrir
      // el archivo salía 4096×3090). Con otra dirección no hay confusión posible.
      var reducido = 'dl-' + yo.id + '-' + yo.i + '-r.jpg';
      var antes = Date.now();
      escribirBlob(reducido, r.blob, function (err) {
        if (tiempos) tiempos.escribirMs = Date.now() - antes;
        if (err) { borrarArchivo(reducido); cb(null); return; }   // sin poder escribir queda el original
        borrarArchivo(nombre, function () { res.nombre = reducido; cb(res); });
      });
    });
  }

  // ---------- Espacio libre ----------
  // cb(bytes | null): null si la TV no lo informa.
  function espacioLibre(cb) {
    if (!hayTizen || !tizen.systeminfo) { cb(null); return; }
    var hecho = false;
    var fin = function (v) { if (!hecho) { hecho = true; clearTimeout(t); ultimoLibre = v; cb(v); } };
    var t = setTimeout(function () { fin(null); }, 4000);
    try {
      tizen.systeminfo.getPropertyValue('STORAGE', function (s) {
        var libre = null;
        (s.units || []).forEach(function (u) { if (u.type === 'INTERNAL' && typeof u.availableCapacity === 'number') libre = u.availableCapacity; });
        fin(libre);
      }, function () { fin(null); });
    } catch (e) { fin(null); }
  }

  // ---------- Lo descargado ----------
  // Un registro dañado (JSON roto, entradas que no son objetos) no debe impedir que cargue el módulo ni bloquear una descarga:
  // se descarta lo que no sirve. Si algo no servía, no se barren archivos «huérfanos» (podrían ser de esas entradas).
  function leerRegistro(k) {   // { bien, valor }: bien = la clave existe y se interpretó (leer() devuelve el valor por defecto en ambos fallos)
    try { var t = localStorage.getItem(k); return t === null ? { bien: false } : { bien: true, valor: JSON.parse(t) }; } catch (e) { return { bien: false }; }
  }
  var regItems = leerRegistro(CLAVE_ITEMS), regFuentes = leerRegistro(CLAVE_FUENTES);
  var items = regItems.bien ? regItems.valor : [];
  var registroBien = regItems.bien && regFuentes.bien && items instanceof Array;
  if (!(items instanceof Array)) items = [];
  var itemsValidos = items.filter(function (x) { return x && typeof x === 'object' && typeof x.id === 'string' && typeof x.uri === 'string'; });
  if (itemsValidos.length !== items.length) registroBien = false;
  items = itemsValidos;
  var fuentes = regFuentes.bien ? regFuentes.valor : [];
  if (!(fuentes instanceof Array)) { fuentes = []; registroBien = false; }
  var fuentesValidas = fuentes.filter(function (f) { return f && typeof f === 'object' && typeof f.id === 'string' && typeof f.url === 'string'; });
  if (fuentesValidas.length !== fuentes.length) registroBien = false;
  fuentes = fuentesValidas;
  var favoritas = leer(CLAVE_FAV, {});
  if (!favoritas || typeof favoritas !== 'object' || favoritas instanceof Array) favoritas = {};
  var oyentes = [];
  var porBorrar = [];   // archivos de lo quitado: se borran solo cuando el registro ya quedó guardado
  var renovaciones = [];

  // Guarda el registro y, solo si se pudo (puede faltar cuota), borra los archivos de lo que se quitó.
  function guardarTodo() {
    var bien = guardar(CLAVE_ITEMS, items);
    bien = guardar(CLAVE_FUENTES, fuentes) && bien;
    bien = guardar(CLAVE_FAV, favoritas) && bien;
    if (bien && porBorrar.length) { var l = porBorrar; porBorrar = []; l.forEach(function (n) { borrarArchivo(n); }); }
    return bien;
  }
  function avisar() { oyentes.forEach(function (f) { try { f(); } catch (e) { /* un oyente no rompe a los demás */ } }); }

  function borrarArchivo(nombre, listo) {
    if (!hayTizen || !nombre) { if (listo) listo(); return; }
    try {
      tizen.filesystem.deleteFile(DIR + '/' + nombre, function () { if (listo) listo(); }, function () { if (listo) listo(); });
    } catch (e) { if (listo) listo(); }
  }

  function buscar(id) {
    for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i];
    return null;
  }

  // Cuándo se creó un archivo dl-<id>-…: el id empieza por la hora en base 36 (8 caracteres). 0 si no se sabe.
  function marcaDeNombre(nombre) {
    var m = /^dl-([0-9a-z]{8})/.exec(nombre), t = m ? parseInt(m[1], 36) : 0;
    return t > 1.5e12 ? t : 0;
  }
  var UN_DIA = 24 * 3600000;
  // Un apagón entre «descargado» y «registrado» deja archivos dl-* que nadie ve ni puede borrar: al arrancar se borran los que
  // no están en el registro Y tienen más de un día (un corte puede perder la última escritura del registro; así ese margen no
  // los alcanza). Solo si el registro se leyó entero (con la clave ausente, rota o dañada no se borra nada), si no está vacío
  // teniendo archivos (señal de que se perdió) y sin descarga en curso.
  function barrerHuerfanos() {
    if (!hayTizen || !registroBien || !tizen.filesystem) return;
    if (trabajo) { setTimeout(barrerHuerfanos, 60000); return; }
    try {
      tizen.filesystem.resolve(DIR, function (dir) {
        if (!dir.listFiles) return;
        dir.listFiles(function (lista) {
          if (trabajo) return;
          var usados = {}, ahora = Date.now();
          var propios = lista.filter(function (f) { return f && !f.isDirectory && /^dl-/.test(f.name); });
          if (!items.length && propios.length) return;   // registro vacío con archivos de la app: algo se perdió, no se barre
          items.forEach(function (x) {
            if (x.nombre) usados[x.nombre] = 1;
            usados[String(x.uri).replace(/^.*\//, '')] = 1;   // (si una obra perdió solo el campo `nombre`, su archivo no es huérfano)
          });
          porBorrar.forEach(function (n) { usados[n] = 1; });
          // Lo que use un ambiente o álbum no se borra aunque el registro ya no lo conozca
          var enUso = albumesAhora();
          if (enUso === null) return;
          for (var u in enUso) usados[String(u).replace(/^.*\//, '')] = 1;
          propios.forEach(function (f) {
            var t = marcaDeNombre(f.name);
            if (usados[f.name] || !t || ahora - t < UN_DIA) return;
            borrarArchivo(f.name);
          });
        }, function () { /* sin permiso: no pasa nada */ });
      }, function () { /* sin carpeta */ }, 'rw');
    } catch (e) { /* nada */ }
  }
  setTimeout(barrerHuerfanos, 20000);

  function fuentePorId(id) {
    for (var i = 0; i < fuentes.length; i++) if (fuentes[i].id === id) return fuentes[i];
    return null;
  }
  function fuentePorUrl(url) {
    for (var i = 0; i < fuentes.length; i++) if (fuentes[i].url === url) return fuentes[i];
    return null;
  }
  // Las direcciones recordadas son 20 como mucho, pero una rotativa nunca se descarta sola.
  function recortarFuentes() {
    var otras = 0;
    fuentes = fuentes.filter(function (f) { return f.rot ? true : ++otras <= 20; });
  }
  // La caché rotativa de una dirección: se arregla lo que se pueda y, si no sirve, se quita solo `rot` (la dirección y las obras se quedan).
  function normalizarRot(rot) {
    if (!rot || typeof rot !== 'object' || OBRAS_ROTATIVA.indexOf(rot.n) < 0 || !(rot.lista instanceof Array)) return false;
    rot.lista = rot.lista.filter(function (e) { return e && typeof e === 'object' && typeof e.url === 'string'; });
    if (!rot.lista.length) return false;
    var largo = rot.lista.length;
    var ordenBien = rot.orden instanceof Array && rot.orden.every(function (k) { return typeof k === 'number' && k >= 0 && k < largo && k === Math.floor(k); });
    if (!ordenBien) { rot.orden = []; rot.pos = 0; nuevoOrden(rot); }
    if (typeof rot.pos !== 'number' || !(rot.pos >= 0)) rot.pos = 0;
    ['ultima', 'proxima', 'fallos', 'vuelta', 'malVaciado'].forEach(function (k) { if (typeof rot[k] !== 'number' || !isFinite(rot[k])) rot[k] = 0; });
    if (!rot.mal || typeof rot.mal !== 'object') rot.mal = {};
    return true;
  }
  fuentes.forEach(function (f) {
    if (f.rot && !normalizarRot(f.rot)) delete f.rot;
    var ind = f.indice;
    if (ind) {
      if (typeof ind !== 'object' || !(ind.colecciones instanceof Array)) { delete f.indice; return; }
      ind.colecciones = ind.colecciones.filter(function (c) { return c && typeof c.url === 'string' && typeof c.titulo === 'string'; });
      if (!ind.colecciones.length) delete f.indice;
      else { ind.fuente = typeof ind.fuente === 'string' ? ind.fuente : ''; ind.sitio = typeof ind.sitio === 'string' ? ind.sitio : ''; }
    }
  });
  // Una obra rotativa que ya no tiene colección que la renueve pasa a ser una descarga normal.
  items.forEach(function (x) {
    if (!x.rotativa) return;
    var f = fuentePorId(x.fuente);
    if (!f || !f.rot) x.rotativa = false;
  });

  function quitar(id, conArchivo) {
    var it = buscar(id);
    if (!it) return;
    items = items.filter(function (x) { return x.id !== id; });
    delete favoritas[it.uri];
    delete reducidas[id];
    if (conArchivo !== false && it.nombre) porBorrar.push(it.nombre);
  }

  function bytesTotales() {
    var n = 0;
    items.forEach(function (x) { n += x.bytes || 0; });
    return n;
  }

  // ---------- Trabajo en curso ----------
  // Una sola descarga a la vez (una TV con poca memoria y espacio no debe hacer varias).
  var trabajo = null;
  var resultado = null;   // lo último que pasó: { ok, n, fallos, error, fecha }
  var ultimoAviso = 0;
  var pendiente = null;   // descarga pedida mientras una renovación en segundo plano cedía el paso
  var pendienteRenovar = null;   // «Renovar ahora» de una colección mientras corría la renovación (silenciosa) de otra
  var conector = null;    // { albumes(): { uri: 1 }, enPantalla(): uri, ocupada(): bool, fallo(f) } lo pone main.js (álbumes, obra que se ve, videos, diagnóstico)

  // Dirección y motivo de cada fallo, también los de una renovación en segundo plano (que no avisa en pantalla).
  function anotarFallo(que, url, error, t) {
    if (!error || error.error === 'cancelada' || !conector || !conector.fallo) return;
    try { conector.fallo({ que: que, uri: url, motivo: error.error + (error.detalle ? ' (' + error.detalle + ')' : ''), segundoPlano: !!(t && t.silencioso) }); } catch (e) { /* solo diagnóstico */ }
  }

  function notificar(forzar) {
    var ahora = Date.now();
    if (!forzar && ahora - ultimoAviso < 250) return;
    ultimoAviso = ahora;
    avisar();
  }

  function pctTotal() {
    if (!trabajo) return 0;
    if (trabajo.n <= 1) return trabajo.pct;
    return Math.min(100, Math.floor(((trabajo.i + trabajo.pct / 100) / trabajo.n) * 100));
  }

  function limpiarTemp(t) {
    if (t && t.nombre) borrarArchivo(t.nombre);
  }

  // Descarga una dirección a un archivo temporal y lo valida. cb(err, { clase, ... , nombre | blob })
  function descargarArchivo(url, cb) {
    var yo = trabajo, hecho = false;
    function fin(err, res) {
      if (hecho) return;
      hecho = true;
      yo.cancelarActual = null;
      anotarFallo('descarga', url, err, yo);
      cb(err, res);
    }
    if (!hayTizen) { descargarEnPc(url, yo, fin); return; }
    espacioLibre(function (libre) {
      if (yo !== trabajo) return;
      yo.libre = libre;
      var cupoLibre = libre === null ? Math.max(0, CUPO_SIN_DATOS - bytesTotales()) : libre - RESERVA;
      if (cupoLibre < 1 * MB) { fin({ error: 'espacio', necesita: 1 * MB, libre: libre === null ? cupoLibre : libre }); return; }
      sondear(url, function (sonda) {
        if (yo !== trabajo || hecho) return;
        if (yo.cancelando) { fin({ error: 'cancelada' }); return; }
        if (sonda && sonda.clase === 'html') { fin({ error: 'html' }); return; }
        if (sonda && (sonda.clase === 'noadmitido' || sonda.clase === 'desconocido')) { fin({ error: 'tipo' }); return; }
        if (yo.soloFotos && sonda && sonda.clase !== 'imagen') { fin({ error: 'tipo' }); return; }   // la caché rotativa no baja videos
        bajarConTizen(url, yo, cupoLibre, libre, sonda, fin);
      });
    });
  }

  // Pide solo el comienzo del archivo (mejor esfuerzo: sin CORS se omite) para detectar a tiempo lo que no sirve.
  function sondear(url, listo) {
    var xhr, hecho = false;
    function fin(r) { if (!hecho) { hecho = true; clearTimeout(t); listo(r); } }
    var t = setTimeout(function () { try { xhr.abort(); } catch (e) { /* nada */ } fin(null); }, 8000);
    try {
      xhr = new XMLHttpRequest();
      xhr.open('GET', url);
      xhr.setRequestHeader('Range', 'bytes=0-65535');
      xhr.overrideMimeType('text/plain; charset=x-user-defined');
      var leido = function () {
        var s = xhr.responseText || '', n = Math.min(s.length, 4096), b = new Uint8Array(n);
        for (var i = 0; i < n; i++) b[i] = s.charCodeAt(i) & 0xFF;
        var d = detectar(b);
        var m = /\/(\d+)$/.exec(xhr.getResponseHeader('Content-Range') || '');
        d.total = m ? Number(m[1]) : (Number(xhr.getResponseHeader('Content-Length')) || 0);
        return d;
      };
      xhr.onprogress = function () {
        if (xhr.responseText && xhr.responseText.length >= 4096) { var d = leido(); try { xhr.abort(); } catch (e) { /* nada */ } fin(d); }
      };
      xhr.onload = function () { fin(xhr.status < 400 && xhr.responseText ? leido() : null); };
      xhr.onerror = xhr.ontimeout = xhr.onabort = function () { fin(null); };
      xhr.send();
    } catch (e) { fin(null); }
  }

  function bajarConTizen(url, yo, cupo, libre, sonda, fin) {
    var ext = extDeUrl(url);
    var nombre = 'dl-' + yo.id + '-' + yo.i + '.' + ext;
    var descargaId = null, ultimoProgreso = Date.now(), vigilante = null, cancelacion = null;
    yo.nombre = nombre;
    yo.fase = 'descargando';
    yo.pct = 0;
    notificar(true);
    function cerrar(err, res) {
      clearInterval(vigilante);
      fin(err, res);
    }
    function parar(causa) {   // causa: lo que se informa cuando llegue oncanceled
      cancelacion = causa;
      try { tizen.download.cancel(descargaId); } catch (e) { cerrar({ error: causa.error }); limpiarTemp(yo); }
    }
    yo.cancelarActual = function () { if (descargaId !== null) parar({ error: 'cancelada' }); };
    if (sonda && sonda.total) {
      if (sonda.total > cupo) { cerrar({ error: 'espacio', necesita: sonda.total, libre: libre === null ? cupo : libre }); return; }
      if (sonda.total > (sonda.clase === 'video' ? LIM.video : sonda.clase === 'json' ? LIM.lottie : LIM.imagen)) { cerrar({ error: 'grande', bytes: sonda.total }); return; }
    }
    try {
      borrarArchivo(nombre);
      var pedido = new tizen.DownloadRequest(url, DIR, nombre, 'ALL');
      descargaId = tizen.download.start(pedido, {
        onprogress: function (id, recibido, total) {
          ultimoProgreso = Date.now();
          if (cancelacion) return;
          if (total && total > cupo) { parar({ error: 'espacio', necesita: total, libre: libre === null ? cupo : libre }); return; }
          if (total && total > (yo.soloFotos ? LIM.imagen : LIM.video)) { parar({ error: 'grande', bytes: total }); return; }
          if (recibido > cupo) { parar({ error: 'espacio', necesita: recibido, libre: libre === null ? cupo : libre }); return; }
          yo.bytes = total || 0;
          var p = total ? Math.min(99, Math.floor(recibido * 100 / total)) : 0;
          if (p !== yo.pct) { yo.pct = p; notificar(false); }
        },
        oncompleted: function (id, ruta) {
          if (cancelacion) { limpiarTemp(yo); cerrar(cancelacion); return; }
          clearInterval(vigilante);
          yo.fase = 'validando';
          yo.pct = 100;
          notificar(true);
          lectorTizen(nombre, function (err, lector) {
            if (err) { limpiarTemp(yo); fin({ error: 'guardar' }); return; }
            validar(lector, function (v) {
              if (!v.ok) { limpiarTemp(yo); fin({ error: v.error, vacio: v.vacio }); return; }
              v.nombre = nombre;
              v.bytes = lector.size;
              v.ruta = ruta;
              fin(null, v);
            });
          });
        },
        onfailed: function (id, e) {
          limpiarTemp(yo);
          cerrar(cancelacion || { error: 'red', detalle: e && (e.name || e.message) });
        },
        oncanceled: function () {
          limpiarTemp(yo);
          cerrar(cancelacion || { error: 'cancelada' });
        }
      });
      vigilante = setInterval(function () {
        if (!cancelacion && Date.now() - ultimoProgreso > SIN_PROGRESO_MS) parar({ error: 'red', detalle: 'sin avance' });
      }, 5000);
    } catch (e) { limpiarTemp(yo); cerrar({ error: 'red', detalle: e && (e.name || e.message) }); }
  }

  // En la PC (sin Tizen): XHR a Blob. Se valida igual; el archivo no se guarda (se usa la dirección).
  function descargarEnPc(url, yo, fin) {
    var xhr = new XMLHttpRequest();
    yo.fase = 'descargando';
    yo.pct = 0;
    notificar(true);
    xhr.open('GET', url);
    xhr.responseType = 'blob';
    xhr.timeout = 120000;
    var causa = null;
    yo.cancelarActual = function () { causa = 'cancelada'; try { xhr.abort(); } catch (e) { /* nada */ } };
    xhr.onprogress = function (ev) {
      if (ev.loaded > (yo.soloFotos ? LIM.imagen : LIM.video)) { causa = 'grande'; xhr.abort(); return; }
      var p = ev.lengthComputable ? Math.min(99, Math.floor(ev.loaded * 100 / ev.total)) : 0;
      if (p !== yo.pct) { yo.pct = p; notificar(false); }
    };
    xhr.onload = function () {
      if (xhr.status !== 200 || !xhr.response) { fin({ error: 'red', detalle: 'HTTP ' + xhr.status }); return; }
      yo.fase = 'validando';
      yo.pct = 100;
      notificar(true);
      var lector = lectorBlob(xhr.response);
      validar(lector, function (v) {
        if (!v.ok) { fin({ error: v.error, vacio: v.vacio }); return; }
        v.bytes = lector.size;
        v.ruta = '';
        if (v.clase === 'foto') v.blob = xhr.response;   // para reducirla (solo en la PC; no se guarda)
        fin(null, v);
      });
    };
    xhr.onerror = xhr.ontimeout = function () { fin({ error: 'red', detalle: 'sin respuesta' }); };
    xhr.onabort = function () { fin({ error: causa || 'cancelada', bytes: 0 }); };
    xhr.send();
  }

  // Deja el archivo con la extensión que le corresponde por lo que es (una dirección de Drive no la trae).
  function nombrarFinal(v, yo, listo) {
    var ext = v.clase === 'lottie' ? 'json' : v.formato === 'webp-anim' ? 'webp' : v.formato;
    var final = 'dl-' + yo.id + '-' + yo.i + '.' + ext;
    if (!hayTizen || final === v.nombre) { listo(null, v.nombre || final); return; }
    try {
      tizen.filesystem.resolve(DIR, function (dir) {
        dir.moveTo(DIR + '/' + v.nombre, DIR + '/' + final, true,
          function () { listo(null, final); },
          function () { listo(v.clase === 'video' ? new Error('renombrar') : null, v.nombre); });
      }, function () { listo(v.clase === 'video' ? new Error('renombrar') : null, v.nombre); }, 'rw');
    } catch (e) { listo(v.clase === 'video' ? e : null, v.nombre); }
  }

  var CLASE_DE = { foto: 'foto', animado: 'animado', lottie: 'lottie', video: 'video' };

  // Registra un archivo ya validado. meta: { url, titulo, autor, licencia, museo, procedencia, fuente (id), rotativa }
  function registrar(v, meta, yo, cb) {
    nombrarFinal(v, yo, function (err, nombre0) {
      if (err) { borrarArchivo(v.nombre); cb({ error: 'guardar' }); return; }
      reducirFoto(v, nombre0, yo, function (red) {
        var nombre = red ? red.nombre : nombre0;
        if (yo.anulado) { borrarArchivo(nombre); cb({ error: 'cancelada' }); return; }   // la persona borró o dejó de rotar mientras tanto
        // La misma dirección descargada otra vez reemplaza a la anterior.
        var reemplazadas = items.filter(function (x) { return x.url === meta.url; });
        var eranFavoritas = reemplazadas.filter(function (x) { return !!favoritas[x.uri]; });
        reemplazadas.forEach(function (x) { quitar(x.id); });
        var it = {
          id: yo.id + '-' + yo.i, clase: CLASE_DE[v.clase], formato: red ? red.formato : v.formato, url: meta.url, nombre: hayTizen ? nombre : '',
          ruta: v.ruta || '', uri: hayTizen ? 'file://' + (v.ruta ? v.ruta.replace(/[^\/]+$/, nombre) : '') : meta.url,
          titulo: meta.titulo || nombreDeUrl(meta.url), autor: meta.autor || '', licencia: meta.licencia || '', museo: meta.museo || '',
          procedencia: meta.procedencia || hostDe(meta.url), bytes: red ? red.bytes : (v.bytes || 0),
          w: red ? red.w : (v.w || 0), h: red ? red.h : (v.h || 0), fecha: Date.now(), fuente: meta.fuente
        };
        if (meta.rotativa && v.clase === 'foto') it.rotativa = true;   // solo las fotos rotan
        if (red) {
          it.antes = red.antes;   // tamaño original: se muestra «antes → después»
          if (!hayTizen) reducidas[it.id] = red.blob;
        }
        delete v.blob;
        items.push(it);
        // La obra que se baja de nuevo (su archivo se había perdido) hereda la ★ y su lugar en los álbumes.
        if (eranFavoritas.length) favoritas[it.uri] = 1;
        reemplazadas.forEach(function (x) {
          try { if (conector && conector.reemplazar) conector.reemplazar(x.uri, it); } catch (e) { /* un álbum que no se pueda actualizar no impide guardar */ }
        });
        guardarTodo();
        cb(null, it);
      });
    });
  }

  // ---------- Entradas públicas de descarga ----------
  function terminar(res) {
    var t = trabajo;
    trabajo = null;
    if (t && t.rotativa) {
      anotarFallo('caché rotativa', t.url, res.error, t);
      renovaciones.push({ t: new Date().toISOString(), ok: !!res.ok, obras: res.n || 0, fallos: res.fallos || 0 });
      if (renovaciones.length > 20) renovaciones.shift();
    }
    if (!(t && t.silencioso)) resultado = res;   // una renovación en segundo plano no deja mensaje
    res.fecha = Date.now();
    res.url = t ? t.url : '';
    res.fuenteId = t ? t.fuenteId : '';
    res.clases = [];
    res.reducidas = { n: 0, antes: 0, despues: 0 };   // fotos reducidas al guardarse: bytes antes → después
    if (t) t.nuevos.forEach(function (x) {
      if (res.clases.indexOf(x.clase) < 0) res.clases.push(x.clase);
      if (x.antes) { res.reducidas.n++; res.reducidas.antes += x.antes.bytes; res.reducidas.despues += x.bytes; }
    });
    if (t) (t.adoptados || []).forEach(function (x) { if (res.clases.indexOf(x.clase) < 0) res.clases.push(x.clase); });
    if (t && t.anulado) { /* se borró o se dejó de rotar mientras trabajaba: no se recuerda nada */ }
    else if (t && t.indice && res.ok) { res.indice = t.indice.colecciones.length; recordarFuente(t, res); }
    else if (t && t.rotativa) finalizarRotativa(t, res);
    else if (res.ok && res.n && t) {
      if (t.dejarRotar && !t.cancelando) quitarRotacion(t.dejarRotar);   // «guardar todo» de una colección que rotaba: pasa a ser fija
      recordarFuente(t, res);
    }
    // Si «guardar todo» de una colección que rotaba se cancela o falla, sigue rotando: lo que llegó entra en la rotación (y sale
    // lo más antiguo hasta quedar en N), en vez de quedar fijo y sumar de más.
    if (t && t.dejarRotar && !t.anulado && (t.cancelando || !(res.ok && res.n))) {
      var fr = fuentePorId(t.dejarRotar);
      if (fr && fr.rot) {
        (t.eranRotativas || []).forEach(function (x) { x.rotativa = true; });
        t.nuevos.forEach(function (x) { if (x.clase === 'foto') x.rotativa = true; });
        podarRotativa(fr.id, fr.rot, null, t);
      }
    }
    guardarTodo();
    notificar(true);
    if (t && t.cb) { try { t.cb(res); } catch (e) { /* el que llama no rompe la descarga */ } }
    if (t && t.rotativa) { podarPorCupo(t); if (t.silencioso) setTimeout(vigilar, 5000); }
    if (pendienteRenovar) {
      var q = pendienteRenovar;
      setTimeout(function () {
        if (pendienteRenovar !== q) return;
        pendienteRenovar = null;
        var e = renovar(q.id, q.op, q.cb);
        if (e && q.cb) { try { q.cb({ ok: false, n: 0, fallos: 1, error: e }); } catch (x) { /* nada */ } }
      }, 0);
    }
    if (pendiente) {
      var p = pendiente;
      setTimeout(function () { if (pendiente !== p) return; pendiente = null; iniciar(p.texto, p.op); }, 0);   // (si entre tanto se canceló, ya no está)
    }
  }

  function recordarFuente(t, res) {
    fuentes = fuentes.filter(function (f) { return f.url !== t.url; });
    var f = { id: t.fuenteId, url: t.url, titulo: t.titulo || nombreDeUrl(t.url), n: res.n, fecha: Date.now() };
    if (t.indice) { f.tipo = 'indice'; f.n = t.indice.colecciones.length; f.indice = t.indice; }
    fuentes.unshift(f);
    recortarFuentes();
  }

  function nuevoTrabajo(url) {
    var id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
    return { id: id, fuenteId: id, url: url, titulo: '', i: 0, n: 1, pct: 0, fase: 'conectando', nombre: '', cancelando: false,
      actual: '', cancelarActual: null, nuevos: [] };
  }

  // Trabaja una lista de elementos { url, titulo, autor, licencia } de una colección, uno tras otro. objetivo: se detiene
  // al guardar tantos (la caché rotativa recibe candidatos de más por si alguno falla).
  function procesarElementos(elementos, t, cab, objetivo) {
    t.n = objetivo ? Math.min(objetivo, elementos.length) : elementos.length;
    t.soloFotos = !!t.rotativa;
    t.adoptados = t.adoptados || [];
    var ok = 0, fallos = 0, primerError = null, redSeguidos = 0;
    // En una renovación en segundo plano las fotos van separadas unos segundos: bajarlas y reducirlas seguidas daba
    // tirones en la TV. Lo que pide la persona (también «Renovar ahora») no espera.
    function seguir(i) {
      if (!t.silencioso || i >= elementos.length || (objetivo && ok >= objetivo)) { siguiente(i); return; }
      var hasta = Date.now() + LIM.pausaSilenciosaMs;
      (function aguardar() {
        if (trabajo !== t) return;
        if (t.cancelando || !t.silencioso || Date.now() >= hasta) { siguiente(i); return; }
        setTimeout(aguardar, 250);
      })();
    }
    function siguiente(i) {
      if (trabajo !== t) return;
      if (t.cancelando || i >= elementos.length || (objetivo && ok >= objetivo) || (t.silencioso && !ok && redSeguidos >= 2)) {
        var res = { ok: ok > 0 && !t.cancelando, n: ok, fallos: fallos,
          error: t.cancelando ? { error: 'cancelada' } : (ok ? null : (primerError || { error: t.rotativa ? 'sinFotos' : 'coleccion' })) };
        t.consumidos = Math.min(i, elementos.length);
        terminar(res);
        return;
      }
      t.i = i; t.pct = 0; t.fase = 'conectando'; t.actual = elementos[i].titulo || nombreDeUrl(elementos[i].url);
      notificar(true);
      // Lo que ya está en la TV no se baja otra vez: volver a bajarlo cambiaría su dirección de archivo y se perderían su ★ y su
      // lugar en los álbumes. Se adopta: pasa a ser de esta colección (y, si la colección es rotativa, rota; si no, queda fija).
      var previo = itemPorUrl(elementos[i].url);
      if (previo && (!t.rotativa || previo.clase === 'foto')) {
        // Si la obra ya es de otra dirección que sigue viva, sigue siéndolo (si no, «Borrar lo descargado» de esta se llevaría las de aquella).
        if (!fuentePorId(previo.fuente)) previo.fuente = t.fuenteId;
        if (previo.rotativa && !t.rotativa) (t.eranRotativas = t.eranRotativas || []).push(previo);   // por si se cancela: vuelven a rotar
        if (t.rotativa) previo.rotativa = true; else delete previo.rotativa;
        t.adoptados.push(previo);
        ok++;
        avisar();
        siguiente(i + 1);
        return;
      }
      descargarArchivo(elementos[i].url, function (err, v) {
        if (trabajo !== t) return;
        if (err) {
          if (err.error === 'cancelada') { t.cancelando = true; }
          else {
            fallos++; redSeguidos = err.error === 'red' ? redSeguidos + 1 : 0; if (!primerError) primerError = err;
            // Lo que se rechaza por lo que ES (no por la red ni el espacio) no se vuelve a pedir en cada renovación.
            if (t.rotativa && t.rot && RECHAZOS_DEFINITIVOS.indexOf(err.error) >= 0 && !err.vacio) { t.rot.mal = t.rot.mal || {}; t.rot.mal[elementos[i].url] = 1; }
          }
          // Sin espacio no tiene sentido seguir con el resto.
          if (err.error === 'espacio') { terminar({ ok: ok > 0, n: ok, fallos: fallos, error: err }); return; }
          siguiente(i + 1);
          return;
        }
        if (t.cancelando) { limpiarTemp(t); siguiente(i + 1); return; }
        if (v.clase === 'coleccion' || v.clase === 'indice') { limpiarTemp(t); fallos++; if (!primerError) primerError = { error: 'coleccion' }; siguiente(i + 1); return; }
        redSeguidos = 0;
        var e = elementos[i];
        // I1: en una colección rotativa solo rotan fotos (`type` es opcional: un video sin `type` no debe quedarse fijo y sin contar).
        if (t.rotativa && v.clase !== 'foto') {
          limpiarTemp(t); fallos++; if (!primerError) primerError = { error: 'tipo' };
          if (t.rot) { t.rot.mal = t.rot.mal || {}; t.rot.mal[e.url] = 1; }
          siguiente(i + 1);
          return;
        }
        registrar(v, { url: e.url, titulo: e.titulo, autor: e.autor, licencia: e.licencia, museo: e.museo, procedencia: e.fuente, fuente: t.fuenteId,
          rotativa: !!t.rotativa }, t, function (err2, it) {
          if (trabajo !== t) return;
          if (err2) { fallos++; if (!primerError) primerError = err2; } else { ok++; t.nuevos.push(it); if (t.rotativa) podarRotativa(t.fuenteId, t.rot, it.id, t); }
          avisar();
          seguir(i + 1);
        });
      });
    }
    siguiente(0);
  }

  // Empieza una descarga desde lo que escribió la persona. Devuelve null o { error } si no pudo empezar.
  // op (opcional): { rotativa: n } guarda solo n obras de la colección y las renueva a diario (ver «Caché rotativa»);
  // { desdeIndice: true } la dirección salió de un índice: si resulta ser otro índice, se rechaza.
  function iniciar(texto, op) {
    op = op || {};
    if (trabajo) {
      // Una renovación en segundo plano cede el paso: la descarga que pidió la persona empieza al terminar la obra en curso.
      if (trabajo.silencioso) { pendiente = { texto: texto, op: op }; cancelarTrabajo(); return null; }
      return { error: 'ocupado' };
    }
    var u = normalizarUrl(texto);
    if (u.error) { resultado = { ok: false, error: { error: u.error }, fecha: Date.now(), url: '' }; notificar(true); return { error: u.error }; }
    var previa = fuentePorUrl(u.url);
    if (op.rotativa && !(previa && previa.rot) && rotativas().length >= MAX_ROTATIVAS) {
      resultado = { ok: false, error: { error: 'maxRotativas' }, fecha: Date.now(), url: u.url }; notificar(true); return { error: 'maxRotativas' };
    }
    // Una dirección directa cuya obra ya está en la TV se da por guardada: volver a bajarla le cambiaría el archivo y perdería su ★
    // y su lugar en los álbumes.
    var yaEsta = op.rotativa ? null : itemPorUrl(u.url);
    if (yaEsta && (!hayTizen || !yaEsta.nombre)) {
      resultado = { ok: true, n: 1, fallos: 0, error: null, fecha: Date.now(), url: u.url, fuenteId: yaEsta.fuente, clases: [yaEsta.clase], yaEstaba: true,
        reducidas: { n: 0, antes: 0, despues: 0 } };
      notificar(true);
      return null;
    }
    var t = trabajo = nuevoTrabajo(u.url);
    t.via = u.via;
    if (typeof op.borrarMax === 'number') t.borrarMax = op.borrarMax;   // lo que la persona confirmó que se borraría al pasar a rotativa
    // «Guardar todo» de una dirección ya recordada conserva su identidad (sus obras siguen siendo suyas). Si rotaba, deja de
    // rotar solo cuando la descarga salga bien: una descarga fallida no debe cambiar nada.
    if (!op.rotativa && previa) { t.fuenteId = previa.id; if (previa.rot) t.dejarRotar = previa.id; }
    resultado = null;
    notificar(true);
    var arrancar = function () { descargarArchivo(u.url, function (err, v) {
      if (trabajo !== t) return;
      if (err) { terminar({ ok: false, n: 0, fallos: 1, error: err }); return; }
      if (t.cancelando) { limpiarTemp(t); terminar({ ok: false, n: 0, fallos: 0, error: { error: 'cancelada' } }); return; }
      if (v.clase === 'indice') {
        limpiarTemp(t);
        if (op.desdeIndice || op.rotativa) { terminar({ ok: false, n: 0, fallos: 1, error: { error: 'indiceEnIndice' } }); return; }
        var ind = leerIndice(v.datos, u.url);
        if (ind.error) { terminar({ ok: false, n: 0, fallos: 1, error: { error: ind.error } }); return; }
        t.titulo = ind.titulo;
        t.indice = ind;
        t.n = 0;
        terminar({ ok: true, n: 0, fallos: 0, error: null });   // un índice no descarga nada: solo muestra su lista
        return;
      }
      if (v.clase === 'coleccion') {
        limpiarTemp(t);
        var c = leerColeccion(v.datos, u.url);
        if (c.error) { terminar({ ok: false, n: 0, fallos: 1, error: { error: c.error } }); return; }
        t.titulo = c.titulo;
        if (op.rotativa) { empezarRotativa(t, c, op.rotativa, previa); return; }
        procesarElementos(c.elementos, t, c);
        return;
      }
      t.n = 1;
      registrar(v, { url: u.url, procedencia: hostDe(u.url), fuente: t.fuenteId }, t, function (err2, it) {
        if (trabajo !== t) return;
        if (err2) { terminar({ ok: false, n: 0, fallos: 1, error: err2 }); return; }
        t.nuevos.push(it);
        t.titulo = it.titulo;
        terminar({ ok: true, n: 1, fallos: 0, error: null });
      });
    }); };
    if (yaEsta) {
      // Ya estaba registrada: si su archivo sigue ahí se da por guardada; si se perdió, se baja de nuevo (y la ★ y el álbum pasan al nuevo)
      comprobarArchivo(yaEsta.nombre, function (existe) {
        if (trabajo !== t) return;
        if (existe) { t.adoptados = [yaEsta]; t.titulo = yaEsta.titulo; terminar({ ok: true, n: 1, fallos: 0, error: null, yaEstaba: true }); } else arrancar();
      });
    } else arrancar();
    return null;
  }

  // Para la autoprueba y las pruebas: una colección ya leída (sin descargar el archivo .json).
  function importarColeccion(obj, base) {
    if (trabajo) return { error: 'ocupado' };
    var c = leerColeccion(obj, base || 'https://localhost/');
    if (c.error) return { error: c.error };
    var t = trabajo = nuevoTrabajo(base || 'coleccion:' + (c.titulo || 'sin-titulo'));
    t.titulo = c.titulo;
    resultado = null;
    procesarElementos(c.elementos, t, c);
    return null;
  }

  function cancelarTrabajo() {
    if (!trabajo) return;
    trabajo.cancelando = true;
    if (trabajo.cancelarActual) trabajo.cancelarActual();
  }
  // Cancelar también anula la descarga que esperaba a que cediera una renovación.
  function cancelar() { pendiente = null; pendienteRenovar = null; cancelarTrabajo(); }
  // Lo que la persona borra, olvida o deja de rotar no puede reaparecer porque una renovación (silenciosa) estaba en marcha.
  function anular(cual) {
    if (trabajo && cual(trabajo)) { trabajo.anulado = true; cancelarTrabajo(); }
  }

  // ---------- Caché rotativa ----------
  // Una colección en línea se guarda «apuntada»: su lista de obras (≈20 KB, en la dirección recordada) y solo N obras en la
  // TV. Cada día (RENOVAR_CADA) entran N/4 obras nuevas y salen las más antiguas, así el espacio queda acotado y el tráfico
  // baja de ~115 MB por colección a ~10 MB al día. Reglas:
  //  · Primero se baja y valida la obra nueva; solo entonces se borra la vieja (nunca queda una colección a medias).
  //  · No se borra una favorita, una obra de un álbum ni las que se ven en pantalla (las dos últimas las dice main.js por
  //    `conectar`; si no se puede saber, no se borra nada). Las favoritas y las de álbumes no cuentan en N: la caché baja otra.
  //  · Lo que ya está en la TV no se vuelve a bajar: se adopta (si no, se perderían sus ★ y su lugar en los álbumes).
  //  · Solo rotan fotos: un video o una animación que aparezca en la lista se descarta y no se vuelve a pedir.
  //  · Sin red no pasa nada visible: se conserva todo y se reintenta en 1 h, 3 h, 6 h.
  //  · No renueva con una descarga manual en curso (cede el paso) ni con un video o animación sonando (RAM de la TV).
  //  · Espacio: se exige RESERVA + MARGEN_ROTATIVA libres; todo lo rotativo cabe en CUPO_ROTATIVA, que se reparte entre las
  //    colecciones (N efectivo = lo que cabe en su parte), y nunca más de libre + lo rotativo − RESERVA − MARGEN.
  function rotativas() { return fuentes.filter(function (f) { return !!f.rot; }); }
  // Obras de los álbumes. null = no se pudo saber (ante la duda no se borra nada).
  function albumesAhora() {
    if (!conector || !conector.albumes) return {};
    try { return conector.albumes() || {}; } catch (e) { return null; }
  }
  // Lo que no se puede borrar ahora: las obras de los álbumes y las que se ven en pantalla (una o varias). null = no se pudo saber.
  function protegidasAhora() {
    var a = albumesAhora(), r = {}, k, v = [];
    if (a === null) return null;
    for (k in a) r[k] = 1;
    try { if (conector && conector.enPantalla) v = conector.enPantalla() || []; } catch (e) { return null; }
    if (typeof v === 'string') v = v ? [v] : [];
    v.forEach(function (u) { if (u) r[u] = 1; });
    return r;
  }
  function protegida(x, prot) { return !!favoritas[x.uri] || !!prot[x.uri]; }
  // Más antigua primero (si empatan en el milisegundo, como llegaron).
  function masAntigua(a, b) { return (a.fecha - b.fecha) || (items.indexOf(a) - items.indexOf(b)); }
  // Obras de una colección rotativa que pueden salir (las más antiguas primero).
  function sustituibles(fid, prot) {
    prot = prot || protegidasAhora();
    if (!prot) return [];
    return items.filter(function (x) { return x.rotativa && x.fuente === fid && !protegida(x, prot); }).sort(masAntigua);
  }
  // ¿Se renovará? (la que se ve ahora sí: solo se salva de borrarse mientras está en pantalla)
  function esRotativa(x) {
    var a = albumesAhora();
    return !!x && !!x.rotativa && a !== null && !protegida(x, a);
  }

  // Cuánto ocupa de media una obra rotativa (lo medido si ya hay varias; si no, la estimación).
  function tamMedio() {
    var b = 0, n = 0;
    items.forEach(function (x) { if (x.rotativa) { b += x.bytes || 0; n++; } });
    return n >= 3 ? Math.max(b / n, EST_OBRA / 2) : EST_OBRA;
  }
  // N que de verdad cabe: el cupo compartido repartido entre las colecciones rotativas (`nueva`: una más que está por añadirse).
  function obrasEfectivas(n, nueva) {
    var k = Math.max(1, rotativas().length + (nueva ? 1 : 0));
    return Math.max(1, Math.min(n, Math.floor(cupoVigente() / k / tamMedio())));
  }
  // El cupo de lo rotativo con el último espacio libre medido (con la TV casi llena es menor que el de 20 MB: si N se calculara con
  // 20 MB se bajarían cada día obras que enseguida se podan). Sin medida, el de 20 MB.
  function cupoVigente() {
    if (typeof ultimoLibre !== 'number') return CUPO_ROTATIVA;
    var b = 0;
    items.forEach(function (x) { if (x.rotativa && !favoritas[x.uri]) b += x.bytes || 0; });
    return cupoRotativo(ultimoLibre, b);
  }
  // Obras que se borrarían al pasar a rotativa de n una colección ya guardada entera (las favoritas y las de álbumes se quedan).
  function sobrantes(url, n) {
    var f = fuentePorUrl(url), prot = protegidasAhora();
    if (!f || f.rot || !prot) return 0;
    var l = items.filter(function (x) { return x.fuente === f.id && x.clase === 'foto' && !protegida(x, prot); });
    return Math.max(0, l.length - obrasEfectivas(n, true));
  }

  function barajarIdx(n) {
    var r = [], i, j, x;
    for (i = 0; i < n; i++) r.push(i);
    for (i = n - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); x = r[i]; r[i] = r[j]; r[j] = x; }
    return r;
  }
  function nuevoOrden(rot) { rot.orden = barajarIdx(rot.lista.length); rot.pos = 0; rot.vuelta = (rot.vuelta || 0) + 1; }
  function itemPorUrl(url) {
    for (var i = 0; i < items.length; i++) if (items[i].url === url) return items[i];
    return null;
  }
  function enDisco(url) { return !!itemPorUrl(url); }
  // Los k siguientes de la lista mezclada que aún no están en la TV ni se descartaron (al acabar la vuelta se vuelve a mezclar).
  // r.posiciones[j]: dónde estaba el candidato j en el orden (para devolver a la lista los que no hizo falta bajar).
  function tomar(rot, k) {
    var r = [], vueltas = 0, ya = {};
    r.posiciones = [];
    if (!rot.lista.length) return r;
    while (r.length < k && vueltas < 2) {
      if (rot.pos >= rot.orden.length) { nuevoOrden(rot); vueltas++; continue; }
      var p = rot.pos++, e = rot.lista[rot.orden[p]];
      // (al dar la vuelta a la lista no se repite una obra ya pedida en esta misma tanda)
      if (e && !ya[e.url] && !enDisco(e.url) && !(rot.mal && rot.mal[e.url])) { ya[e.url] = 1; r.push(e); r.posiciones.push(p); }
    }
    return r;
  }
  // Pide candidatos para un trabajo y recuerda cuáles quedaron sin usar.
  function candidatos(t, rot, k) {
    var antes = rot.vuelta;
    t.cand = tomar(rot, k);
    t.sinReordenar = antes === rot.vuelta;
    t.vueltaAlTomar = rot.vuelta;
    return t.cand;
  }
  // La colección cambió: se conserva el orden de lo que faltaba por ver y se añaden las obras nuevas.
  function actualizarLista(rot, fotos) {
    var porUrl = {}, viejas = {}, orden = [], puesta = {}, nuevas = [], mal = {}, k;
    fotos.forEach(function (e, i) { porUrl[e.url] = i; });
    rot.lista.forEach(function (e) { viejas[e.url] = 1; });
    for (k = rot.pos; k < rot.orden.length; k++) {
      var e = rot.lista[rot.orden[k]];
      if (e && porUrl[e.url] !== undefined && !puesta[e.url]) { orden.push(porUrl[e.url]); puesta[e.url] = 1; }
    }
    fotos.forEach(function (x, i) { if (!viejas[x.url]) nuevas.push(i); });
    barajarIdx(nuevas.length).forEach(function (j) { orden.push(nuevas[j]); });
    for (k in rot.mal || {}) if (porUrl[k] !== undefined) mal[k] = 1;
    rot.mal = mal;
    rot.lista = fotos;
    rot.orden = orden;
    rot.pos = 0;
    if (!orden.length) nuevoOrden(rot);
  }
  function fotosDe(c) {
    return c.elementos.filter(function (e) { return !e.tipo || e.tipo === 'photo'; });
  }

  // Deja en la TV como mucho N (el que cabe) obras sustituibles de la colección; `conservar` (la recién llegada) no sale.
  // `t` (opcional): si el trabajo trae `borrarMax` (lo que la persona confirmó que se borraría), no se borra más que eso.
  function margenDeBorrado(t) {
    return t && typeof t.borrarMax === 'number' ? Math.max(0, t.borrarMax - (t.borrados || 0)) : Infinity;
  }
  function podarRotativa(fid, rot, conservar, t) {
    var prot = protegidasAhora();
    if (!prot) return;   // si no se puede saber qué está protegido, no se borra nada
    var f = fuentePorId(fid), n = obrasEfectivas(rot.n, !(f && f.rot)), l = sustituibles(fid, prot);
    for (var i = 0; l.length > n && i < l.length && margenDeBorrado(t) > 0;) {
      if (l[i].id === conservar) { i++; continue; }
      quitar(l[i].id);
      if (t) t.borrados = (t.borrados || 0) + 1;
      l.splice(i, 1);
    }
  }
  // Tope de espacio de todo lo rotativo.
  function cupoRotativo(libre, bytesRot) {
    if (libre === null) return CUPO_ROTATIVA_SIN_DATOS;
    return Math.max(MIN_ROTATIVA, Math.min(CUPO_ROTATIVA, libre + bytesRot - RESERVA - MARGEN_ROTATIVA));
  }
  // Si lo rotativo pasa del cupo, salen las más antiguas de la colección que más se pasa de su parte (no de cualquiera:
  // así no se vacía una mientras otra conserva todo).
  function podarPorCupo(t) {
    espacioLibre(function (libre) {
      var prot = protegidasAhora();
      if (!prot) return;
      var l = items.filter(function (x) { return x.rotativa && !protegida(x, prot); }).sort(masAntigua), suma = 0, cambio = false;
      l.forEach(function (x) { suma += x.bytes || 0; });
      var cupo = cupoRotativo(libre, suma), parte = cupo / Math.max(1, rotativas().length);
      while (l.length && suma > cupo && margenDeBorrado(t) > 0) {
        var por = {}, mejor = null, exceso = -Infinity, j;
        l.forEach(function (x) { por[x.fuente] = (por[x.fuente] || 0) + (x.bytes || 0); });
        Object.keys(por).forEach(function (k) { if (por[k] - parte > exceso) { exceso = por[k] - parte; mejor = k; } });
        for (j = 0; j < l.length && l[j].fuente !== mejor; j++) { /* la más antigua de esa colección */ }
        var x = l.splice(j < l.length ? j : 0, 1)[0];
        suma -= x.bytes || 0;
        quitar(x.id);
        if (t) t.borrados = (t.borrados || 0) + 1;
        cambio = true;
      }
      if (cambio) { guardarTodo(); avisar(); }
    });
  }

  // Esa dirección deja de rotar: sus obras se quedan, fijas.
  function quitarRotacion(id) {
    var f = fuentePorId(id);
    if (f) delete f.rot;
    items.forEach(function (x) { if (x.fuente === id) delete x.rotativa; });
  }

  function finalizarRotativa(t, res) {
    var rot = t.rot, f = fuentePorId(t.fuenteId), ahora = Date.now();
    var causa = res.error && res.error.error;
    // Los candidatos que no hizo falta bajar vuelven a su sitio en la lista.
    if (t.cand && t.sinReordenar && rot.vuelta === t.vueltaAlTomar && t.consumidos < t.cand.length) rot.pos = t.cand.posiciones[t.consumidos];
    if (!f || f.rot !== rot) return;   // la dirección ya no rota (se olvidó o se dejó de rotar mientras tanto)
    podarRotativa(f.id, rot, null, t);
    var enTv = items.filter(function (x) { return x.rotativa && x.fuente === f.id; }).length;
    if (t.inicial) {
      if (t.cancelando || enTv === 0) {
        // La primera carga no terminó: no se queda una colección «rotando» a medias (al día siguiente bajaría lo que faltaba).
        // Si ya rotaba antes de pedirlo otra vez, sigue rotando como estaba.
        if (t.rotPrevia) { f.rot = t.rotPrevia; f.n = items.filter(function (x) { return x.fuente === f.id; }).length; return; }
        quitarRotacion(f.id);
        if (!items.some(function (x) { return x.fuente === f.id; })) fuentes = fuentes.filter(function (x) { return x !== f; });
        else f.n = items.filter(function (x) { return x.fuente === f.id; }).length;
        return;
      }
      res.n = enTv; res.ok = true; res.error = null;   // lo adoptado cuenta como guardado
    }
    if (res.n > 0 || (!causa && !t.cancelando)) {
      rot.ultima = ahora; rot.fallos = 0; rot.proxima = 0; rot.estado = '';
    } else if (causa !== 'cancelada') {
      rot.fallos = (rot.fallos || 0) + 1;
      rot.proxima = ahora + REINTENTOS_MS[Math.min(rot.fallos, REINTENTOS_MS.length) - 1];
      rot.estado = causa === 'espacio' ? 'espacio' : 'red';
    }
    if (t.titulo) f.titulo = t.titulo;
    f.n = items.filter(function (x) { return x.fuente === f.id; }).length;
    recortarFuentes();
  }

  // Primera vez: se guardan N obras de la colección ya leída (visible, con barra de progreso). La dirección se registra con su
  // caché antes de bajar nada: si la TV se apaga a mitad, las obras que lleguen no quedan sueltas sin dueño.
  function empezarRotativa(t, c, n, previa) {
    var fotos = fotosDe(c);
    if (!fotos.length) { terminar({ ok: false, n: 0, fallos: 1, error: { error: 'sinFotos' } }); return; }
    if (!protegidasAhora()) { terminar({ ok: false, n: 0, fallos: 1, error: { error: 'guardar' } }); return; }
    n = OBRAS_ROTATIVA.indexOf(n) >= 0 ? n : OBRAS_ROTATIVA_DEF;
    var rot = { n: n, lista: fotos, orden: [], pos: 0, ultima: Date.now(), proxima: 0, fallos: 0, estado: '', mal: {} };
    nuevoOrden(rot);
    var f = previa;
    if (f) t.fuenteId = f.id;
    else {
      f = { id: t.fuenteId, url: t.url, titulo: t.titulo || nombreDeUrl(t.url), n: 0, fecha: Date.now() };
      fuentes.unshift(f);
      t.fuenteNueva = true;
    }
    f.rot = rot;
    if (t.titulo) f.titulo = t.titulo;
    t.rotativa = true; t.rot = rot; t.inicial = true; t.adoptados = [];
    t.rotPrevia = previa ? previa.rot : null;   // si ya rotaba y esta carga se cancela, vuelve a rotar como estaba
    recortarFuentes();
    // Lo que esta misma dirección ya tiene guardado pasa a ser rotativo (y si pasa de N, salen las más antiguas que no estén
    // protegidas). Las obras de OTRAS direcciones y las descargas sueltas no se adoptan ni se podan: `tomar` ya evita bajarlas.
    var urls = {};
    fotos.forEach(function (e) { urls[e.url] = 1; });
    items.forEach(function (x) {
      if (x.clase === 'foto' && urls[x.url] && x.fuente === f.id) { x.rotativa = true; t.adoptados.push(x); }
    });
    podarRotativa(f.id, rot, null, t);
    var faltan = Math.max(0, obrasEfectivas(n, false) - sustituibles(f.id).length);
    guardarTodo();
    if (!faltan) { terminar({ ok: true, n: 0, fallos: 0, error: null }); return; }
    var cand = candidatos(t, rot, faltan * 2);
    // R4: si todas las obras de la colección ya están en la TV por otra dirección, se dice eso (no «sin fotos»)
    if (!cand.length) { terminar({ ok: false, n: 0, fallos: 1, error: { error: fotos.every(function (e) { return enDisco(e.url); }) ? 'yaEstan' : 'sinFotos' } }); return; }
    procesarElementos(cand, t, c, faltan);
  }

  // Renovación de una colección rotativa. op: { visible: con barra de progreso, k: cuántas obras (por defecto N/4) }.
  // cb(res) al terminar. Devuelve null o { error }.
  function renovar(id, op, cb) {
    op = op || {};
    var f = fuentePorId(id);
    if (!f || !f.rot) return { error: 'sinRotativa' };
    if (trabajo) {
      // «Renovar ahora» con una renovación silenciosa en marcha: esa pasa a verse, en vez de contestar «ocupado» sin motivo.
      if (trabajo.silencioso && op.visible) {
        trabajo.silencioso = false; resultado = null; notificar(true);
        if (trabajo.fuenteId !== id) pendienteRenovar = { id: id, op: op, cb: cb };   // la de otra colección se ve y, al acabar, sigue esta
        return null;
      }
      return { error: 'ocupado' };
    }
    if (!protegidasAhora()) return { error: 'guardar' };
    var rot = f.rot, t = trabajo = nuevoTrabajo(f.url);
    t.fuenteId = f.id; t.rotativa = true; t.rot = rot; t.titulo = f.titulo; t.silencioso = !op.visible; t.cb = cb;
    if (op.visible) resultado = null;
    notificar(true);
    function sinHacer(error) { terminar({ ok: false, n: 0, fallos: 1, error: { error: error } }); }
    // Un fallo inesperado (datos raros) cierra el trabajo en vez de dejarlo abierto bloqueando las descargas.
    function seguro(fn) {
      return function () {
        try { fn.apply(null, arguments); } catch (e) { if (trabajo === t) sinHacer('guardar'); }
      };
    }
    espacioLibre(seguro(function (libre) {
      if (trabajo !== t) return;
      if (t.cancelando) { terminar({ ok: false, n: 0, fallos: 0, error: { error: 'cancelada' } }); return; }
      if (libre !== null && libre < RESERVA + MARGEN_ROTATIVA) { sinHacer('espacio'); return; }
      // La lista de obras se relee (por si la colección cambió); sin red se sigue con la guardada.
      descargarArchivo(f.url, seguro(function (err, v) {
        if (trabajo !== t) return;
        if (err) {
          if (err.error === 'cancelada' || t.cancelando) { terminar({ ok: false, n: 0, fallos: 0, error: { error: 'cancelada' } }); return; }
          if (err.error === 'red' || err.error === 'espacio') { terminar({ ok: false, n: 0, fallos: 1, error: err }); return; }
        } else {
          limpiarTemp(t);
          if (v.clase === 'coleccion') {
            var c = leerColeccion(v.datos, f.url), fotos = c.error ? [] : fotosDe(c);
            if (fotos.length) actualizarLista(rot, fotos);
          }
        }
        if (t.cancelando) { terminar({ ok: false, n: 0, fallos: 0, error: { error: 'cancelada' } }); return; }
        var ne = obrasEfectivas(rot.n, false);
        var faltan = Math.max(0, ne - sustituibles(f.id).length);
        var k = Math.min(ne, op.k || Math.max(Math.ceil(ne / 4), faltan));
        var cand = candidatos(t, rot, k * 2);
        // Red de seguridad: si no queda ningún candidato porque todo lo que falta está vetado, se olvidan los vetos (como mucho una vez por semana)
        if (!cand.length && Object.keys(rot.mal || {}).length && Date.now() - (rot.malVaciado || 0) > UNA_SEMANA) {
          rot.mal = {};
          rot.malVaciado = Date.now();
          cand = candidatos(t, rot, k * 2);
        }
        if (!cand.length) { terminar({ ok: true, n: 0, fallos: 0, error: null }); return; }
        procesarElementos(cand, t, null, k);
      }));
    }));
    return null;
  }

  // ¿Toca renovar alguna? Una por vez; la siguiente, al terminar.
  var reintentoMenu = null;
  function vigilar() {
    if (trabajo || !conector) return;
    try { if (conector.ocupada && conector.ocupada()) return; } catch (e) { return; }
    var ahora = Date.now(), l = rotativas();
    for (var i = 0; i < l.length; i++) {
      var r = l[i].rot;
      // Un reloj que estuvo adelantado dejó `ultima` en el futuro: se trata como «nunca» en vez de esperar hasta esa fecha.
      var ultima = r.ultima > ahora ? 0 : (r.ultima || 0), proxima = r.proxima > ahora + REINTENTOS_MS[REINTENTOS_MS.length - 1] ? 0 : (r.proxima || 0);
      if (ahora >= proxima && ahora - ultima >= RENOVAR_CADA) {
        // No empieza con el menú abierto (reducir las fotos se notaría al recorrerlo): se vuelve a mirar en un momento
        if (conector.menuAbierto && conector.menuAbierto()) { clearTimeout(reintentoMenu); reintentoMenu = setTimeout(vigilar, 60000); return; }
        renovar(l[i].id, {});
        return;
      }
    }
  }
  setTimeout(vigilar, ESPERA_INICIAL_MS);
  setInterval(vigilar, VIGILA_CADA_MS);

  function dejarDeRotar(id) {
    anular(function (t) { return t.fuenteId === id; });
    if (!fuentePorId(id)) return;
    quitarRotacion(id);
    guardarTodo();
    avisar();
  }
  function ajustarRotativa(id, n) {
    var f = fuentePorId(id);
    if (!f || !f.rot || OBRAS_ROTATIVA.indexOf(n) < 0) return;
    f.rot.n = n;
    podarRotativa(id, f.rot, null);
    guardarTodo();
    avisar();
  }
  // Estado para el menú: { n, efectivas, enTv, bytes, total, ultima, estado, fallos, proxima } (null si no rota)
  function estadoRotativa(id) {
    var f = fuentePorId(id);
    if (!f || !f.rot) return null;
    var l = items.filter(function (x) { return x.rotativa && x.fuente === id; }), b = 0;
    l.forEach(function (x) { b += x.bytes || 0; });
    return { n: f.rot.n, efectivas: obrasEfectivas(f.rot.n, false), enTv: l.length, sustituibles: sustituibles(id).length, bytes: b, total: f.rot.lista.length,
      ultima: f.rot.ultima || 0, estado: f.rot.estado || '', fallos: f.rot.fallos || 0, proxima: f.rot.proxima || 0 };
  }

  // ---------- Borrar ----------
  function borrar(id) {
    quitar(id);
    guardarTodo();
    avisar();
  }
  function borrarDeFuente(id) {
    anular(function (t) { return t.fuenteId === id; });
    var f = fuentePorId(id);
    if (f) delete f.rot;   // borrar lo descargado de una rotativa también la detiene
    quitarSinUso(items.filter(function (x) { return x.fuente === id; }));
    guardarTodo();
    avisar();
  }
  // «Borrar lo descargado» conserva las obras que están en un ambiente o álbum de la persona y sus favoritas.
  function seConserva(x, a) { return a === null || !!a[x.uri] || !!favoritas[x.uri]; }
  // Cuántas se conservarían (de esa colección, o de todas).
  function conservadas(fid) {
    var a = albumesAhora();
    return items.filter(function (x) { return (!fid || x.fuente === fid) && seConserva(x, a); }).length;
  }
  function quitarSinUso(lista) {
    var a = albumesAhora();
    lista.forEach(function (x) {
      if (seConserva(x, a)) delete x.rotativa;   // se queda, y ya no se renueva
      else quitar(x.id);
    });
  }
  function olvidarFuente(id) {
    anular(function (t) { return t.fuenteId === id; });
    items.forEach(function (x) { if (x.fuente === id) delete x.rotativa; });   // lo ya descargado se queda, sin renovarse
    fuentes = fuentes.filter(function (f) { return f.id !== id; });
    guardarTodo();
    avisar();
  }
  function borrarTodo() {
    anular(function (t) { return !!t.rotativa; });
    fuentes.forEach(function (f) { delete f.rot; });
    quitarSinUso(items.slice());
    guardarTodo();
    avisar();
  }

  // Si el archivo desapareció (borrado desde fuera) se olvida su registro.
  function invalidar(id) {
    if (!buscar(id)) return;
    quitar(id, false);
    guardarTodo();
    avisar();
  }

  // Texto de un archivo descargado (las animaciones Lottie). cb(err, texto)
  function leerTexto(it, cb) {
    if (!hayTizen) {
      var xhr = new XMLHttpRequest();
      xhr.open('GET', it.uri);
      xhr.timeout = 20000;
      xhr.onload = function () { xhr.status === 200 ? cb(null, xhr.responseText) : cb(new Error('HTTP ' + xhr.status)); };
      xhr.onerror = xhr.ontimeout = function () { cb(new Error('red')); };
      xhr.send();
      return;
    }
    lectorTizen(it.nombre, function (err, lector) { if (err) cb(err); else lector.texto(cb); });
  }

  window.Descargas = {
    enTv: function () { return hayTizen; },
    LIMITES: LIM, RESERVA: RESERVA,
    tiemposReduccion: function () { return tiempos; },
    ROTATIVA: { OBRAS: OBRAS_ROTATIVA, OBRAS_DEF: OBRAS_ROTATIVA_DEF, MAX: MAX_ROTATIVAS, EST_OBRA: EST_OBRA, CUPO: CUPO_ROTATIVA,
      MARGEN: MARGEN_ROTATIVA, RENOVAR_CADA: RENOVAR_CADA },
    MAX_INDICE: MAX_INDICE,
    normalizarUrl: normalizarUrl,
    detectar: detectar,
    validar: validar,
    lectorBlob: lectorBlob,
    leerColeccion: leerColeccion,
    leerIndice: leerIndice,
    txt: txt,
    iniciar: iniciar,
    importarColeccion: importarColeccion,
    cancelar: cancelar,
    // null (nada en curso) o { fase, pct, pctTotal, i, n, actual, via }. Una renovación en segundo plano no cuenta como trabajo.
    trabajo: function () {
      if (!trabajo || trabajo.silencioso) {
        return pendiente ? { fase: 'conectando', pct: 0, pctTotal: 0, i: 0, n: 1, actual: '', via: null, cancelando: false } : null;
      }
      return { fase: trabajo.fase, pct: trabajo.pct, pctTotal: pctTotal(), i: trabajo.i, n: trabajo.n, actual: trabajo.actual,
        via: trabajo.via || null, cancelando: trabajo.cancelando };
    },
    // Índice de colecciones recordado: { titulo, fuente, sitio, colecciones: [{ url, titulo, descripcion, orientacion, n }] } o null
    indice: function (id) { var f = fuentePorId(id); return f && f.indice ? f.indice : null; },
    // Caché rotativa
    conectar: function (o) { conector = o || null; },
    esRotativa: esRotativa,
    rotativas: function () { return rotativas().map(function (f) { return f.id; }); },
    estadoRotativa: estadoRotativa,
    renovar: renovar,
    ajustarRotativa: ajustarRotativa,
    dejarDeRotar: dejarDeRotar,
    cupoRotativo: cupoRotativo,
    sobrantes: sobrantes,
    // Para las pruebas: ¿hay algún trabajo (también uno en segundo plano)? · el barrido de archivos huérfanos · la comprobación diaria
    enCurso: function () { return !!trabajo; },
    barrerHuerfanos: barrerHuerfanos,
    comprobarArchivo: comprobarArchivo,
    vigilar: vigilar,
    // Obras que de verdad se guardarían de n pedidas (el cupo compartido repartido); id = la colección que ya rota, o nada si es nueva
    obrasEfectivas: function (n, id) { var f = id ? fuentePorId(id) : null; return obrasEfectivas(n, !(f && f.rot)); },
    resultado: function () { return resultado; },
    limpiarResultado: function () { resultado = null; },
    lista: function (clase) { return clase ? items.filter(function (x) { return x.clase === clase; }) : items.slice(); },
    buscar: buscar,
    borrar: borrar,
    borrarTodo: borrarTodo,
    conservadas: conservadas,   // cuántas obras (de esa colección, o de todas) se quedan al borrar: en ambientes o favoritas
    // Renovaciones rotativas terminadas desde la última vez que se preguntó (diagnóstico)
    tomarRenovaciones: function () { var l = renovaciones; renovaciones = []; return l; },
    invalidar: invalidar,
    reducida: function (id) { return reducidas[id] || null; },   // solo en la PC: el Blob reducido (para probar)
    bytes: bytesTotales,
    fuentes: function () { return fuentes.slice(); },
    borrarDeFuente: borrarDeFuente,
    olvidarFuente: olvidarFuente,
    espacioLibre: espacioLibre,
    leerTexto: leerTexto,
    esFavorita: function (uri) { return !!favoritas[uri]; },
    alternarFavorita: function (uri) {
      if (favoritas[uri]) delete favoritas[uri]; else favoritas[uri] = 1;
      guardarTodo();
      avisar();
      return !!favoritas[uri];
    },
    favoritas: function () { return Object.keys(favoritas); },
    alCambiar: function (fn) { oyentes.push(fn); },
    // Para soporte (settings.diagnostico)
    diagnostico: function () {
      return { items: items.length, bytes: bytesTotales(), fuentes: fuentes.length, favoritas: Object.keys(favoritas).length,
        rotativas: rotativas().map(function (f) { return { titulo: f.titulo, n: f.rot.n, lista: f.rot.lista.length, ultima: f.rot.ultima, estado: f.rot.estado }; }),
        guardadoKB: Math.round((JSON.stringify(fuentes).length + JSON.stringify(items).length) / 1024),
        trabajo: trabajo ? { fase: trabajo.fase, pct: trabajo.pct } : null, resultado: resultado };
    }
  };
})();
