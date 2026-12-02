// Menú lateral: se abre con ▶ y se navega con la cruceta.
(function () {
  'use strict';

  var App = window.App;
  var S = window.AMBIENTE || {};
  var TECLA = window.TECLA;
  var IME_LISTO = 65376, IME_CANCELAR = 65385; // teclas del teclado en pantalla de Tizen

  var $ = function (id) { return document.getElementById(id); };
  var menu = $('menu'), lista = $('menu-lista'), titulo = $('menu-titulo');

  var abierto = false;
  var pila = ['raiz'];       // niveles abiertos; el último es el visible
  var foco = 0;
  var items = [];
  // Buscadores del menú (ciudades y radios). estado: '', 'buscando', 'vacio', 'error'
  var busquedas = {
    ciudad: { texto: '', estado: '', resultados: [], nivel: 'ubicacion', pista: 'buscarCiudad' },
    radio: { texto: '', estado: '', resultados: [], nivel: 'musica', pista: 'buscarRadio' }
  };
  var fotos = { estado: '', carpetas: [] };                 // estado: '', 'buscando', 'listo'
  var musicaUsb = { estado: '', carpetas: [] };
  var temporizadorCierre = null;

  function nivel() { return pila[pila.length - 1]; }

  // ---------- Contenido de cada nivel ----------
  function nombreEscenaActual() {
    var l = App.escenas();
    for (var i = 0; i < l.length; i++) if (l[i].id === App.escena()) return l[i].nombre;
    return '';
  }

  // Lista de opciones con ✓ para un ajuste del reloj (tipo, fuente, tamaño, posición).
  function opcionesReloj(clave) {
    var t = App.t();
    App.OPCIONES_RELOJ[clave].forEach(function (op) {
      items.push({
        texto: t.opciones[clave][op],
        fuente: clave === 'fuente' ? op : null,
        marcado: App.reloj()[clave] === op,
        previa: function () { App.previewReloj(clave, op); },
        accion: function () { App.setReloj(clave, op); }
      });
    });
  }

  var NIVELES = {
    raiz: function (t) {
      var r = App.reloj();
      items.push({ texto: t.ambientes, valor: nombreEscenaActual(), sub: 'ambientes' });
      items.push({ texto: t.crearAmbiente, sub: 'crear' });
      items.push({ texto: t.musica, valor: nombreMusica(t), sub: 'musica' });
      items.push({ texto: t.relojClima, valor: t.opciones.tipo[r.tipo], sub: 'reloj' });
      items.push({ texto: t.ubicacion, valor: App.ubicacion().nombre, sub: 'ubicacion' });
      items.push({ texto: t.idioma, valor: t.nombreIdioma, sub: 'idioma' });
      items.push({ texto: t.version, valor: App.VERSION, info: true });
      items.push({ texto: t.creador, valor: App.CREADOR, info: true });
      return t.menu;
    },

    ambientes: function (t) {
      App.escenas().forEach(function (e) {
        items.push({
          texto: e.nombre,
          detalle: e.propio ? t.misAmbientes + ' · ' + t.nFotos(e.fotos.length) : (e.detalle || null),
          marcado: e.id === App.escena(),
          accion: function () { App.setEscena(e.id); }
        });
      });
      return t.ambientes;
    },

    crear: function (t) {
      if (fotos.estado === 'buscando') items.push({ texto: t.buscandoFotos, info: true });
      if (fotos.estado === 'listo' && !fotos.carpetas.length) {
        items.push({ texto: t.sinFotos, info: true });
        items.push({ texto: typeof tizen === 'undefined' ? t.soloEnTv : t.conectaUsb, info: true });
      }
      fotos.carpetas.forEach(function (c) {
        items.push({
          texto: c.nombre,
          detalle: t.origen[c.origen] + ' · ' + t.nFotos(c.fotos.length),
          accion: function () {
            var id = App.crearAmbiente(c);
            App.setEscena(id);
            App.aviso(t.creado(c.nombre));
            pila = ['raiz', 'ambientes'];
            foco = 0;
          }
        });
      });
      var mios = App.misAmbientes();
      if (mios.length) {
        items.push({ separador: true });
        mios.forEach(function (a) {
          items.push({
            texto: t.eliminar(a.nombre),
            peligro: true,
            accion: function () { App.borrarAmbiente(a.id); App.aviso(t.eliminado(a.nombre)); }
          });
        });
      }
      return t.crearAmbiente;
    },

    reloj: function (t) {
      var r = App.reloj();
      items.push({ texto: t.tipoReloj, valor: t.opciones.tipo[r.tipo], sub: 'reloj:tipo' });
      items.push({ texto: t.fuente, valor: t.opciones.fuente[r.fuente], sub: 'reloj:fuente' });
      items.push({ texto: t.tamano, valor: t.opciones.tamano[r.tamano], sub: 'reloj:tamano' });
      items.push({ texto: t.posicion, valor: t.opciones.posicion[r.posicion], sub: 'reloj:posicion' });
      items.push({ texto: t.mostrarFecha, valor: r.fecha ? t.si : t.no, interruptor: r.fecha,
        accion: function () { App.setReloj('fecha', !App.reloj().fecha); } });
      items.push({ texto: t.mostrarClima, valor: r.clima ? t.si : t.no, interruptor: r.clima,
        accion: function () { App.setReloj('clima', !App.reloj().clima); } });
      items.push({ texto: t.mostrarMusica, valor: r.musica ? t.si : t.no, interruptor: r.musica,
        accion: function () { App.setReloj('musica', !App.reloj().musica); } });
      return t.relojClima;
    },
    'reloj:tipo': function (t) { opcionesReloj('tipo'); return t.tipoReloj; },
    'reloj:fuente': function (t) { opcionesReloj('fuente'); return t.fuente; },
    'reloj:tamano': function (t) { opcionesReloj('tamano'); return t.tamano; },
    'reloj:posicion': function (t) { opcionesReloj('posicion'); return t.posicion; },

    ubicacion: function (t) {
      itemsBusqueda('ciudad', t, itemCiudad);
      (S.ciudades || []).forEach(function (c) { items.push(itemCiudad(c)); });
      return t.ubicacion;
    },

    musica: function (t) {
      var M = window.Musica, actual = M.actual();
      items.push({
        texto: t.sinMusica,
        marcado: !actual,
        accion: function () { M.detener(); }
      });
      items.push({ texto: t.miMusica, sub: 'musica:usb',
        valor: actual && actual.tipo === 'usb' ? actual.nombre : '' });
      items.push({ separador: true });
      itemsBusqueda('radio', t, itemRadio);
      M.radios().forEach(function (r) { items.push(itemRadio(r)); });
      return t.musica;
    },

    'musica:usb': function (t) {
      var M = window.Musica, actual = M.actual();
      if (musicaUsb.estado === 'buscando') items.push({ texto: t.buscandoMusica, info: true });
      if (musicaUsb.estado === 'listo' && !musicaUsb.carpetas.length) {
        items.push({ texto: t.noHayMusica, info: true });
        items.push({ texto: typeof tizen === 'undefined' ? t.soloEnTv : t.conectaUsbMusica, info: true });
      }
      musicaUsb.carpetas.forEach(function (c) {
        items.push({
          texto: c.nombre,
          detalle: t.origen[c.origen] + ' · ' + t.nCanciones(c.archivos.length),
          marcado: !!actual && actual.tipo === 'usb' && actual.uri === c.uri,
          accion: function () { M.reproducirCarpeta(c); }
        });
      });
      return t.miMusica;
    },

    idioma: function (t) {
      [['es', 'Español'], ['en', 'English']].forEach(function (par) {
        items.push({
          texto: par[1],
          marcado: App.idioma() === par[0],
          accion: function () { App.setIdioma(par[0]); }
        });
      });
      return t.idioma;
    }
  };

  function construir() {
    items = [];
    titulo.textContent = NIVELES[nivel()](App.t());
    titulo.classList.toggle('con-atras', pila.length > 1);
  }

  // Campo de búsqueda + estado + resultados de un buscador.
  function itemsBusqueda(tipo, t, crearItem) {
    var b = busquedas[tipo];
    items.push({ buscar: tipo });
    if (b.estado === 'buscando') items.push({ texto: t.buscando, info: true });
    if (b.estado === 'vacio') items.push({ texto: t.sinResultados, info: true });
    if (b.estado === 'error') items.push({ texto: t.sinConexion, info: true });
    b.resultados.forEach(function (r) {
      var it = crearItem(r);
      it.resultado = true;
      items.push(it);
    });
    items.push({ separador: true });
  }

  function nombreMusica(t) {
    var M = window.Musica;
    if (!M || !M.actual()) return t.musicaApagada;
    return M.actual().nombre + (M.pausada() ? ' · ' + t.pausada : '');
  }

  function itemRadio(r) {
    var actual = window.Musica.actual();
    return {
      texto: r.nombre,
      detalle: r.detalle,
      marcado: !!actual && actual.tipo === 'radio' && actual.url === r.url,
      accion: function () { window.Musica.reproducirRadio(r); }
    };
  }

  function itemCiudad(c) {
    var u = App.ubicacion();
    var marcado = u && Math.abs(u.lat - c.lat) < 0.01 && Math.abs(u.lon - c.lon) < 0.01;
    return {
      texto: c.nombre,
      detalle: c.detalle,
      marcado: marcado,
      accion: function () {
        App.setUbicacion({ nombre: c.nombre, lat: c.lat, lon: c.lon });
        App.aviso(App.t().ubicacion + ': ' + c.nombre);
      }
    };
  }

  // ---------- Dibujo ----------
  function enfocable(i) { var it = items[i]; return it && !it.info && !it.separador; }

  function primerEnfocable() {
    for (var i = 0; i < items.length; i++) if (enfocable(i)) return i;
    return 0;
  }

  function pintar() {
    construir();
    if (!enfocable(foco)) foco = primerEnfocable();
    lista.innerHTML = '';
    items.forEach(function (it, i) {
      var li = document.createElement('li');
      var clases = [];
      if (it.separador) { li.className = 'separador'; lista.appendChild(li); return; }
      if (it.info) clases.push('info');
      if (i === foco) clases.push('foco');

      if (it.buscar) {
        clases.push('buscar');
        var input = document.createElement('input');
        input.type = 'text';
        input.id = 'buscar';
        input.setAttribute('data-tipo', it.buscar);
        input.placeholder = App.t()[busquedas[it.buscar].pista];
        input.value = busquedas[it.buscar].texto;
        input.setAttribute('autocomplete', 'off');
        li.appendChild(input);
      } else {
        var texto = document.createElement('span');
        texto.className = 'texto';
        texto.textContent = it.texto;
        if (it.fuente) texto.className += ' muestra-' + it.fuente;
        if (it.detalle) {
          var det = document.createElement('small');
          det.textContent = it.detalle;
          texto.appendChild(det);
        }
        li.appendChild(texto);
        if (it.valor) {
          var valor = document.createElement('span');
          valor.className = 'valor';
          valor.textContent = it.valor;
          li.appendChild(valor);
        }
        if (it.sub) clases.push('con-sub');
        if (it.marcado) clases.push('marcado');
        if (it.peligro) clases.push('peligro');
        if (typeof it.interruptor === 'boolean') clases.push(it.interruptor ? 'encendido' : 'apagado');
      }
      li.className = clases.join(' ');
      lista.appendChild(li);
    });
    var el = lista.children[foco];
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }

  function mover(paso) {
    var i = foco;
    for (var n = 0; n < items.length; n++) {
      i += paso;
      if (i < 0 || i >= items.length) return; // sin vuelta: se queda en el borde
      if (enfocable(i)) {
        foco = i;
        if (items[i].previa) items[i].previa(); // vista previa al pasar por la opción
        pintar();
        return;
      }
    }
  }

  // ---------- Buscadores ----------
  function buscarCiudades(texto, listo) {
    var url = 'https://geocoding-api.open-meteo.com/v1/search?count=6&format=json&language=' +
      App.idioma() + '&name=' + encodeURIComponent(texto);
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    xhr.timeout = 15000;
    xhr.onload = function () {
      try {
        listo(null, (JSON.parse(xhr.responseText).results || []).map(function (c) {
          return {
            nombre: c.name,
            detalle: [c.admin1, c.country].filter(Boolean).join(', '),
            lat: c.latitude, lon: c.longitude
          };
        }));
      } catch (e) { listo(e); }
    };
    xhr.onerror = xhr.ontimeout = function () { listo(new Error('red')); };
    xhr.send();
  }

  var BUSCADORES = {
    ciudad: buscarCiudades,
    radio: function (texto, listo) { window.Musica.buscarRadios(texto, listo); }
  };

  function primerResultado() {
    for (var i = 0; i < items.length; i++) if (items[i].resultado) return i;
    return primerEnfocable();
  }

  function buscar(tipo, texto) {
    var b = busquedas[tipo];
    texto = (texto || '').trim();
    b.texto = texto;
    if (texto.length < 2) return;
    b.estado = 'buscando';
    b.resultados = [];
    foco = 0;
    pintar();
    BUSCADORES[tipo](texto, function (err, resultados) {
      if (b.texto !== texto) return; // llegó tarde: ya se buscó otra cosa
      b.resultados = resultados || [];
      b.estado = err ? 'error' : (b.resultados.length ? '' : 'vacio');
      if (abierto && nivel() === b.nivel) {
        construir();
        foco = primerResultado(); // primer resultado (o lo que sigue al buscador)
        pintar();
      }
    });
  }

  // ---------- Búsqueda de fotos para "Crear ambiente" ----------
  function buscarFotos() {
    fotos.estado = 'buscando';
    fotos.carpetas = [];
    window.Fotos.buscarCarpetas(function (carpetas) {
      fotos.estado = 'listo';
      fotos.carpetas = carpetas;
      if (abierto && nivel() === 'crear') { foco = primerEnfocable(); pintar(); }
    });
  }

  // ---------- Búsqueda de música en USB ----------
  function buscarMusicaUsb() {
    musicaUsb.estado = 'buscando';
    musicaUsb.carpetas = [];
    window.Fotos.buscarMusica(function (carpetas) {
      musicaUsb.estado = 'listo';
      musicaUsb.carpetas = carpetas;
      if (abierto && nivel() === 'musica:usb') {
        construir();
        foco = primerEnfocable();
        for (var i = 0; i < items.length; i++) if (items[i].marcado) { foco = i; break; }
        pintar();
      }
    });
  }

  // ---------- Abrir, cerrar y navegar ----------
  function programarCierre() {
    clearTimeout(temporizadorCierre);
    temporizadorCierre = setTimeout(cerrar, 30000);
  }

  function abrir() {
    abierto = true;
    pila = ['raiz'];
    foco = 0;
    pintar();
    $('aviso').classList.remove('visible');
    menu.classList.add('abierto');
    menu.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-abierto');
    programarCierre();
  }

  function cerrar() {
    if (!abierto) return;
    abierto = false;
    App.restaurarReloj();
    var input = $('buscar');
    if (input) input.blur();
    menu.classList.remove('abierto');
    menu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-abierto');
    clearTimeout(temporizadorCierre);
  }

  function entrar(sub) {
    pila.push(sub);
    foco = 0;
    if (sub === 'crear') buscarFotos();
    if (sub === 'musica:usb') buscarMusicaUsb();
    // Empieza sobre la opción activa, si la hay.
    construir();
    for (var i = 0; i < items.length; i++) if (items[i].marcado) { foco = i; break; }
    pintar();
  }

  function atras() {
    if (pila.length === 1) { cerrar(); return; }
    var origen = pila.pop();
    App.restaurarReloj(); // descarta una vista previa que no se confirmó con OK
    construir();
    foco = 0;
    for (var i = 0; i < items.length; i++) if (items[i].sub === origen) foco = i;
    pintar();
  }

  function activar() {
    var it = items[foco];
    if (!it) return;
    if (it.sub) { entrar(it.sub); return; }
    if (it.buscar) { var input = $('buscar'); if (input) input.focus(); return; }
    if (it.accion) { it.accion(); pintar(); }
  }

  function teclaEnBuscador(ev, input) {
    var k = ev.keyCode;
    if (k === TECLA.OK || k === IME_LISTO) {
      input.blur();
      buscar(input.getAttribute('data-tipo'), input.value);
    } else if (k === IME_CANCELAR || k === TECLA.ESC || k === TECLA.RETURN) {
      input.blur();
    } else if (k === TECLA.ABAJO || k === TECLA.ARRIBA) {
      busquedas[input.getAttribute('data-tipo')].texto = input.value;
      input.blur();
      mover(k === TECLA.ABAJO ? 1 : -1);
    } else {
      return; // deja escribir normalmente
    }
    ev.preventDefault();
  }

  function tecla(ev) {
    programarCierre();
    var input = $('buscar');
    if (input && document.activeElement === input) { teclaEnBuscador(ev, input); return; }

    switch (ev.keyCode) {
      case TECLA.ARRIBA: mover(-1); break;
      case TECLA.ABAJO: mover(1); break;
      case TECLA.DER: if (items[foco] && items[foco].sub) entrar(items[foco].sub); break;
      case TECLA.OK: activar(); break;
      case TECLA.IZQ: case TECLA.RETURN: case TECLA.ESC: atras(); break;
      default: return;
    }
    ev.preventDefault();
  }

  window.Menu = {
    abrir: abrir,
    cerrar: cerrar,
    tecla: tecla,
    abierto: function () { return abierto; },
    refrescar: function () { if (abierto) pintar(); }
  };
})();
