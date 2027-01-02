// Pasos de la autoprueba (js/autoprueba.js) para la 1.12: modo Cuadro, paredes, OK, ocultar por inactividad y
// paneles laterales. Crea un ambiente propio con obras dibujadas aquí y al final borra solo ese: lo de la
// persona no se toca (y el último paso de la autoprueba deja lo guardado como estaba).
window.AutopruebaCuadro = function (paso, ayuda) {
  'use strict';

  var App = window.App, Menu = window.Menu, TECLA = window.TECLA;
  var espera = ayuda.espera, informe = ayuda.informe, memoria = ayuda.memoria, textoMB = ayuda.textoMB;
  var FORMAS = { '4:3': 4 / 3, '1.85': 1.85, '2.3': 2.3, '2:3': 2 / 3 };
  // Tabla de la especificación: dónde van los widgets según el grosor del paspartú y la proporción de la obra.
  var TABLA = {
    fino: { '4:3': 'banda', '1.85': 'banda', '2.3': 'banda', '2:3': 'lados' },
    medio: { '4:3': 'lados', '1.85': 'banda', '2.3': 'banda', '2:3': 'lados' },
    grueso: { '4:3': 'lados', '1.85': 'banda', '2.3': 'banda', '2:3': 'lados' }
  };
  var id = null, obras = {}, ocultarOriginal = null, propiosAntes = null;
  var NOMBRE = 'Autoprueba Cuadro', CLAVE_ANTES = 'autoprueba.escenaAntes';

  // Una corrida interrumpida (la app se cerró a mitad) deja el ambiente de prueba guardado y elegido: se borra y
  // vuelve el que estaba. Va aquí, antes de que la autoprueba anote cómo estaba todo.
  (function () {
    var antes = null;
    try { antes = JSON.parse(localStorage.getItem(CLAVE_ANTES)); localStorage.removeItem(CLAVE_ANTES); } catch (e) { /* nada */ }
    var restos = App.misAmbientes().filter(function (a) { return a.nombre === NOMBRE && a.uri === 'autoprueba'; });
    restos.forEach(function (a) { App.borrarAmbiente(a.id); });
    if (restos.length && antes) App.setEscena(antes);
  })();
  var escenaDeLaPersona = App.escena();

  function $(x) { return document.getElementById(x); }
  function tecla(k) {
    var ev = document.createEvent('Event');
    ev.initEvent('keydown', true, true);
    ev.keyCode = k;
    document.dispatchEvent(ev);
  }
  function opacidad(x) {
    var e = $(x);
    if (!e) return 0;
    var s = getComputedStyle(e);
    return s.display === 'none' || s.visibility === 'hidden' ? 0 : parseFloat(s.opacity);
  }
  function obra() {
    var m = document.querySelector('#cuadros .pieza');
    if (!m) return '';
    var r = m.getBoundingClientRect();
    return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(',');
  }
  // En la TV los fundidos empiezan tarde: en vez de un tiempo fijo, se espera a que se cumpla (con tope).
  function cuando(cumple, listo) {
    var t0 = Date.now();
    (function mirar() {
      if (cumple() || Date.now() - t0 > 5000) { listo(); return; }
      espera(150, mirar);
    })();
  }
  function fundido(x, visible) { return function () { return visible ? opacidad(x) > 0.99 : opacidad(x) < 0.01; }; }
  // El menú abierto del todo y quieto: dos medidas iguales seguidas.
  function menuQuieto(listo) {
    var antes = '';
    cuando(function () {
      var r = $('menu').getBoundingClientRect(), ahora = [r.left, r.top, r.width, r.height].join(',');
      var quieto = Menu.abierto() && opacidad('menu') > 0.99 && ahora === antes;
      antes = ahora;
      return quieto;
    }, listo);
  }
  // Peor intervalo entre cuadros hasta que se llame a lo devuelto, que responde { n, peor, ms }.
  function contarCuadros() {
    var n = 0, peor = 0, ult = 0, t0 = Date.now(), vivo = true;
    (function cuenta(t) {
      if (!vivo) return;
      if (ult) { n++; if (t - ult > peor) peor = t - ult; }
      ult = t || 0;
      requestAnimationFrame(cuenta);
    })(0);
    return function () { vivo = false; return { n: n, peor: Math.round(peor), ms: Date.now() - t0 }; };
  }
  function dibujar(asp) {
    var c = document.createElement('canvas');
    c.height = 600; c.width = Math.round(600 * asp);
    var x = c.getContext('2d'), g = x.createLinearGradient(0, 0, c.width, c.height);
    g.addColorStop(0, '#2b5c8a'); g.addColorStop(0.5, '#c98a4b'); g.addColorStop(1, '#3f6e4a');
    x.fillStyle = g;
    x.fillRect(0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.7);
  }
  function item(forma) { return { uri: obras[forma], tipo: 'imagen', titulo: 'Obra de prueba ' + forma, autor: 'Autoprueba', licencia: 'CC0' }; }

  // Aplica al ambiente de prueba y espera a que la obra esté en pantalla.
  function poner(forma, paspartu, grosor, pared, listo) {
    App.actualizarAmbiente(id, { items: [item(forma)], modo: 'cuadro', paspartu: paspartu, grosor: grosor, pared: pared });
    espera(1100, listo);
  }

  // Lo que no cabe en la capa de widgets.
  function cortes() {
    var mal = [];
    var fila = document.querySelector('.capa-fila');
    if (fila && fila.offsetWidth && fila.scrollWidth > fila.clientWidth + 1) mal.push('la banda no cabe');
    [].slice.call(document.querySelectorAll('.capa-col .c-sec')).forEach(function (s) {
      if (s.offsetWidth && s.scrollWidth > s.clientWidth + 1) mal.push('no cabe ' + s.className);
    });
    return mal;
  }

  function enOrden(lista, hacer, listo) {
    var i = 0;
    (function sig() {
      if (i >= lista.length) { listo(); return; }
      hacer(lista[i++], sig);
    })();
  }

  paso('cuadro: obras de prueba', function (fin) {
    Object.keys(FORMAS).forEach(function (f) { obras[f] = dibujar(FORMAS[f]); });
    try { propiosAntes = localStorage.getItem('ambiente.misAmbientes'); } catch (e) { /* nada */ }
    try { localStorage.setItem(CLAVE_ANTES, JSON.stringify(escenaDeLaPersona)); } catch (e) { /* nada */ }
    id = App.crearAmbiente({ nombre: NOMBRE, uri: 'autoprueba', modo: 'cuadro', paspartu: 'crema', items: [item('4:3')] });
    App.setEscena(id);
    espera(1500, function () { fin(!!obra() && !!window.Capa && window.Capa.diagnostico().activo, 'obra en ' + obra()); });
  });

  // 1.12.1: en el cuadro, el video, el fotograma, las fotos y la sombra quedan tapados y se quitan (menos capas en la TV).
  paso('cuadro: las capas tapadas se quitan y vuelven al cambiar de modo', function (fin) {
    var CAPAS = ['video', 'quieto', 'fotos', 'sombra'], mal = [];
    function quitadas() { return CAPAS.filter(function (x) { return getComputedStyle($(x)).display === 'none'; }).length; }
    function ver(cuando_, esperadas) { if (quitadas() !== esperadas) mal.push(cuando_ + ': ' + quitadas() + ' quitadas'); }
    var video = App.escenas().filter(function (e) { return e.tipo === 'video'; })[0];
    espera(1200, function () {
      ver('en el cuadro', 4);
      App.actualizarAmbiente(id, { modo: 'pantalla' });
      ver('al pasar a pantalla completa', 0);
      cuando(fundido('fotos', true), function () {
        if (opacidad('fotos') < 0.99) mal.push('en pantalla completa no se ven las fotos');
        if (opacidad('sombra') < 0.99) mal.push('en pantalla completa no hay sombra');
        App.setEscena(video.id);
        ver('al pasar a un video', 0);
        espera(1500, function () {
          // (un navegador sin H.264 cambia el video por la aurora, que no lleva sombra)
          if (document.body.classList.contains('tipo-video') && opacidad('sombra') < 0.99) mal.push('en el video no hay sombra');
          App.actualizarAmbiente(id, { modo: 'cuadro' });
          App.setEscena(id);
          espera(2600, function () {
            ver('de vuelta al cuadro', 4);
            fin(!mal.length && !!obra(), mal.join('; ') || 'quitadas en el cuadro, presentes en foto y video');
          });
        });
      });
    });
  }, 30000);

  paso('cuadro: lados o banda según la proporción', function (fin) {
    var casos = [], mal = [];
    Object.keys(TABLA).forEach(function (g) { Object.keys(FORMAS).forEach(function (f) { casos.push([g, f]); }); });
    enOrden(casos, function (c, sig) {
      poner(c[1], 'crema', c[0], 'ninguna', function () {
        var d = window.Capa.diagnostico(), donde = d.lados ? 'lados' : 'banda';
        if (donde !== TABLA[c[0]][c[1]]) mal.push(c[0] + ' ' + c[1] + ': ' + donde);
        sig();
      });
    }, function () { fin(!mal.length, mal.join('; ') || casos.length + ' casos como en la tabla'); });
  }, 60000);

  paso('cuadro: los 6 paspartús, a los lados y en banda', function (fin) {
    var casos = [], mal = [];
    App.PASPARTUS.forEach(function (p) { casos.push([p, '4:3'], [p, '2.3']); });
    enOrden(casos, function (c, sig) {
      poner(c[1], c[0], 'medio', 'ninguna', function () {
        if (opacidad('capa') < 0.99) mal.push(c[0] + ': la capa no se ve');
        cortes().forEach(function (m) { mal.push(c[0] + ' ' + c[1] + ': ' + m); });
        sig();
      });
    }, function () { fin(!mal.length, mal.join('; ') || casos.length + ' casos sin cortes'); });
  }, 60000);

  // Cuadros por segundo mientras la capa se funde (OK dos veces), con cada pared. Antes se pone cada una una vez:
  // la primera vez la TV tiene que pintarla (y la primera de todas, preparar lo que comparten), y eso se anota aparte.
  paso('cuadro: fps y memoria con cada pared', function (fin) {
    var datos = [], mal = [], alPonerla = {};
    enOrden(App.PAREDES, function (p, sig) {
      var parar = contarCuadros();
      poner('4:3', 'crema', 'medio', p, function () { alPonerla[p] = parar().peor; sig(); });
    }, function () {
      enOrden(App.PAREDES, function (p, sig) {
        poner('4:3', 'crema', 'medio', p, function () {
          var parar = contarCuadros();
          tecla(TECLA.OK);
          espera(1300, function () {
            tecla(TECLA.OK);
            espera(1300, function () {
              var c = parar();
              datos.push(p + ' ' + Math.round(c.n * 1000 / c.ms) + ' fps, peor ' + c.peor + ' ms (al ponerla ' + alPonerla[p] + ' ms), ' + textoMB(memoria()));
              cortes().forEach(function (m) { mal.push(p + ': ' + m); });
              sig();
            });
          });
        });
      }, function () {
        informe.paredes = datos;
        fin(!mal.length, (mal.length ? mal.join('; ') + ' · ' : '') + datos.join(' | '));
      });
    });
  }, 90000);

  paso('cuadro: OK oculta widgets y crédito sin mover la obra', function (fin) {
    var mal = [];
    poner('2.3', 'crema', 'medio', 'ninguna', function () {
      var antes = obra();
      tecla(TECLA.OK);
      cuando(function () { return fundido('capa', false)() && fundido('credito', false)(); }, function () {
        if (opacidad('capa') > 0.01) mal.push('los widgets siguen a la vista');
        if (opacidad('credito') > 0.01) mal.push('el crédito sigue a la vista');
        if (obra() !== antes) mal.push('la obra se movió con OK');
        tecla(TECLA.OK);
        cuando(fundido('capa', true), function () {
          if (opacidad('capa') < 0.99) mal.push('OK no los devolvió');
          tecla(TECLA.DER);
          cuando(fundido('capa', false), function () {
            if (!Menu.abierto()) mal.push('el menú no se abrió con ▶');
            else if (opacidad('capa') > 0.01) mal.push('con el menú abierto siguen los widgets');
            if (obra() !== antes) mal.push('la obra se movió con el menú');
            Menu.cerrar();
            tecla(TECLA.IZQ);
            menuQuieto(function () {
              if (obra() !== antes) mal.push('la obra se movió con el panel ◀');
              Menu.cerrar();
              cuando(fundido('capa', true), function () { fin(!mal.length, mal.join('; ') || 'obra en ' + antes); });
            });
          });
        });
      });
    });
  });

  paso('ocultar por inactividad (reloj simulado)', function (fin) {
    var mal = [], guardadoAntes = null;
    ocultarOriginal = App.ocultarInactivo();
    try { guardadoAntes = localStorage.getItem('ambiente.ocultarInactivo'); } catch (e) { /* nada */ }
    App.setOcultarInactivo(10);
    function oculto() { return document.body.classList.contains('oculto'); }
    App.sinUsar(9.9);
    espera(1200, function () {
      if (oculto()) mal.push('se ocultó antes de tiempo');
      App.sinUsar(10);
      espera(1400, function () {
        if (!oculto() || opacidad('capa') > 0.01) mal.push('no se ocultó a los 10 min');
        tecla(TECLA.DER);
        espera(1400, function () {
          if (oculto() || opacidad('capa') < 0.99) mal.push('la primera tecla no los devolvió');
          if (Menu.abierto()) { mal.push('la primera tecla además abrió el menú'); Menu.cerrar(); }
          App.setOcultarInactivo(0);
          App.sinUsar(60);
          espera(1200, function () {
            if (oculto()) mal.push('desactivado y se ocultó igual');
            App.setOcultarInactivo(ocultarOriginal);
            // Quien nunca eligió el tiempo se queda sin la clave guardada.
            try { if (guardadoAntes === null) localStorage.removeItem('ambiente.ocultarInactivo'); } catch (e) { /* nada */ }
            App.sinUsar(0); // los dos temporizadores (ocultar y atenuar) vuelven a contar desde cero
            fin(!mal.length, mal.join('; ') || '10 min, primera tecla y desactivado');
          });
        });
      });
    });
  });

  paso('paneles laterales: medidas de la tarjeta', function (fin) {
    var mal = [];
    function medir(donde, derecha) {
      var r = $('menu').getBoundingClientRect();
      var borde = derecha ? window.innerWidth - r.right : r.left;
      if (Math.round(r.width) !== 520) mal.push(donde + ': ancho ' + Math.round(r.width));
      if (Math.round(borde) !== 48 || Math.round(r.top) !== 48) mal.push(donde + ': a ' + Math.round(borde) + ' y ' + Math.round(r.top) + ' px');
      if (r.height > 985) mal.push(donde + ': alto ' + Math.round(r.height));
      return Math.round(r.height);
    }
    tecla(TECLA.DER);
    menuQuieto(function () {
      // Sin menú no se sigue: un OK aquí ocultaría los widgets en vez de entrar en la primera fila.
      if (!Menu.abierto()) { fin(false, 'el menú no se abrió con ▶'); return; }
      var alto = medir('menú', false);
      var iconos = document.querySelectorAll('#menu-lista .icono').length;
      if (!iconos) mal.push('la raíz no tiene iconos');
      tecla(TECLA.OK);
      cuando(function () { return !document.querySelectorAll('#menu-lista .icono').length; }, function () {
        menuQuieto(function () {
          if (document.querySelectorAll('#menu-lista .icono').length) mal.push('un submenú tiene iconos');
          Menu.cerrar();
          tecla(TECLA.IZQ);
          menuQuieto(function () {
            medir('panel ◀', true);
            if (!document.querySelector('#menu-titulo .obra')) mal.push('el panel ◀ no muestra la obra');
            Menu.cerrar();
            espera(400, function () { fin(!mal.length, mal.join('; ') || 'menú de ' + alto + ' px de alto'); });
          });
        });
      });
    });
  });

  // Del Cuadro a la Galería con el panel ◀ (como lo hace la persona): ningún cuadro queda encima del reloj.
  paso('cuadro a galería: los cuadros dejan libre el reloj', function (fin) {
    poner('4:3', 'crema', 'medio', 'ninguna', function () {
      tecla(TECLA.IZQ);
      espera(700, function () {
        App.olvidarCajaReloj();
        App.actualizarAmbiente(id, { items: [item('4:3'), item('2:3'), item('1.85')], modo: 'galeria' });
        espera(900, function () {
          Menu.cerrar();
          espera(4500, function () {
            var r = $('contenido').getBoundingClientRect(), piezas = document.querySelectorAll('#cuadros .pieza'), mal = [];
            [].slice.call(piezas).forEach(function (p, i) {
              var q = p.getBoundingClientRect();
              if (Math.min(q.right, r.right) - Math.max(q.left, r.left) > 4 && Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) > 4)
                mal.push('el cuadro ' + (i + 1) + ' tapa el reloj');
            });
            if (!piezas.length) mal.push('no hay cuadros');
            if (!r.width) mal.push('no se ve el reloj');
            fin(!mal.length, mal.join('; ') || piezas.length + ' cuadros fuera del reloj');
          });
        });
      });
    });
  });

  // Una obra descargada cuyo archivo falta se salta sin avisar y queda en el diagnóstico (también si faltan todas).
  paso('cuadro: una obra que falta se salta sin avisos', function (fin) {
    var mal = [], falta = function (n) { return { uri: 'falta-autoprueba-' + n + '.jpg', tipo: 'imagen', dl: 'falta-' + n }; };
    var aviso = $('aviso');
    aviso.textContent = '';
    function anotada(uri) { return App.fallos().some(function (f) { return f.uri === uri; }); }
    function mirar(caso) { if (aviso.textContent === App.t().albumSinArchivos) { mal.push(caso + ': salió el aviso'); aviso.textContent = ''; } }
    enOrden(['cuadro', 'pantalla'], function (modo, sig) {
      var n = modo === 'cuadro' ? 1 : 3;
      App.actualizarAmbiente(id, { items: [falta(n), item('4:3')], modo: modo, orden: 'ordenado' });
      espera(2500, function () {
        var seVe = modo === 'cuadro' ? !!obra() : ['fotoA', 'fotoB'].some(function (f) { return $(f).classList.contains('visible') && $(f).style.backgroundImage.indexOf('data:') >= 0; });
        if (!seVe) mal.push(modo + ': no pasó a la siguiente');
        if (!anotada(falta(n).uri)) mal.push(modo + ': el fallo no quedó anotado');
        mirar(modo);
        App.actualizarAmbiente(id, { items: [falta(n), falta(n + 1)] });
        espera(2500, function () { mirar(modo + ' sin ninguna'); sig(); });
      });
    }, function () { fin(!mal.length, mal.join('; ') || 'se salta en silencio y queda anotada'); });
  }, 30000);

  paso('cuadro: borrar el ambiente de prueba', function (fin) {
    if (id) App.borrarAmbiente(id);
    id = null;
    espera(800, function () {
      // Al guardar, la app completa los ambientes antiguos (p. ej. «pared»): lo de la persona vuelve a su texto exacto.
      try {
        if (propiosAntes === null) localStorage.removeItem('ambiente.misAmbientes');
        else localStorage.setItem('ambiente.misAmbientes', propiosAntes);
        localStorage.removeItem(CLAVE_ANTES);
      } catch (e) { /* nada */ }
      fin(true, 'borrado');
    });
  });
};
