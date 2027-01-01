// Autoprueba: SOLO se activa en el paquete de prueba (tools/deploy.ps1 -Autoprueba pone
// settings.autoprueba = true en build/, nunca en el repositorio). Al arrancar recorre sola el menú
// completo, el panel ◀, cambia de idioma y previsualiza ambientes de video, e informa por el servidor
// de diagnóstico (settings.diagnostico, tools/log-server.js): errores de JS, tiempo de cada paso, cuadros
// lentos (> 50 ms), memoria y un resumen final «AUTOPRUEBA fin». Al terminar deja idioma, ambiente y
// ajustes como estaban.
(function () {
  'use strict';

  var S = window.AMBIENTE || {};
  if (!S.autoprueba || !window.App || !window.Menu) return;

  var App = window.App, Menu = window.Menu, TECLA = window.TECLA;
  var ARRANQUE_MS = 25000;   // deja pasar el arranque (clima, música, aviso de bienvenida)
  var PAUSA = 260;           // tras una tecla, para que se pinte
  var PAUSA_CORTA = 90;      // al mover el foco hasta una fila
  var PAUSA_PREVIA = 320;    // al recorrer una lista con vista previa
  var MAX_NIVELES = 4;
  var NIVEL_LENTO_MS = 500;
  // Por nivel se entran como mucho 12 filas con submenú: lo guardado en la TV (cada obra descargada abre su propio nivel «objeto»)
  // no debe alargar el recorrido. Con ~40 obras eran ~40 niveles de ≈2,5 s (recorre sus filas con vista previa): 100 s de más.
  var MAX_HERMANOS = 12;
  var TOPE_PASO_MS = 90000;
  var TOPE_MENU_MS = 150000;   // el recorrido completo: ≈0,7 s por nivel × ~110 niveles de la 1.11 (1.10.0: 102 niveles en 69 s) y margen
  var tokenPaso = 0;           // sube cuando un paso se agota: el recorrido que seguía en marcha se detiene en vez de mover el menú del paso siguiente

  var informe = { pasos: [], fallos: [], avisos: [], niveles: { total: 0, maxMs: 0, peor: '' } };
  var lentos = 0, peor = 0, ultimoCuadro = 0, vivo = true;

  // ---------- Cuadros lentos ----------
  function cuadro(t) {
    if (!vivo) return;
    if (ultimoCuadro && t - ultimoCuadro > 50) {
      lentos++;
      if (t - ultimoCuadro > peor) peor = t - ultimoCuadro;
    }
    ultimoCuadro = t;
    requestAnimationFrame(cuadro);
  }

  // null = sin dato: no hay performance.memory, o la TV responde 0.
  function memoria() {
    var m = window.performance && window.performance.memory;
    return m && m.usedJSHeapSize ? Math.round(m.usedJSHeapSize / 1048576) : null;
  }
  function sinDato(v) { return v === null ? 'sin dato' : v; }
  function textoMB(v) { return v === null ? 'sin dato' : v + ' MB'; }

  function informar(obj) {
    obj.tipo = 'autoprueba';
    try { console.log('AUTOPRUEBA ' + JSON.stringify(obj)); } catch (e) { /* sin consola */ }
    App.informar(obj);
  }

  // ---------- Mando ----------
  function tecla(k) {
    var ev = document.createEvent('Event');
    ev.initEvent('keydown', true, true);
    ev.keyCode = k;
    document.dispatchEvent(ev);
  }
  function espera(ms, fn) { setTimeout(fn, ms); }
  function $(id) { return document.getElementById(id); }

  function filas() { return [].slice.call(document.querySelectorAll('#menu-lista li')); }
  function titulo() { return $('menu-titulo').textContent; }
  function indiceFoco() {
    var l = filas();
    for (var i = 0; i < l.length; i++) if (l[i].className.indexOf('foco') >= 0) return i;
    return -1;
  }
  function esSub(li) { return li.className.indexOf('con-sub') >= 0 && li.className.indexOf('lectura') < 0; }

  // Lo que no cabe en el nivel abierto (como tools/check-menu.js): etiquetas que desbordan.
  function medir(ruta) {
    var tit = $('menu-titulo');
    if (tit.scrollWidth > tit.clientWidth + 1) informe.avisos.push(ruta + ': título cortado «' + tit.textContent + '»');
    filas().forEach(function (li) {
      var t = li.querySelector('.texto');
      if (t && t.scrollWidth > t.clientWidth + 1) informe.avisos.push(ruta + ': etiqueta desborda «' + t.firstChild.textContent + '»');
    });
  }

  // Lleva el foco a la fila i.
  function irAFila(i, listo, intentos) {
    intentos = intentos || 0;
    var f = indiceFoco();
    if (f === i || intentos > 60) { listo(); return; }
    tecla(f < i ? TECLA.ABAJO : TECLA.ARRIBA);
    espera(PAUSA_CORTA, function () { irAFila(i, listo, intentos + 1); });
  }

  // Pulsa OK y espera a que cambie el título (el nivel se abrió); devuelve el tiempo que tardó.
  function abrirFila(listo) {
    var antes = titulo(), t0 = Date.now();
    tecla(TECLA.OK);
    (function sondear() {
      var ms = Date.now() - t0;
      if (titulo() !== antes || ms > 1500) { listo(titulo() !== antes, ms); return; }
      espera(30, sondear);
    })();
  }

  // Recorre un nivel: mide, entra en cada fila con submenú (y vuelve con `volver`) y, si es una lista de
  // opciones con vista previa, pasa el foco por todas.
  function nivel(ruta, prof, volver, maxProf, listo) {
    var mi = tokenPaso, entradas = 0;
    medir(ruta);
    var li = filas(), i = 0, hayOpciones = li.length > 0, conSub = 0, k;
    for (k = 0; k < li.length; k++) { if (esSub(li[k])) conSub++; }
    function opciones(fin) {
      var l = filas();
      var vista = l.length > 1 && l.length <= 14 && !conSub && !document.getElementById('buscar') &&
        !l.some(function (x) { return x.getAttribute('data-previa-escena'); });
      if (!vista) { fin(); return; }
      var j = 0;
      (function paso() {
        if (mi !== tokenPaso) return;
        if (j >= l.length - 1) { fin(); return; }
        tecla(TECLA.ABAJO);
        j++;
        espera(PAUSA_PREVIA, paso);
      })();
    }
    function siguiente() {
      if (mi !== tokenPaso) return;
      var n = filas().length;
      while (i < n && !esSub(filas()[i])) i++;
      if (i >= n || prof >= maxProf || entradas >= MAX_HERMANOS) { opciones(listo); return; }
      entradas++;
      var fila = i++;
      irAFila(fila, function () {
        if (mi !== tokenPaso) return;
        var tit = titulo();
        abrirFila(function (abrio, ms) {
          if (mi !== tokenPaso) return;
          if (!abrio) { siguiente(); return; }
          var nuevo = titulo();
          informe.niveles.total++;
          if (ms > informe.niveles.maxMs) { informe.niveles.maxMs = ms; informe.niveles.peor = ruta + ' › ' + nuevo; }
          if (ms > NIVEL_LENTO_MS) informe.avisos.push('nivel lento (' + ms + ' ms): ' + ruta + ' › ' + nuevo);
          espera(PAUSA, function () {
            if (mi !== tokenPaso) return;
            nivel(ruta + ' › ' + nuevo, prof + 1, volver, maxProf, function () {
              // «Cambiar nombre» abre el teclado solo: se suelta antes de volver
              var campo = $('buscar');
              if (campo && document.activeElement === campo) campo.blur();
              tecla(volver);
              espera(PAUSA, siguiente);
            });
          });
        });
      });
    }
    siguiente();
    return hayOpciones;
  }

  // Ancho de la página al abrir y cerrar el panel ◀ y el menú. Lo que sobresale por la derecha, aunque esté fuera de
  // la pantalla, ensancha la página y la TV la achica entera, imagen incluida (tools/check-width.js lo mide en el PC).
  // Cada ~20 ms se mide document.documentElement.scrollWidth y falla si pasa de window.innerWidth.
  // listo(ok, detalle): ◀ abre el panel, ▼, Return lo cierra, espera, ▶ abre el menú y Return lo cierra.
  function medirAncho(listo) {
    var maximo = 0, muestras = 0, tope = window.innerWidth, ev = [], timer;
    function medir() { var w = document.documentElement.scrollWidth; muestras++; if (w > maximo) maximo = w; }
    function tocar(nombre, k, ms, debe, sig) {
      tecla(k);
      espera(ms, function () {
        medir();
        if (!debe()) ev.push(nombre + ': no quedó como debía');
        sig();
      });
    }
    function panelAbierto() { return Menu.abierto() && document.body.className.indexOf('panel-abierto') >= 0; }
    function terminar() {
      clearInterval(timer);
      var ok = maximo <= tope && !ev.length;
      listo(ok, 'máximo ' + maximo + ' px de ' + tope + ' (' + muestras + ' muestras)' + (ev.length ? ' · ' + ev.join('; ') : ''));
    }
    cerrarTodo(function () {
      timer = setInterval(medir, 20);
      tocar('◀ abre el panel', TECLA.IZQ, 900, panelAbierto, function () {
        tocar('▼ en el panel', TECLA.ABAJO, 600, panelAbierto, function () {
          tocar('Return cierra el panel', TECLA.RETURN, 900, function () { return !Menu.abierto(); }, function () {
            espera(1500, function () {
              tocar('▶ abre el menú', TECLA.DER, 900, function () { return Menu.abierto() && document.body.className.indexOf('panel-abierto') < 0; }, function () {
                tocar('Return cierra el menú', TECLA.RETURN, 900, function () { return !Menu.abierto(); }, terminar);
              });
            });
          });
        });
      });
    });
  }

  function pasosAncho() {
    paso('ancho de la página al abrir y cerrar ◀ y el menú', function (fin) { medirAncho(fin); });
  }

  // Casos de la descarga de fotos, animaciones, videos y colecciones, de Mis fotos y los álbumes. Usa direcciones
  // públicas y estables; si falta la red, los pasos avisan (advertencia) en vez de fallar. Todo lo que descargan se
  // borra al final y lo guardado vuelve a como estaba.
  function pasosDescargas() {
    if (!window.Descargas) return;
    var D = window.Descargas;
    var URL_FOTO = 'https://api.nga.gov/iiif/fa6c1ed4-837b-454b-89cd-603f26e9575d/full/!1280,720/0/default.jpg';        // NGA, CC0
    var URL_FOTO_GRANDE = 'https://api.nga.gov/iiif/365b5dfe-d315-4c52-9fed-e68b307f9ac0/full/!5000,5000/0/default.jpg';  // NGA, CC0, ≥ 4000 px
    var URL_WEBP = 'https://mathiasbynens.be/demo/animated-webp-supported.webp';                                         // WebP animado, 37 KB
    var URL_MP4 = 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4';                            // H.264, CC0, 1,1 MB
    var URL_LOTTIE = 'https://assets2.lottiefiles.com/packages/lf20_UJNc2t.json';                                        // Lottie, 41 KB
    var URL_HTML = 'https://example.com/';
    var URL_INDICE = 'https://thewallside.com/api/deambient/index.json';                                                 // índice de Wallside (28 colecciones)
    var URL_ROTATIVA = 'https://thewallside.com/api/deambient/winter.json';                                              // 36 obras de dominio público
    var misAmbientesOriginal = null, memoriaAntes = null, espacioAntes = null, albumId = null, fuentesNuevas = [];
    var idsAntes = D.lista().map(function (x) { return x.id; });   // lo que la persona ya tenía: la autoprueba no lo toca jamás
    var urlsAntes = D.lista().map(function (x) { return x.url; });
    var indiceId = null, urlRotativa = null;
    function esNueva(x) { return idsAntes.indexOf(x.id) < 0; }

    function noRed(r) { return r && !r.ok && r.error && r.error.error === 'red'; }

    // Descarga y espera el final (hasta 90 s). listo(resultado, avance): avance = { fases, maxPct }
    function bajar(url, listo, alVer) {
      var avance = { fases: [], maxPct: 0 }, t0 = Date.now();
      var r = D.iniciar(url);
      if (r && r.error) { listo(D.resultado(), avance); return; }
      (function sondear() {
        var j = D.trabajo();
        if (j) {
          if (avance.fases.indexOf(j.fase) < 0) avance.fases.push(j.fase);
          if (j.pct > avance.maxPct) avance.maxPct = j.pct;
          if (alVer) alVer(j);
        }
        if (!j || Date.now() - t0 > 90000) { listo(D.resultado(), avance); return; }
        espera(40, sondear);
      })();
    }

    // La última obra que bajó la autoprueba (nunca una de la persona)
    function ultimo(clase) {
      var l = D.lista(clase).filter(esNueva);
      return l.length ? l[l.length - 1] : null;
    }

    paso('descargas: espacio y memoria antes', function (fin) {
      try { misAmbientesOriginal = localStorage.getItem('ambiente.misAmbientes'); } catch (e) { /* nada */ }
      memoriaAntes = memoria();
      D.espacioLibre(function (libre) {
        espacioAntes = libre;
        informe.descargas = { memoriaAntesMB: memoriaAntes, espacioAntesMB: libre === null ? null : Math.round(libre / 1048576), enTv: D.enTv() };
        if (libre === null) informe.avisos.push('descargas: la TV no informó su espacio libre (systeminfo)');
        fin(true, 'memoria ' + textoMB(memoriaAntes) + ' · libre ' + (libre === null ? '?' : Math.round(libre / 1048576) + ' MB'));
      });
    });

    paso('descargas: una foto', function (fin) {
      bajar(URL_FOTO, function (r, av) {
        if (noRed(r)) { informe.avisos.push('descargas: sin red, foto omitida'); fin(true, 'omitido (sin red)'); return; }
        var f = ultimo('foto');
        var ok = !!(r && r.ok && f && f.formato === 'jpg' && f.bytes > 10000);
        informe.descargas.foto = { ok: ok, bytes: f && f.bytes, fases: av.fases, uri: f && f.uri };
        if (ok && D.enTv() && f.uri.indexOf('file://') !== 0) ok = false;
        if (!ok) { fin(false, 'resultado ' + JSON.stringify(r)); return; }
        // «Mis fotos» la muestra con su crédito
        App.setEscena('mis-fotos');
        espera(5000, function () {
          var visibles = document.querySelectorAll('.foto.visible').length;
          var cred = $('credito').className.indexOf('visible') >= 0;
          fin(visibles === 1, 'foto ' + f.bytes + ' bytes (' + av.fases.join('>') + '), «Mis fotos» ' + (visibles === 1 ? 'se ve' : 'NO se ve') + (cred ? ' con crédito' : ' sin crédito'));
        });
      });
    });

    // Una foto grande de dominio público (NGA, CC0; ≥ 4000 px) se reduce al guardarla: tamaño justo para cubrir 1920×1080,
    // JPEG, y mucho menos peso. En la TV se comprueba además el archivo guardado (su tamaño real al abrirlo) y la memoria.
    paso('descargas: una foto grande se reduce al tamaño de la pantalla', function (fin) {
      var m0 = memoria();
      bajar(URL_FOTO_GRANDE, function (r) {
        if (noRed(r)) { informe.avisos.push('descargas: sin red, foto grande omitida'); fin(true, 'omitido (sin red)'); return; }
        var f = ultimo('foto');
        if (!(r && r.ok && f)) { fin(false, 'resultado ' + JSON.stringify(r)); return; }
        var a = f.antes;
        if (!a) { fin(false, 'no se redujo: ' + f.w + '×' + f.h + ' · ' + f.bytes + ' bytes (la foto de prueba mide ≥ 4000 px y debía reducirse)'); return; }
        var e = Math.max(1920 / a.w, 1080 / a.h), necesarioW = Math.round(a.w * e), necesarioH = Math.round(a.h * e);
        var medidasOk = (a.w >= 4000 || a.h >= 4000) && f.w <= necesarioW + 1 && f.h <= necesarioH + 1 && (f.w >= 1919 || f.h >= 1079);
        var pesoOk = f.bytes < a.bytes * 0.5;
        var formatoOk = f.formato === 'jpg';
        // la memoria tiene que volver: se deja respirar al recolector y se compara
        espera(3000, function () {
          var m1 = memoria(), dMem = m0 === null || m1 === null ? null : m1 - m0;
          var memOk = dMem === null || dMem <= 40;
          informe.descargas.fotoGrande = { antes: a, despues: { w: f.w, h: f.h, bytes: f.bytes }, memoriaAntesMB: m0, memoriaDespuesMB: m1 };
          function cerrar(realOk, real) {
            var txt = a.w + '×' + a.h + ' ' + Math.round(a.bytes / 1024) + ' KB → ' + f.w + '×' + f.h + ' ' + Math.round(f.bytes / 1024) + ' KB'
              + ' (necesario ' + necesarioW + '×' + necesarioH + ')' + (real ? ' · archivo guardado ' + real : '')
              + ' · memoria ' + textoMB(m0) + ' → ' + textoMB(m1);
            var ok = medidasOk && pesoOk && formatoOk && memOk && realOk;
            fin(ok, (ok ? '' : 'FALLA: ' + (medidasOk ? '' : 'medidas ') + (pesoOk ? '' : 'peso ') + (formatoOk ? '' : 'formato ') + (memOk ? '' : 'memoria ') + (realOk ? '' : 'archivo ')) + txt);
          }
          if (!D.enTv()) { cerrar(true, ''); return; }   // en la PC el archivo no se guarda: solo se comprueba lo informado
          var img = new Image();
          img.onload = function () { var w = img.naturalWidth, h = img.naturalHeight; img.onload = img.onerror = null; img.src = ''; cerrar(w === f.w && h === f.h, w + '×' + h); };
          img.onerror = function () { img.onload = img.onerror = null; cerrar(false, 'no abre'); };
          img.src = f.uri + '?disco=' + Date.now();   // (con otra consulta el navegador no usa su caché: se mide lo que hay de verdad en el disco)
        });
      });
    });

    paso('descargas: un WebP animado', function (fin) {
      bajar(URL_WEBP, function (r) {
        if (noRed(r)) { informe.avisos.push('descargas: sin red, WebP omitido'); fin(true, 'omitido (sin red)'); return; }
        var a = ultimo('animado');
        if (!(r && r.ok && a)) { fin(false, 'resultado ' + JSON.stringify(r)); return; }
        App.setEscena('dl-' + a.id);
        espera(4000, function () {
          var capa = document.querySelector('.foto.visible');
          var visto = !!capa && capa.style.backgroundImage.indexOf(D.enTv() ? 'file://' : 'http') >= 0;
          fin(visto, 'WebP animado ' + a.bytes + ' bytes, ' + (visto ? 'se ve' : 'NO se ve'));
        });
      });
    });

    paso('descargas: un video MP4', function (fin) {
      bajar(URL_MP4, function (r) {
        if (noRed(r)) { informe.avisos.push('descargas: sin red, MP4 omitido'); fin(true, 'omitido (sin red)'); return; }
        var v = ultimo('video');
        // Un navegador sin H.264 (Chromium de una PC) rechaza el video, como debe: no se puede comprobar ahí.
        if (r && !r.ok && r.error && r.error.error === 'videoNoSoporta' && !$('video').canPlayType('video/mp4; codecs="avc1.42E01E"')) {
          informe.avisos.push('descargas: este navegador no reproduce H.264: video no verificable'); fin(true, 'omitido (sin H.264)'); return;
        }
        if (!(r && r.ok && v)) { fin(false, 'resultado ' + JSON.stringify(r)); return; }
        var video = $('video');
        App.setEscena('dl-' + v.id);
        espera(7000, function () {
          var suena = !video.paused && video.currentTime > 0.5;
          var desdeArchivo = !D.enTv() || (video.getAttribute('src') || '').indexOf('file://') === 0;
          informe.descargas.video = { bytes: v.bytes, w: v.w, h: v.h, suena: suena, desdeArchivo: desdeArchivo };
          fin(suena && desdeArchivo, 'MP4 ' + v.w + '×' + v.h + ', ' + v.bytes + ' bytes, ' + (suena ? 'suena' : 'NO suena') + (desdeArchivo ? '' : ' (no desde el archivo)'));
        });
      });
    });

    paso('descargas: una animación Lottie', function (fin) {
      bajar(URL_LOTTIE, function (r) {
        if (noRed(r)) { informe.avisos.push('descargas: sin red, Lottie omitido'); fin(true, 'omitido (sin red)'); return; }
        var l = ultimo('lottie');
        if (!(r && r.ok && l)) { fin(false, 'resultado ' + JSON.stringify(r)); return; }
        // fps y cuadros lentos mientras se dibuja. En la 43" requestAnimationFrame llegó a llamarse unas 240 veces por
        // segundo (más que los 60 Hz de la pantalla), así que contar llamadas no da fps. Un cuadro cuenta solo si pasaron
        // al menos 16 ms desde el último contado (marca de tiempo de requestAnimationFrame): el máximo es ~60. Las
        // llamadas sin filtrar se informan aparte (rafPorSeg) y, si exceden la pantalla, como aviso.
        var cuadros = 0, llamadas = 0, lentosLottie = 0, ult = 0, ultContado = -1000, vivoL = true;
        App.setEscena('dl-' + l.id);
        espera(3000, function () {
          var t0 = Date.now();
          (function medir(t) {
            if (!vivoL) return;
            llamadas++;
            if (ult && t - ult > 50) lentosLottie++;
            ult = t;
            if (t - ultContado >= 16) { cuadros++; ultContado = t; }
            requestAnimationFrame(medir);
          })(0);
          espera(10000, function () {
            vivoL = false;
            var seg = (Date.now() - t0) / 1000, canvas = document.querySelector('#lottie-fondo canvas');
            var fps = Math.min(60, Math.round(cuadros / seg * 10) / 10), raf = Math.round(llamadas / seg);
            informe.descargas.lottie = { bytes: l.bytes, fps: fps, rafPorSeg: raf, cuadrosLentos: lentosLottie, dibuja: !!canvas };
            if (raf > 70) informe.avisos.push('descargas: requestAnimationFrame se llamó ' + raf + ' veces por segundo (más que la pantalla): los fps se cuentan por marca de tiempo');
            fin(!!canvas, 'Lottie ' + l.bytes + ' bytes · ' + fps + ' fps (rAF ' + raf + '/s) · ' + lentosLottie + ' cuadros lentos');
          });
        });
      });
    });

    paso('descargas: rechaza una página HTML', function (fin) {
      var antes = D.lista().length;
      bajar(URL_HTML, function (r) {
        if (noRed(r)) { informe.avisos.push('descargas: sin red, rechazo de HTML no verificado'); fin(true, 'omitido (sin red)'); return; }
        fin(!!(r && !r.ok && r.error && r.error.error === 'html') && D.lista().length === antes, 'resultado ' + JSON.stringify(r && r.error));
      });
    });

    paso('descargas: una colección', function (fin) {
      var antes = D.lista().length;
      var e = D.importarColeccion({ format: 'deambient-collection', version: 1, title: 'Autoprueba', author: 'Autoprueba', license: 'CC0', source: 'autoprueba',
        items: [{ url: URL_FOTO, title: 'Foto de la colección' }, { url: URL_WEBP, title: 'WebP de la colección' }, { url: URL_HTML, title: 'Esto no es un archivo' }] });
      if (e) { fin(false, 'no empezó: ' + JSON.stringify(e)); return; }
      var maxTotal = 0, archivos = {}, t0 = Date.now();
      (function sondear() {
        var j = D.trabajo();
        if (j) { if (j.pctTotal > maxTotal) maxTotal = j.pctTotal; archivos[j.i] = true; }
        if (j && Date.now() - t0 < 90000) { espera(40, sondear); return; }
        var r = D.resultado();
        if (r && r.n === 0 && r.error && r.error.error === 'red') { informe.avisos.push('descargas: sin red, colección omitida'); fin(true, 'omitido (sin red)'); return; }
        // (si la foto o el WebP ya estaban descargados —los bajó un paso anterior—, la colección los adopta sin volver a bajarlos: la cantidad no sube)
        var presentes = [URL_FOTO, URL_WEBP].filter(function (u) { return D.lista().some(function (x) { return x.url === u; }); }).length;
        fin(!!(r && r.ok && r.n === 2 && r.fallos === 1) && presentes === 2 && D.lista().length >= antes, 'n=' + (r && r.n) + ' fallos=' + (r && r.fallos) + ' · total llegó a ' + maxTotal + ' % · ' + Object.keys(archivos).length + ' archivos vistos');
      })();
    });

    // Se cancela una colección de 3 fotos grandes (3,8 + 3,5 + 1,5 MB, direcciones que ningún otro paso usa: así no se adoptan ya guardadas)
    // en cuanto empieza a bajar la segunda: con un solo archivo pequeño la TV termina antes de que llegue la orden y no se prueba nada.
    paso('descargas: cancelar a mitad de una colección', function (fin) {
      var NGA = 'https://api.nga.gov/iiif/';
      var antes = D.lista().length, cancelado = false, t0 = Date.now();
      var e = D.importarColeccion({ format: 'deambient-collection', version: 1, title: 'Autoprueba: cancelar', author: 'Autoprueba', license: 'CC0', source: 'autoprueba',
        items: [{ url: NGA + 'fa6c1ed4-837b-454b-89cd-603f26e9575d/full/!4000,4000/0/default.jpg', title: 'Grande 1' },
          { url: NGA + '2998741e-e4cd-4462-9f8a-685ae0433fea/full/!4000,4000/0/default.jpg', title: 'Grande 2' },
          { url: NGA + '365b5dfe-d315-4c52-9fed-e68b307f9ac0/full/!3000,3000/0/default.jpg', title: 'Grande 3' }] });
      if (e) { fin(false, 'no empezó: ' + JSON.stringify(e)); return; }
      (function sondear() {
        var j = D.trabajo();
        if (j && !cancelado && j.i >= 1 && j.fase === 'descargando') { cancelado = true; D.cancelar(); }
        if (j && Date.now() - t0 < 80000) { espera(30, sondear); return; }
        var r = D.resultado();
        if (noRed(r) || (r && r.n === 0 && r.error && r.error.error === 'red')) { informe.avisos.push('descargas: sin red, cancelación no verificada'); fin(true, 'omitido (sin red)'); return; }
        if (!cancelado) { informe.avisos.push('descargas: la colección terminó sin llegar a cancelarla (¿ya estaban guardadas?)'); fin(true, 'terminó antes de cancelar'); return; }
        var nuevas = D.lista().length - antes;
        fin(!!(r && !r.ok && r.error && r.error.error === 'cancelada') && nuevas <= 1, 'resultado ' + JSON.stringify(r && r.error) + ' · quedaron ' + nuevas + ' obra(s) (solo la primera, ya completa) · ' + Math.round((Date.now() - t0) / 1000) + ' s');
      })();
    });

    paso('descargas: álbum con fotos del USB y descargadas', function (fin) {
      var f = ultimo('foto');
      if (!f) { fin(true, 'omitido (no hay foto descargada)'); return; }
      var errores = App.errores().length;
      albumId = App.crearAmbiente({ nombre: 'Autoprueba álbum', uri: '', modo: 'pantalla', paspartu: 'blanco', items: [
        { uri: 'file:///opt/media/USBDriveA1/autoprueba-no-existe.jpg', tipo: 'imagen' },
        { uri: f.uri, tipo: 'imagen', titulo: f.titulo, autor: f.autor, licencia: f.licencia, museo: f.museo, procedencia: f.procedencia, dl: f.id }] });
      App.setEscena(albumId);
      espera(4000, function () {
        var enPantalla = document.querySelectorAll('.foto.visible').length === 1;
        App.setAjustes({ modo: 'galeria', orden: 'aleatorio', cadaSeg: 15 });
        espera(5000, function () {
          var cuadros = document.querySelectorAll('#cuadros .cuadro').length;
          recorrerPanel('álbum', function (abrio, detalle) {
            var sinErrores = App.errores().length === errores;
            fin(enPantalla && cuadros >= 1 && abrio && sinErrores, 'pantalla completa ' + (enPantalla ? 'ok' : 'NO') + ' · galería con ' + cuadros + ' cuadro(s) · panel ◀ ' + detalle + (sinErrores ? '' : ' · errores de JS'));
          });
        });
      });
    });

    // El panel ◀ de un álbum también ensanchó la página en la TV: se mide con el álbum en pantalla completa y en galería.
    paso('descargas: ancho de la página con el panel ◀ de un álbum', function (fin) {
      if (!albumId) { fin(true, 'omitido (no hay álbum)'); return; }
      var detalles = [];
      App.setEscena(albumId);
      App.setAjustes({ modo: 'pantalla' });
      espera(4000, function () {
        medirAncho(function (ok1, d1) {
          detalles.push('pantalla completa: ' + d1);
          App.setAjustes({ modo: 'galeria' });
          espera(4000, function () {
            medirAncho(function (ok2, d2) {
              detalles.push('galería: ' + d2);
              fin(ok1 && ok2, detalles.join(' | '));
            });
          });
        });
      });
    });

    // Un índice de colecciones (docs/coleccion.md): se lee y se muestra su lista; no descarga ni registra nada.
    paso('índice: el de Wallside se lee y no descarga nada', function (fin) {
      var antes = D.lista().length, existia = D.fuentes().some(function (f) { return f.url === URL_INDICE; });
      bajar(URL_INDICE, function (r) {
        if (noRed(r)) { informe.avisos.push('índice: sin red, índice omitido'); fin(true, 'omitido (sin red)'); return; }
        var ind = r && r.ok && r.indice ? D.indice(r.fuenteId) : null;
        if (r && r.fuenteId) { indiceId = r.fuenteId; if (!existia) fuentesNuevas.push(r.fuenteId); }   // si ya lo tenía, se queda (solo se releyó)
        var orient = {};
        (ind ? ind.colecciones : []).forEach(function (c) { orient[c.orientacion || '?'] = (orient[c.orientacion || '?'] || 0) + 1; });
        informe.descargas.indice = { colecciones: ind ? ind.colecciones.length : 0, orientaciones: orient, fuente: ind && ind.fuente, sitio: ind && ind.sitio };
        fin(!!ind && ind.colecciones.length >= 20 && D.lista().length === antes && r.n === 0,
          (ind ? ind.colecciones.length : 0) + ' colecciones · ' + JSON.stringify(orient) + ' · obras registradas: ' + (D.lista().length - antes));
      });
    });

    paso('índice: lo elegido dentro de un índice no puede ser otro índice', function (fin) {
      var e = D.iniciar(URL_INDICE, { desdeIndice: true });
      if (e && e.error) { fin(false, 'no empezó: ' + JSON.stringify(e)); return; }
      (function sondear() {
        if (D.trabajo()) { espera(100, sondear); return; }
        var r = D.resultado();
        if (noRed(r)) { informe.avisos.push('índice: sin red, rechazo no verificado'); fin(true, 'omitido (sin red)'); return; }
        fin(!!(r && !r.ok && r.error && r.error.error === 'indiceEnIndice'), JSON.stringify(r && r.error));
      })();
    });

    // Una colección del índice de Wallside de la que no haya NINGUNA obra ya en la TV: así la prueba no adopta, no borra ni
    // sustituye nada de la persona. listo(url | null)
    function coleccionLibre(listo) {
      var ind = indiceId ? D.indice(indiceId) : null;
      var cand = ind ? ind.colecciones.filter(function (c) { return !c.n || c.n >= 12; }).slice(0, 8) : [];
      var enTv = {};
      D.lista().forEach(function (x) { enTv[x.url] = 1; });
      (function probar(i) {
        if (i >= cand.length) { listo(null); return; }
        var x = new XMLHttpRequest(), hecho = false;
        function seguir(url) { if (hecho) return; hecho = true; if (url) listo(url); else probar(i + 1); }
        x.open('GET', cand[i].url);
        x.timeout = 15000;
        x.onload = function () {
          var url = null;
          try {
            var c = D.leerColeccion(JSON.parse(x.responseText), cand[i].url);
            if (!c.error && c.elementos.length >= 12 && !c.elementos.some(function (e) { return enTv[e.url]; })) url = cand[i].url;
          } catch (e) { url = null; }
          seguir(url);
        };
        x.onerror = x.ontimeout = function () { seguir(null); };
        x.send();
      })(0);
    }

    // Caché rotativa con una colección real: se guardan 6 de las suyas, se renuevan 2 (la favorita no sale) y se mide memoria y
    // espacio antes y después. En la TV de 43" el cupo rotativo es de 20 MB y nunca toca la reserva de 50 MB.
    paso('caché rotativa: 6 obras, renovar 2 y conservar la favorita', function (fin) {
      if (!indiceId) { informe.avisos.push('caché rotativa: sin el índice de Wallside, omitida'); fin(true, 'omitido (sin índice)'); return; }
      if (D.rotativas().length >= D.ROTATIVA.MAX) { informe.avisos.push('caché rotativa: ya hay ' + D.ROTATIVA.MAX + ' colecciones rotativas, omitida'); fin(true, 'omitido (máximo de rotativas)'); return; }
      coleccionLibre(function (url) {
        if (!url) { informe.avisos.push('caché rotativa: todas las colecciones probadas comparten obras con las de la TV, omitida'); fin(true, 'omitido (sin colección libre)'); return; }
        urlRotativa = url;
        empezarRotativaDePrueba(url, fin);
      });
    }, 120000);

    function empezarRotativaDePrueba(url, fin) {
      var mem0 = memoria(), seg0 = Date.now(), id = null, fav = null;
      D.espacioLibre(function (libre0) {
        var e = D.iniciar(url, { rotativa: 6 });
        if (e && e.error) { fin(false, 'no empezó: ' + JSON.stringify(e)); return; }
        (function sondear() {
          if (D.trabajo() && Date.now() - seg0 < 100000) { espera(100, sondear); return; }
          var r = D.resultado();
          if (r && r.n === 0 && r.error && r.error.error === 'red') { informe.avisos.push('caché rotativa: sin red, omitida'); fin(true, 'omitido (sin red)'); return; }
          var f = D.fuentes().filter(function (x) { return x.url === url; })[0];   // la rotativa de la prueba, por su dirección
          id = f && f.rot ? f.id : null;
          if (id) fuentesNuevas.push(id);
          var propias = id ? D.lista('foto').filter(function (x) { return x.fuente === id && esNueva(x); }) : [];
          var bytes0 = 0;
          propias.forEach(function (x) { bytes0 += x.bytes || 0; });
          if (!(r && r.ok && r.n === 6 && id && propias.length === 6)) { fin(false, 'primera carga: ' + JSON.stringify(r && { ok: r.ok, n: r.n, error: r.error }) + ' · en la TV ' + propias.length); return; }
          fav = propias.slice().sort(function (a, b) { return a.fecha - b.fecha; })[0];
          D.alternarFavorita(fav.uri);
          var ids0 = propias.map(function (x) { return x.id; });
          var t1 = Date.now(), peorAntes = peor;
          peor = 0;   // el peor cuadro mientras renueva (el tirón al reducir las fotos)
          var err = D.renovar(id, { visible: true, k: 2 }, function (res) {
            var tiron = Math.round(peor);
            peor = Math.max(peorAntes, peor);
            D.espacioLibre(function (libre1) {
              var ahora = D.lista('foto').filter(function (x) { return x.fuente === id; });
              var bytes1 = 0;
              ahora.forEach(function (x) { bytes1 += x.bytes || 0; });
              var est = D.estadoRotativa(id);
              var favSigue = ahora.some(function (x) { return x.id === fav.id; });
              var salio = ids0.filter(function (i) { return !ahora.some(function (x) { return x.id === i; }); }).length;
              informe.descargas.rotativa = { url: url, primeraCargaSeg: Math.round((t1 - seg0) / 1000), renovacionSeg: Math.round((Date.now() - t1) / 1000), obras: ahora.length, sustituibles: est && est.sustituibles,
                peorCuadroRenovandoMs: tiron, ultimaReduccion: D.tiemposReduccion(), bytesInicio: bytes0, bytesRenovada: bytes1, memoriaAntesMB: mem0, memoriaDespuesMB: memoria(),
                espacioAntesMB: libre0 === null ? null : Math.round(libre0 / 1048576), espacioDespuesMB: libre1 === null ? null : Math.round(libre1 / 1048576) };
              D.alternarFavorita(fav.uri);
              var dMem = memoria() === null || mem0 === null ? null : memoria() - mem0;
              if (dMem !== null && dMem > 40) informe.avisos.push('caché rotativa: la memoria subió ' + dMem + ' MB');
              fin(!!(res && res.ok && res.n === 2) && favSigue && est && est.sustituibles === 6 && ahora.length === 7 && salio === 1,
                'renovadas ' + (res && res.n) + ' · la favorita ' + (favSigue ? 'sigue' : 'SE BORRÓ') + ' · sustituibles ' + (est && est.sustituibles) + ' · en la TV ' + ahora.length + ' · memoria ' + textoMB(mem0) + ' → ' + textoMB(memoria()) +
                ' · espacio libre ' + (libre0 === null ? '?' : Math.round(libre0 / 1048576)) + '→' + (libre1 === null ? '?' : Math.round(libre1 / 1048576)) + ' MB');
            });
          });
          if (err) fin(false, 'no pudo renovar: ' + JSON.stringify(err));
        })();
      });
    }

    paso('descargas: favorita, borrar lo descargado y memoria', function (fin) {
      cerrarTodo(function () {
        var f = ultimo('foto');
        var fav = f ? D.alternarFavorita(f.uri) : null;
        var favOk = f ? (fav === true && D.favoritas().length >= 1) : true;
        if (f) D.alternarFavorita(f.uri);
        if (albumId) { App.borrarAmbiente(albumId); albumId = null; }
        App.setEscena(original.escena);
        // Solo se borra lo que bajó la propia autoprueba (jamás lo que la persona ya tenía) y se olvidan sus direcciones.
        var nuevas = D.lista().filter(esNueva), n = nuevas.length;
        nuevas.forEach(function (x) { D.borrar(x.id); });
        fuentesNuevas.forEach(function (id) { D.olvidarFuente(id); });
        espera(3000, function () {
          D.espacioLibre(function (libre) {
            var vacio = D.lista().length === idsAntes.length && !D.lista().some(esNueva) &&
              !App.escenas().some(function (e) { return String(e.id).indexOf('dl-') === 0 && !D.lista().some(function (x) { return 'dl-' + x.id === e.id; }); });
            var dMem = memoria() === null || memoriaAntes === null ? null : memoria() - memoriaAntes;
            informe.descargas.borradas = n;
            informe.descargas.memoriaDespuesMB = memoria();
            informe.descargas.espacioDespuesMB = libre === null ? null : Math.round(libre / 1048576);
            // lo guardado de los ambientes propios vuelve a su texto exacto
            try {
              if (misAmbientesOriginal === null) localStorage.removeItem('ambiente.misAmbientes');
              else localStorage.setItem('ambiente.misAmbientes', misAmbientesOriginal);
            } catch (e) { /* nada */ }
            var detalle = n + ' borradas · memoria ' + textoMB(memoriaAntes) + ' → ' + textoMB(memoria()) + (libre !== null && espacioAntes !== null ? ' · espacio libre ' + Math.round(espacioAntes / 1048576) + '→' + Math.round(libre / 1048576) + ' MB' : '');
            if (dMem !== null && dMem > 40) informe.avisos.push('descargas: la memoria subió ' + dMem + ' MB tras descargar y borrar');
            fin(vacio && favOk, detalle + (vacio ? '' : ' · quedó algo') + (favOk ? '' : ' · favorita falló'));
          });
        });
      });
    });
  }

  // ---------- Pasos ----------
  var pasos = [];
  function paso(nombre, fn, tope) { pasos.push([nombre, fn, tope]); }

  var original = null;    // estado a restaurar
  var antes = null;       // copia de lo guardado

  function guardado() {
    var o = {}, i, k;
    var volatiles = /^ambiente\.(climaCache|catalogo|videosLocales|novedades|copiasBorradas|descargas|fuentesDescarga|fotosFavoritas|equiposCache|miniaturas)$/;
    try {
      for (i = 0; i < localStorage.length; i++) {
        k = localStorage.key(i);
        if (k.indexOf('ambiente.') === 0 && !volatiles.test(k)) o[k] = localStorage.getItem(k);
      }
    } catch (e) { /* sin almacenamiento */ }
    return o;
  }

  function guardadaEscena() {
    try { return JSON.parse(localStorage.getItem('ambiente.escena')); } catch (e) { return null; }
  }

  function cerrarTodo(listo) {
    if (!Menu.abierto()) { listo(); return; }
    Menu.cerrar();
    espera(PAUSA, listo);
  }

  // Menú completo, en el idioma y ambiente actuales.
  paso('menú completo', function (fin) {
    tecla(TECLA.DER);
    espera(700, function () {
      if (!Menu.abierto()) { fin(false, 'el menú no se abrió con ▶'); return; }
      nivel('menú', 0, TECLA.IZQ, MAX_NIVELES, function () {
        cerrarTodo(function () { fin(true, informe.niveles.total + ' niveles'); });
      });
    });
  }, TOPE_MENU_MS);

  // Opciones de una radio (▶ sobre una emisora) y vuelta.
  paso('menú › música › opciones de una radio', function (fin) {
    tecla(TECLA.DER);
    espera(600, function () {
      var l = filas(), m = -1, t = App.t().musica, i;
      for (i = 0; i < l.length; i++) { if (l[i].textContent.indexOf(t) === 0) m = i; }
      if (m < 0) { Menu.cerrar(); fin(false, 'no encontré Música'); return; }
      irAFila(m, function () {
        tecla(TECLA.OK);
        espera(PAUSA, function () {
          var idx = filas().length - 1;
          // la última fila de la lista es una radio: ▶ abre sus opciones
          irAFila(idx, function () {
            var tit = titulo();
            tecla(TECLA.DER);
            espera(PAUSA, function () {
              var abrio = titulo() !== tit;
              nivel('música › radio', 0, TECLA.IZQ, 0, function () {
                cerrarTodo(function () { fin(abrio, abrio ? 'ok' : 'las opciones de la radio no se abrieron'); });
              });
            });
          });
        });
      });
    });
  });

  // Panel ◀ del ambiente actual (propio, galería enmarcada o entera).
  function recorrerPanel(nombre, listo) {
    tecla(TECLA.IZQ);
    espera(700, function () {
      if (!Menu.abierto() || document.body.className.indexOf('panel-abierto') < 0) { listo(false, 'el panel ◀ no se abrió'); return; }
      nivel('panel ' + nombre, 0, TECLA.DER, MAX_NIVELES, function () {
        cerrarTodo(function () { listo(true, 'ok'); });
      });
    });
  }

  paso('panel ◀: ambiente propio', function (fin) {
    var a = App.misAmbientes();
    if (!a.length) { informe.avisos.push('no hay ambiente propio: panel propio omitido'); fin(true, 'omitido'); return; }
    App.setEscena(a[0].id);
    espera(5000, function () { recorrerPanel('propio (' + a[0].modo + ')', fin); });
  });

  var galeria = null, presentacionOriginal = null, ajustesGaleriaOriginal = null;
  paso('panel ◀: galería de arte enmarcada', function (fin) {
    var g = (S.galerias || [])[0];
    if (!g) { fin(true, 'omitido (sin galerías)'); return; }
    galeria = g.id;
    try { ajustesGaleriaOriginal = localStorage.getItem('ambiente.ajustesGaleria'); } catch (e) { /* nada */ }
    App.setEscena(galeria);
    espera(1500, function () {
      presentacionOriginal = App.ajustesEscena().presentacion;
      App.setAjustes({ presentacion: 'enmarcada' });
      espera(7000, function () { recorrerPanel('galería enmarcada', fin); });
    });
  });

  paso('panel ◀: galería de arte entera', function (fin) {
    if (!galeria) { fin(true, 'omitido'); return; }
    App.setAjustes({ presentacion: 'completa' });
    espera(6000, function () { recorrerPanel('galería entera', fin); });
  });

  // Idiomas: de, ja y zh (menú hasta el primer nivel); luego vuelve al guardado.
  ['de', 'ja', 'zh'].forEach(function (l) {
    paso('idioma ' + l, function (fin) {
      if (!App.cjkDisponible(l)) { informe.avisos.push('sin fuentes para ' + l + ': omitido'); fin(true, 'omitido'); return; }
      App.setIdioma(l);
      espera(600, function () {
        tecla(TECLA.DER);
        espera(600, function () {
          nivel('menú [' + l + ']', 0, TECLA.IZQ, 1, function () {
            cerrarTodo(function () { fin(document.documentElement.lang.indexOf(l) === 0, 'lang=' + document.documentElement.lang); });
          });
        });
      });
    });
  });

  paso('idioma: vuelve al guardado', function (fin) {
    App.setIdioma(original.idioma);
    espera(500, function () { fin(App.idioma() === original.idioma, App.idioma()); });
  });

  // Vista previa de 3 ambientes de video seguidos: espera de foco ~700 ms, un solo video cargado y Atrás restaura.
  paso('vista previa: 3 videos seguidos', function (fin) {
    var video = $('video');
    var inicial = App.escena();
    var srcInicial = video.getAttribute('src') || '';
    var videos = App.escenas().filter(function (e) { return e.tipo === 'video'; });
    if (videos.length < 3) { fin(true, 'omitido (hay menos de 3 videos)'); return; }
    function cargados() {
      var n = 0, v = document.getElementsByTagName('video'), i;
      for (i = 0; i < v.length; i++) if (v[i].getAttribute('src')) n++;
      return n;
    }
    tecla(TECLA.DER);
    espera(600, function () {
      var l = filas(), a = -1, i;
      for (i = 0; i < l.length; i++) { if (l[i].textContent.indexOf(App.t().ambientes) === 0) a = i; }
      irAFila(a, function () {
        tecla(TECLA.OK);
        espera(PAUSA, function () {
          var g = filas(), p = -1, j;
          for (j = 0; j < g.length; j++) { if (g[j].textContent.indexOf(App.t().grupos.paisajes) === 0) p = j; }
          irAFila(p, function () {
            tecla(TECLA.OK);
            espera(PAUSA, function () {
              var vistos = 0, maxCargados = 0, fallosVista = [], tiempos = [];
              // arriba del todo
              var s = 0;
              (function subir() {
                if (s++ < 12) { tecla(TECLA.ARRIBA); espera(40, subir); return; }
                // una fila más abajo: la vista previa solo se programa cuando el foco SE MUEVE
                tecla(TECLA.ABAJO);
                espera(300, function () { vista(0); });
              })();
              function vista(k) {
                if (k >= 3) { terminar(); return; }
                var fila = filas()[indiceFoco()];
                var nombre = fila && fila.querySelector('.texto') ? fila.querySelector('.texto').firstChild.textContent : '';
                var escena = null, e;
                var todas = App.escenas();
                for (e = 0; e < todas.length; e++) if (todas[e].nombre === nombre && todas[e].tipo === 'video') escena = todas[e];
                var esperado = escena ? window.Videos.fuente(escena.id) : null;
                var t0 = Date.now(), visto = false, intento = 0, srcAntes = video.getAttribute('src') || '';
                // 700 ms de espera + margen: se sondea cada 100 ms hasta 2,5 s
                (function sondear() {
                  intento++;
                  maxCargados = Math.max(maxCargados, cargados());
                  var srcAhora = video.getAttribute('src') || '';
                  // la fuente puede ser el archivo guardado o la dirección en línea: vale que el video cambie al de la fila
                  if (srcAhora && (srcAhora === esperado || srcAhora !== srcAntes)) visto = true;
                  if (visto || Date.now() - t0 > 2500) {
                    if (visto) { vistos++; tiempos.push(Date.now() - t0); } else fallosVista.push((nombre || ('fila ' + k)) + ' [esperado ' + esperado + ', visto ' + video.getAttribute('src') + ', ambiente ' + (escena ? escena.id : '?') + ']');
                    if (App.escena() !== inicial) fallosVista.push('la vista previa cambió el ambiente elegido');
                    tecla(TECLA.ABAJO);
                    espera(100, function () { vista(k + 1); });
                    return;
                  }
                  espera(100, sondear);
                })();
              }
              function terminar() {
                // Atrás ×2 (grupo → Ambientes → raíz) restaura el ambiente
                tecla(TECLA.IZQ);
                espera(PAUSA, function () {
                  var srcFinal = '';
                  function revisar(intento) {
                    srcFinal = video.getAttribute('src') || '';
                    var restaurado = srcFinal === srcInicial && App.escena() === inicial;
                    if (restaurado || intento > 20) {
                      cerrarTodo(function () {
                        // sin H.264 (p. ej. Chromium en una PC) el video no llega a verse: no se puede comprobar
                        if (!video.canPlayType('video/mp4; codecs="avc1.42E01E"') && fallosVista.length) {
                          informe.avisos.push('este navegador no reproduce H.264: vista previa de video no verificable (' + fallosVista.join(', ') + ')');
                          fallosVista = [];
                        }
                        if (maxCargados > 1) fallosVista.push('hubo ' + maxCargados + ' videos cargados a la vez');
                        if (!restaurado) fallosVista.push('Atrás no restauró el fondo (src ' + srcFinal + ' ≠ ' + srcInicial + ')');
                        informe.vistaPrevia = { vistas: vistos, tiemposMs: tiempos, maxVideosCargados: maxCargados, restaurado: restaurado };
                        fin(fallosVista.length === 0, fallosVista.join('; ') || (vistos + '/3 vistas previas'));
                      });
                      return;
                    }
                    espera(150, function () { revisar(intento + 1); });
                  }
                  revisar(0);
                });
              }
            });
          });
        });
      });
    });
  });

  pasosDescargas();

  // Modo Cuadro, OK, inactividad y paneles de la 1.12 (js/autoprueba-cuadro.js)
  if (window.AutopruebaCuadro) window.AutopruebaCuadro(paso, { espera: espera, informe: informe, memoria: memoria, textoMB: textoMB });

  // Álbumes editables (js/autoprueba-albumes.js)
  if (window.AutopruebaAlbumes) window.AutopruebaAlbumes(paso, { espera: espera, informe: informe });

  // Mis equipos (js/autoprueba-equipos.js)
  if (window.AutopruebaEquipos) window.AutopruebaEquipos(paso, { espera: espera, informe: informe, memoria: memoria, textoMB: textoMB });

  pasosAncho();

  paso('restaurar ambiente y ajustes', function (fin) {
    cerrarTodo(function () {
      if (galeria && presentacionOriginal) App.setAjustes({ presentacion: presentacionOriginal });
      if (App.escena() !== original.escena || guardadaEscena() !== original.escena) App.setEscena(original.escena);
      espera(2500, function () {
        // lo guardado de las galerías vuelve a su texto exacto
        try {
          if (galeria) {
            if (ajustesGaleriaOriginal === null) localStorage.removeItem('ambiente.ajustesGaleria');
            else localStorage.setItem('ambiente.ajustesGaleria', ajustesGaleriaOriginal);
          }
        } catch (e) { /* nada */ }
        // Lo guardado vuelve EXACTAMENTE a como estaba: lo que no existía al empezar (p. ej. el idioma, si nunca se
        // había elegido y se usaba el de la TV) se borra, y lo que cambió recupera su valor.
        var ahora = guardado(), k, dif = [], corregido = [];
        try {
          for (k in ahora) if (antes[k] === undefined) { localStorage.removeItem(k); corregido.push(k + ' (borrada)'); }
          for (k in antes) if (ahora[k] !== antes[k]) { localStorage.setItem(k, antes[k]); corregido.push(k + ' (restaurada)'); }
        } catch (e) { /* sin almacenamiento */ }
        if (corregido.length) informe.avisos.push('la autoprueba tuvo que corregir lo guardado: ' + corregido.join(', '));
        ahora = guardado();
        for (k in antes) if (ahora[k] !== antes[k]) dif.push(k);
        for (k in ahora) if (antes[k] === undefined) dif.push(k + ' (nuevo)');
        if (App.idioma() !== original.idioma) dif.push('idioma');
        if (guardadaEscena() !== original.escena) dif.push('ambiente');
        fin(dif.length === 0, dif.length ? 'no quedó como estaba: ' + dif.join(', ') : 'todo como estaba');
      });
    });
  });

  // ---------- Ejecución ----------
  function registrar(nombre, ok, detalle, ms, m0) {
    var p = { paso: nombre, ok: ok, ms: ms, cuadrosLentos: lentos, peorCuadroMs: Math.round(peor), memoriaMB: sinDato(memoria()), memoriaAntesMB: sinDato(m0), detalle: detalle || '' };
    informe.pasos.push(p);
    if (!ok) informe.fallos.push(nombre + ': ' + (detalle || 'falló'));
    informar(p);
  }

  function fin() {
    vivo = false;
    var errores = App.errores();
    if (errores.length) informe.fallos.push(errores.length + ' error(es) de JavaScript: ' + errores.map(function (e) { return e.mensaje + ' @' + e.archivo + ':' + e.linea; }).join(' | '));
    var totalLentos = 0, peorMs = 0;
    informe.pasos.forEach(function (p) { totalLentos += p.cuadrosLentos; if (p.peorCuadroMs > peorMs) peorMs = p.peorCuadroMs; });
    var resumen = {
      ok: informe.fallos.length === 0,
      fallos: informe.fallos,
      advertencias: informe.avisos,
      niveles: informe.niveles,
      cuadrosLentos: totalLentos,
      peorCuadroMs: peorMs,
      vistaPrevia: informe.vistaPrevia || null,
      // Medidas de las descargas (caché rotativa: peor cuadro al renovar y tiempo de cada paso) y de las miniaturas
      descargas: informe.descargas || null,
      albumes: informe.albumes || null,
      memoriaInicialMB: sinDato(informe.memoriaInicial),
      memoriaFinalMB: sinDato(memoria()),
      nodosDom: document.getElementsByTagName('*').length,
      tiempoTotalMs: Date.now() - informe.t0,
      // En qué pasos hubo cuadros lentos (para saber si es la reducción de una foto, el recorrido del menú…): «paso: n lentos, peor X ms»
      cuadrosLentosPorPaso: informe.pasos.filter(function (p) { return p.cuadrosLentos > 0; }).map(function (p) { return p.paso + ': ' + p.cuadrosLentos + ' lentos, peor ' + p.peorCuadroMs + ' ms'; }),
      resumenPasos: informe.pasos.map(function (p) { return p.paso + ' ' + (p.ok ? 'ok' : 'FALLO') + ' ' + p.ms + ' ms, ' + p.cuadrosLentos + ' lentos'; })
    };
    informar({ resumen: 'AUTOPRUEBA fin', fin: resumen });
    window.AUTOPRUEBA = resumen;
  }

  function ejecutar() {
    var i = 0;
    (function siguiente() {
      if (i >= pasos.length) { fin(); return; }
      var p = pasos[i++], t0 = Date.now(), hecho = false, m0 = memoria();
      lentos = 0; peor = 0;
      var limite = p[2] || TOPE_PASO_MS;
      var tope = setTimeout(function () { tokenPaso++; terminar(false, 'tiempo agotado (' + Math.round(limite / 1000) + ' s)'); }, limite);
      function terminar(ok, detalle) {
        if (hecho) return;
        hecho = true;
        clearTimeout(tope);
        registrar(p[0], ok, detalle, Date.now() - t0, m0);
        espera(300, siguiente);
      }
      try {
        p[1](function (ok, detalle) { terminar(ok !== false, detalle); });
      } catch (e) {
        terminar(false, 'excepción: ' + e);
      }
    })();
  }

  setTimeout(function () {
    // Lo que había GUARDADO (no lo que se ve: si el video elegido no se pudiera reproducir, la app muestra la
    // aurora sin guardarla, y la autoprueba no debe guardar esa aurora).
    var escenaGuardada = App.escena();
    try { escenaGuardada = JSON.parse(localStorage.getItem('ambiente.escena')) || escenaGuardada; } catch (e) { /* nada */ }
    original = { idioma: App.idioma(), escena: escenaGuardada };
    antes = guardado();
    informe.t0 = Date.now();
    informe.memoriaInicial = memoria();
    informar({ resumen: 'AUTOPRUEBA inicio', version: App.VERSION, idioma: original.idioma, escena: original.escena,
      pasos: pasos.map(function (p) { return p[0]; }) });
    requestAnimationFrame(cuadro);
    ejecutar();
  }, ARRANQUE_MS);
})();
