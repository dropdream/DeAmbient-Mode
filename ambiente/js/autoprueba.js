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

  function memoria() {
    var m = window.performance && window.performance.memory;
    return m ? Math.round(m.usedJSHeapSize / 1048576) : null;
  }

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
        if (j >= l.length - 1) { fin(); return; }
        tecla(TECLA.ABAJO);
        j++;
        espera(PAUSA_PREVIA, paso);
      })();
    }
    function siguiente() {
      var n = filas().length;
      while (i < n && !esSub(filas()[i])) i++;
      if (i >= n || prof >= maxProf) { opciones(listo); return; }
      var fila = i++;
      irAFila(fila, function () {
        var tit = titulo();
        abrirFila(function (abrio, ms) {
          if (!abrio) { siguiente(); return; }
          var nuevo = titulo();
          informe.niveles.total++;
          if (ms > informe.niveles.maxMs) { informe.niveles.maxMs = ms; informe.niveles.peor = ruta + ' › ' + nuevo; }
          if (ms > NIVEL_LENTO_MS) informe.avisos.push('nivel lento (' + ms + ' ms): ' + ruta + ' › ' + nuevo);
          espera(PAUSA, function () {
            nivel(ruta + ' › ' + nuevo, prof + 1, volver, maxProf, function () {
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

  // ---------- Pasos ----------
  var pasos = [];
  function paso(nombre, fn) { pasos.push([nombre, fn]); }

  var original = null;    // estado a restaurar
  var antes = null;       // copia de lo guardado

  function guardado() {
    var o = {}, i, k;
    var volatiles = /^ambiente\.(climaCache|catalogo|videosLocales|novedades|copiasBorradas|equiposCache)$/;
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
  });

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

  // Mis equipos (js/autoprueba-equipos.js)
  if (window.AutopruebaEquipos) window.AutopruebaEquipos(paso, { espera: espera, informe: informe, memoria: memoria });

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
    var p = { paso: nombre, ok: ok, ms: ms, cuadrosLentos: lentos, peorCuadroMs: Math.round(peor), memoriaMB: memoria(), memoriaAntesMB: m0, detalle: detalle || '' };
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
      memoriaInicialMB: informe.memoriaInicial,
      memoriaFinalMB: memoria(),
      nodosDom: document.getElementsByTagName('*').length,
      tiempoTotalMs: Date.now() - informe.t0,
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
      var tope = setTimeout(function () { terminar(false, 'tiempo agotado (90 s)'); }, 90000);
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
