// Pasos de la autoprueba (js/autoprueba.js) para los álbumes editables (1.12.1): crear, miniatura, renombrar (sin
// teclado: se escribe el texto en el campo), agregar, quitar y devolver, quitar desde el panel ◀, USB ausente y
// eliminar. Trabaja con álbumes propios hechos de dibujos y un USB simulado; al final borra solo esos y deja los
// de la persona en su texto exacto.
window.AutopruebaAlbumes = function (paso, ayuda) {
  'use strict';

  var App = window.App, Menu = window.Menu, TECLA = window.TECLA;
  var espera = ayuda.espera, informe = ayuda.informe;
  var IME_LISTO = 65376;
  var MARCA = 'Autoprueba foto ', CLAVE_ANTES = 'autoprueba.escenaAntesAlbumes';
  var SIN_USB = 'file:///opt/media/USBDriveA1/autoprueba-no-existe.jpg';
  var id = null, idUsb = null, fotos = [], propiosAntes = null, descargadasAntes = null;

  function esDePrueba(a) {
    return a.items.length > 0 && (String(a.items[0].titulo).indexOf(MARCA) === 0 || a.items[0].uri === SIN_USB);
  }

  // Una corrida interrumpida deja los álbumes de prueba: se borran y vuelve el ambiente que estaba.
  (function () {
    var antes = null;
    try { antes = JSON.parse(localStorage.getItem(CLAVE_ANTES)); localStorage.removeItem(CLAVE_ANTES); } catch (e) { /* nada */ }
    var restos = App.misAmbientes().filter(esDePrueba);
    restos.forEach(function (a) { App.borrarAmbiente(a.id); });
    if (restos.length && antes) App.setEscena(antes);
  })();
  var escenaDeLaPersona = App.escena();

  function $(x) { return document.getElementById(x); }
  function tecla(k, donde) {
    var ev = document.createEvent('Event');
    ev.initEvent('keydown', true, true);
    ev.keyCode = k;
    (donde || document).dispatchEvent(ev);
  }
  function album(x) {
    var l = App.misAmbientes();
    for (var i = 0; i < l.length; i++) if (l[i].id === x) return l[i];
    return null;
  }
  function filas() { return [].slice.call(document.querySelectorAll('#menu-lista li')); }
  function textoDe(li) { var t = li.querySelector('.texto'); return t ? t.firstChild.textContent : ''; }
  function titulo() { var t = document.querySelector('#menu-titulo .tit'); return t ? t.textContent : ''; }
  // Espera a que se cumpla (con tope) y avisa si se cumplió.
  function cuando(cumple, listo, tope) {
    var t0 = Date.now();
    (function mirar() {
      var ok = cumple();
      if (ok || Date.now() - t0 > (tope || 6000)) { listo(ok); return; }
      espera(100, mirar);
    })();
  }

  // Una secuencia de movimientos por el menú: ['ir', texto] · ['tecla', código] · ['espera', ms] · función.
  // Si falta una fila, corta y devuelve qué faltaba.
  function recorrer(pasos, listo) {
    var i = 0;
    (function sig() {
      if (i >= pasos.length) { listo(); return; }
      var p = pasos[i++];
      if (typeof p === 'function') { p(); espera(80, sig); return; }
      if (p[0] === 'tecla') { tecla(p[1]); espera(220, sig); return; }
      if (p[0] === 'espera') { espera(p[1], sig); return; }
      var n = 0;
      (function mover() {
        var l = filas(), obj = -1, foco = -1;
        l.forEach(function (li, k) {
          if (obj < 0 && textoDe(li) === p[1]) obj = k;
          if (li.className.indexOf('foco') >= 0) foco = k;
        });
        if (obj < 0 || n++ > 80) { listo('falta la fila «' + p[1] + '» en «' + titulo() + '»'); return; }
        if (foco === obj) { espera(60, sig); return; }
        tecla(foco < obj ? TECLA.ABAJO : TECLA.ARRIBA);
        espera(80, mover);
      })();
    })();
  }

  function abrirMisAmbientes() {
    return [function () { Menu.cerrar(); }, ['espera', 400], ['tecla', TECLA.DER], ['espera', 500],
      ['ir', App.t().ambientes], ['tecla', TECLA.OK], ['ir', App.t().grupos.mios], ['tecla', TECLA.OK], ['espera', 400]];
  }

  function dibujar(color, n) {
    var c = document.createElement('canvas');
    c.width = 960;
    c.height = 640;
    var x = c.getContext('2d');
    x.fillStyle = color;
    x.fillRect(0, 0, 960, 640);
    x.fillStyle = '#fff';
    x.font = '200px sans-serif';
    x.fillText(String(n), 420, 390);
    return c.toDataURL('image/jpeg', 0.7);
  }
  function uris() { var a = album(id); return a ? a.items.map(function (i) { return fotos.indexOf(i.uri) + 1; }).join('') : ''; }

  paso('álbumes: crear uno de prueba y su miniatura', function (fin) {
    fotos = ['#2b5c8a', '#c98a4b', '#3f6e4a', '#7a3f6e'].map(function (color, i) { return dibujar(color, i + 1); });
    try { propiosAntes = localStorage.getItem('ambiente.misAmbientes'); } catch (e) { /* nada */ }
    try { localStorage.setItem(CLAVE_ANTES, JSON.stringify(escenaDeLaPersona)); } catch (e) { /* nada */ }
    descargadasAntes = window.Descargas ? window.Descargas.lista().length : 0;
    window.Fotos.simular({ usb: true, carpetas: [{ nombre: 'Autoprueba USB', origen: 'usb', uri: 'autoprueba-usb',
      archivos: [{ uri: fotos[3], titulo: MARCA + '4', tipo: 'imagen' }] }] });
    var antes = window.Miniaturas.diagnostico(), t0 = Date.now();
    id = App.crearAmbiente({ nombre: 'Autoprueba álbum', uri: '', modo: 'pantalla', paspartu: 'blanco', orden: 'ordenado', cadaSeg: 1800,
      items: fotos.slice(0, 3).map(function (u, i) { return { uri: u, tipo: 'imagen', titulo: MARCA + (i + 1) }; }) });
    App.setEscena(id);
    cuando(function () { return !!window.Miniaturas.de(album(id)); }, function (hecha) {
      var d = window.Miniaturas.de(album(id)) || '', ahora = window.Miniaturas.diagnostico();
      var enAlbumes = (localStorage.getItem('ambiente.misAmbientes') || '').indexOf(d.slice(0, 200)) >= 0;
      informe.albumes = { miniaturaCaracteres: d.length, miniaturaMs: ahora.msTotal - antes.msTotal, esperaMs: Date.now() - t0, guardadas: ahora.guardadas };
      fin(hecha && d.indexOf('data:image/jpeg') === 0 && !enAlbumes, 'miniatura de ' + d.length + ' caracteres en ' + informe.albumes.miniaturaMs + ' ms');
    }, 20000);
  }, 40000);

  paso('álbumes: la lista la lee ya hecha', function (fin) {
    var hechas, t0;
    recorrer(abrirMisAmbientes().slice(0, -2).concat([function () { hechas = window.Miniaturas.diagnostico().hechas; t0 = Date.now(); }, ['tecla', TECLA.OK], ['espera', 300]]), function (falta) {
      var fila = filas().filter(function (li) { return textoDe(li) === 'Autoprueba álbum'; })[0];
      var img = fila ? fila.querySelector('.mini img') : null;
      var ok = !falta && !!img && img.src.indexOf('data:image/jpeg') === 0 && window.Miniaturas.diagnostico().hechas === hechas;
      fin(ok, falta || (ok ? 'en la lista sin volver a abrir la foto' : 'la fila no tiene su miniatura'));
    });
  });

  paso('álbumes: renombrar (texto simulado)', function (fin) {
    var teclado = false;
    recorrer(abrirMisAmbientes().concat([['ir', 'Autoprueba álbum'], ['tecla', TECLA.DER], ['ir', App.t().cambiarNombre], ['tecla', TECLA.OK], ['espera', 400],
      function () {
        var campo = $('buscar');
        if (!campo) return;
        teclado = document.activeElement === campo;
        campo.value = 'Autoprueba_renombrado';
        tecla(IME_LISTO, campo);
        if (!teclado) { campo.focus(); tecla(IME_LISTO, campo); }
      }, ['espera', 400]]), function (falta) {
      var a = album(id), ok = !falta && !!a && a.nombre === 'Autoprueba renombrado' && titulo() === 'Autoprueba renombrado';
      if (!teclado) informe.avisos.push('álbumes: el teclado no se abrió solo al entrar en «Cambiar nombre»');
      fin(ok, falta || (a && a.nombre) + ' · teclado ' + (teclado ? 'abierto solo' : 'sin abrir'));
    });
  }, 30000);

  paso('álbumes: agregar, quitar y devolver', function (fin) {
    var trasAgregar, trasQuitar, vista = false;
    recorrer(abrirMisAmbientes().concat([['ir', 'Autoprueba renombrado'], ['tecla', TECLA.DER],
      ['ir', App.t().agregarFotos], ['tecla', TECLA.OK], ['espera', 700], ['ir', 'Autoprueba USB'], ['tecla', TECLA.OK],
      ['ir', MARCA + '4'], ['tecla', TECLA.OK], function () { trasAgregar = uris(); },
      ['tecla', TECLA.IZQ], ['tecla', TECLA.IZQ],
      ['ir', App.t().fotosAlbum], ['tecla', TECLA.OK], ['espera', 700], ['ir', MARCA + '2'], ['espera', 1600],
      function () {
        vista = ['fotoA', 'fotoB'].some(function (f) { return $(f).classList.contains('visible') && $(f).style.backgroundImage.indexOf(fotos[1].slice(0, 200)) >= 0; });
      },
      ['tecla', TECLA.OK], function () { trasQuitar = uris(); }, ['tecla', TECLA.OK]]), function (falta) {
      var ok = !falta && trasAgregar === '1234' && trasQuitar === '134' && uris() === '1234' && vista;
      fin(ok, falta || 'agregar ' + trasAgregar + ' · quitar ' + trasQuitar + ' · devolver ' + uris() + (vista ? '' : ' · la foto no se vio en grande'));
    });
  }, 40000);

  paso('álbumes: quitar la foto que se ve desde el panel ◀', function (fin) {
    var antes = null, primero = '', despues = null;
    recorrer([function () { Menu.cerrar(); App.setEscena(id); }, ['espera', 2500], function () { antes = (App.fotoVisible() || {}).uri; },
      ['tecla', TECLA.IZQ], ['espera', 500], ['ir', App.t().quitarEstaFoto], ['tecla', TECLA.OK], function () { primero = uris(); },
      ['ir', App.t().confirmarQuitar], ['tecla', TECLA.OK], ['espera', 2000], function () { despues = (App.fotoVisible() || {}).uri; },
      ['ir', App.t().editarAlbum], ['tecla', TECLA.IZQ], ['espera', 300]], function (falta) {
      var ok = !falta && !!antes && primero === '1234' && uris().length === 3 && uris().indexOf(String(fotos.indexOf(antes) + 1)) < 0 &&
        !!despues && despues !== antes && titulo() === album(id).nombre;
      fin(ok, falta || 'quedan ' + uris() + ' (se veía la ' + (fotos.indexOf(antes) + 1) + ', ahora la ' + (fotos.indexOf(despues) + 1) + ')');
    });
  }, 30000);

  paso('álbumes: sin USB se explica', function (fin) {
    var detalle = '';
    idUsb = App.crearAmbiente({ nombre: 'Autoprueba sin USB', uri: '', modo: 'pantalla', paspartu: 'blanco', items: [{ uri: SIN_USB, tipo: 'imagen' }] });
    window.Fotos.simular({ usb: false, carpetas: [] });
    recorrer(abrirMisAmbientes().concat([['ir', 'Autoprueba sin USB'], ['espera', 300], function () {
      var fila = filas().filter(function (li) { return textoDe(li) === 'Autoprueba sin USB'; })[0], s = fila && fila.querySelector('small');
      detalle = s ? s.textContent : '';
    }]), function (falta) {
      App.borrarAmbiente(idUsb);
      idUsb = null;
      fin(!falta && detalle.indexOf(App.t().sinUsb) >= 0, falta || detalle);
    });
  }, 30000);

  paso('álbumes: eliminar (segundo OK) sin tocar archivos', function (fin) {
    var tras1 = false;
    recorrer(abrirMisAmbientes().concat([['ir', 'Autoprueba renombrado'], ['tecla', TECLA.DER], ['ir', App.t().eliminarAlbum], ['tecla', TECLA.OK],
      function () { tras1 = !!album(id); }, ['tecla', TECLA.OK], ['espera', 500]]), function (falta) {
      var sigue = !!album(id), D = window.Descargas;
      var intactas = !D || D.lista().length === descargadasAntes;
      var sinMini = (localStorage.getItem('ambiente.miniaturas') || '').indexOf(id) < 0;
      var ok = !falta && tras1 && !sigue && intactas && sinMini;
      fin(ok, falta || (ok ? 'borrado; lo descargado intacto' : 'sigue ' + sigue + ', archivos ' + intactas + ', miniatura fuera ' + sinMini));
    });
  }, 30000);

  paso('álbumes: dejar todo como estaba', function (fin) {
    Menu.cerrar();
    window.Fotos.simular(null);
    App.misAmbientes().filter(esDePrueba).forEach(function (a) { App.borrarAmbiente(a.id); });
    id = null;
    if (App.escena() !== escenaDeLaPersona) App.setEscena(escenaDeLaPersona);
    espera(800, function () {
      try {
        if (propiosAntes === null) localStorage.removeItem('ambiente.misAmbientes');
        else localStorage.setItem('ambiente.misAmbientes', propiosAntes);
        localStorage.removeItem(CLAVE_ANTES);
      } catch (e) { /* nada */ }
      fin(true, 'borrados los de prueba');
    });
  });
};
