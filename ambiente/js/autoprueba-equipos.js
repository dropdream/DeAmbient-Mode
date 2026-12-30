// Autoprueba de Mis equipos. Como js/autoprueba.js, SOLO funciona con settings.autoprueba (el paquete de prueba,
// tools/deploy.ps1 -Autoprueba): autoprueba.js la llama con registrarPasos(paso, utiles) antes del último paso.
// Casos: un equipo de cada deporte (con la red de la TV), su calendario, un partido en vivo con datos fijos, la
// tarjeta en cada posición del reloj y cada diseño del clima, fallo de red (la tarjeta se oculta) y memoria.
// Deja lo guardado (equipos, caché, reloj) exactamente como estaba.
(function () {
  'use strict';

  var S = window.AMBIENTE || {};
  if (!S.autoprueba) return;

  function guardadoRaw(clave) {
    try { return localStorage.getItem('ambiente.' + clave); } catch (e) { return null; }
  }
  function ponerRaw(clave, valor) {
    try {
      if (valor === null) localStorage.removeItem('ambiente.' + clave);
      else localStorage.setItem('ambiente.' + clave, valor);
    } catch (e) { /* sin almacenamiento */ }
  }

  window.AutopruebaEquipos = function (paso, u) {
    var App = window.App, E = window.Equipos;
    if (!E) return;
    var espera = u.espera, informe = u.informe;
    var previo = null;        // lo que había guardado antes de empezar
    var elegidos = {};        // deporte → primer equipo de su primera liga
    var relojOriginal = null;

    function empezar() {
      if (previo) return;
      previo = { equipos: guardadoRaw('equipos'), cache: guardadoRaw('equiposCache'), reloj: guardadoRaw('reloj') };
      relojOriginal = {};
      for (var k in App.reloj()) relojOriginal[k] = App.reloj()[k];
      ponerRaw('equipos', null);
      ponerRaw('equiposCache', null);
      E.reiniciar();
    }

    // ---- 1. Un equipo de cada deporte ----
    paso('mis equipos: un equipo de cada deporte', function (fin) {
      empezar();
      var deportes = E.ligas(), i = 0, fallos = [];
      (function siguiente() {
        if (i >= deportes.length) { fin(!fallos.length, fallos.join('; ') || (deportes.length + ' deportes')); return; }
        var d = deportes[i++], liga = d.ligas[0];
        E.cargarEquipos(d.clave, liga.id, function (err, equipos) {
          if (err || !equipos || !equipos.length) { fallos.push(d.clave + '/' + liga.id + ': sin lista de equipos'); siguiente(); return; }
          var x = equipos[0];
          elegidos[d.clave] = { deporte: d.clave, liga: liga.id, id: x.id, nombre: x.nombre, corto: x.corto, escudo: x.escudo };
          if (!E.agregar(elegidos[d.clave])) fallos.push(d.clave + ': no se pudo añadir ' + x.nombre);
          else if (E.lista().length !== 1 || E.lista()[0].id !== x.id) fallos.push(d.clave + ': la lista quedó mal');
          E.quitar(0);
          if (E.lista().length) fallos.push(d.clave + ': no se quitó');
          E.soltarEquipos();
          espera(200, siguiente);
        });
      })();
    });

    // ---- 2. Calendario ----
    paso('mis equipos: calendario de un equipo', function (fin) {
      var x = elegidos.baloncesto || elegidos.futbol;
      if (!x) { fin(false, 'no hay equipo (falló el paso anterior)'); return; }
      E.agregar(x);
      var k = x.deporte + '/' + x.liga + '/' + x.id, t0 = Date.now();
      E.tic();
      (function sondear() {
        var d = E._datos()[k];
        if (d || Date.now() - t0 > 60000) {
          if (!d) { E.quitar(0); fin(false, 'sin calendario tras 60 s'); return; }
          var tarjeta = E.diagnostico();
          var detalle = (d.ev ? 'próximo ' + new Date(d.ev.fecha).toISOString() : 'sin próximo partido (¿fuera de temporada?)') + ', tarjeta ' + (tarjeta.visible ? 'visible' : 'oculta') +
            ', ' + Math.round(JSON.stringify(d).length / 1024 * 10) / 10 + ' KB en caché';
          if (!d.ev) informe.avisos.push('mis equipos: ' + x.nombre + ' ' + detalle);
          E.quitar(0);
          fin(!d.ev || tarjeta.visible, detalle);
          return;
        }
        espera(500, sondear);
      })();
    });

    // ---- 3. Partido en vivo con datos fijos ----
    paso('mis equipos: partido en vivo (datos fijos)', function (fin) {
      E.demo('vivo:futbol,final:baloncesto,hoy:hockey');
      espera(900, function () {
        var f = document.getElementsByClassName('eq-fila'), vivo = document.getElementsByClassName('eq-envivo');
        var ok = f.length === 3 && vivo.length === 1 && !!E.caja();
        fin(ok, f.length + ' filas, ' + vivo.length + ' EN VIVO, caja ' + (E.caja() ? 'sí' : 'no'));
      });
    });

    // ---- 4. Tarjeta en cada posición del reloj y diseño del clima ----
    paso('mis equipos: tarjeta en cada posición y diseño del clima', function (fin) {
      E.demo('hoy,vivo,final');
      var posiciones = App.OPCIONES_RELOJ.posicion, disenos = App.OPCIONES_RELOJ.diseno, combos = [], fallos = [], i = 0, k, pildoras = 0, ocultas = 0;
      posiciones.forEach(function (p) { disenos.forEach(function (d) { combos.push([p, d]); }); });
      function rect(el) { var b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }
      function choca(a, b) { return a.x < b.x + b.w - 1 && a.x + a.w > b.x + 1 && a.y < b.y + b.h - 1 && a.y + a.h > b.y + 1; }
      (function siguiente() {
        if (i >= combos.length) {
          for (k in relojOriginal) App.setReloj(k, relojOriginal[k]);
          ponerRaw('reloj', previo.reloj);
          fin(!fallos.length, fallos.slice(0, 6).join('; ') || (combos.length + ' combinaciones sin choques (' + pildoras + ' con la píldora EN VIVO, ' + ocultas + ' con la tarjeta oculta por falta de sitio)'));
          return;
        }
        var c = combos[i++];
        App.setReloj('posicion', c[0]);
        App.setReloj('diseno', c[1]);
        espera(4300, function () {   // el reloj se mueve con una transición de 4 s
          var t = document.getElementById('equipos'), dg = E.diagnostico();
          // Sin sitio a ningún tamaño: píldora con lo EN VIVO (hay un partido en juego en la demostración) y, si ni así cabe, oculta.
          if (dg.oculta) { ocultas++; siguiente(); return; }
          if (!t || t.className.indexOf('visible') < 0) { fallos.push(c.join('/') + ': tarjeta sin mostrar'); siguiente(); return; }
          if (dg.modo === 'pildora') pildoras++;
          var q = rect(t), malos = [], hijos = document.getElementById('contenido').children, j;
          for (j = 0; j < hijos.length; j++) if (hijos[j].offsetWidth && choca(q, rect(hijos[j]))) malos.push(hijos[j].id);
          var fila = document.getElementById('barra-fila');
          if (fila && fila.children.length && choca(q, rect(fila))) malos.push('clima');
          if (q.x < 0 || q.y < 0 || q.x + q.w > 1920 || q.y + q.h > 1080) malos.push('fuera');
          if (malos.length) fallos.push(c.join('/') + ' tapa ' + malos.join('+'));
          siguiente();
        });
      })();
    });

    // ---- 5. Fallo de red: la tarjeta se oculta sin errores ----
    paso('mis equipos: fallo de red', function (fin) {
      E.demo(null);
      var x = elegidos.baloncesto || elegidos.futbol;
      if (!x) { fin(false, 'no hay equipo'); return; }
      ponerRaw('equipos', JSON.stringify({ activa: true, lista: [x] }));
      ponerRaw('equiposCache', null);
      E.reiniciar();
      var abrir = XMLHttpRequest.prototype.send, errores0 = App.errores().length;
      XMLHttpRequest.prototype.send = function () {
        var xhr = this, u = String(xhr.__u || '');
        if (u.indexOf('espn.com') < 0) return abrir.apply(this, arguments);
        setTimeout(function () { if (xhr.onerror) xhr.onerror(); }, 30);
      };
      var abrirOpen = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function (m, u) { this.__u = u; return abrirOpen.apply(this, arguments); };
      E.tic();
      espera(1500, function () {
        XMLHttpRequest.prototype.send = abrir;
        XMLHttpRequest.prototype.open = abrirOpen;
        var d = E.diagnostico(), nuevos = App.errores().length - errores0;
        fin(!d.visible && !d.filas && !nuevos, 'tarjeta ' + (d.visible ? 'VISIBLE' : 'oculta') + ', ' + nuevos + ' errores de JS');
      });
    });

    // ---- 6. Memoria ----
    paso('mis equipos: memoria antes y después', function (fin) {
      var antes = u.memoria(), n = 0;
      (function ciclo() {
        if (n++ >= 25) {
          E.demo(null);
          espera(500, function () {
            var despues = u.memoria();
            informe.memoriaEquipos = { antesMB: antes, despuesMB: despues };
            fin(antes === null || despues === null || despues - antes < 30, 'antes ' + u.textoMB(antes) + ', después ' + u.textoMB(despues) + ' (25 vueltas de la tarjeta)');
          });
          return;
        }
        E.demo(['hoy,vivo,final', 'final:hockey,descanso:futbol,manana:beisbol', 'largo,sin,vivo'][n % 3]);
        espera(120, ciclo);
      })();
    });

    // ---- 7. Dejar todo como estaba ----
    paso('mis equipos: restaurar lo guardado', function (fin) {
      E.demo(null);
      for (var k in relojOriginal) App.setReloj(k, relojOriginal[k]);
      ponerRaw('reloj', previo.reloj);
      ponerRaw('equipos', previo.equipos);
      ponerRaw('equiposCache', previo.cache);
      E.reiniciar();
      var ok = guardadoRaw('equipos') === previo.equipos && guardadoRaw('reloj') === previo.reloj;
      fin(ok, ok ? 'todo como estaba' : 'no quedó como estaba');
    });
  };
})();
