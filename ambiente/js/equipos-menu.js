// Menú → Mis equipos (los datos y la tarjeta están en js/equipos.js). menu.js lo registra con
// EquiposMenu.registrar(NIVELES, ICONOS, contexto) y solo le presta lo que no puede ver desde aquí.
//   equipos → (equipo) → equipos:uno          opciones de un equipo: mover, quitar
//   equipos → Añadir → equipos:deporte → equipos:liga → equipos:equipo      deporte → liga → equipo, con escudo
(function () {
  'use strict';

  // Iconos de línea (24×24) de cada deporte y de la tarjeta.
  var ICONOS = {
    equipos: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="12" r="2.5"/><circle cx="15.5" cy="12" r="2.5"/>',
    futbol: '<circle cx="12" cy="12" r="9"/><path d="M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4zM12 8V3M15.5 10.5L20 9M14.2 14.5l2.8 3.5M9.8 14.5L7 18M8.5 10.5L4 9"/>',
    baloncesto: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3v18M5.5 5.5c3 3 3 10 0 13M18.5 5.5c-3 3-3 10 0 13"/>',
    americano: '<ellipse cx="12" cy="12" rx="10" ry="6" transform="rotate(-35 12 12)"/><path d="M8.5 15.5l7-7M10.5 10.5l1.2 1.2M12.3 12.3l1.2 1.2"/>',
    beisbol: '<circle cx="12" cy="12" r="9"/><path d="M6 5.5c2.5 2.5 2.5 10.5 0 13M18 5.5c-2.5 2.5-2.5 10.5 0 13"/>',
    hockey: '<path d="M5 3l8 14h6"/><path d="M13 17c0 1.7 1.3 3 3 3h3"/><ellipse cx="7" cy="20" rx="3.5" ry="1.4"/>'
  };

  var eleccion = { deporte: '', liga: '' };   // lo que se va recorriendo al añadir un equipo
  var carga = { clave: '', estado: '', equipos: [] };   // equipos de la liga elegida: '' (listos), 'buscando', 'error'
  var elegido = '';   // clave del equipo cuyas opciones se ven

  function clave(e) { return e.deporte + '/' + e.liga + '/' + e.id; }
  function nombreLiga(e) { var l = window.Equipos.liga(e.deporte, e.liga); return l ? l.nombre : e.liga; }
  function ligasDe(clave) {
    var d = null;
    window.Equipos.ligas().forEach(function (x) { if (x.clave === clave) d = x; });
    return d;
  }
  function indiceElegido() {
    var l = window.Equipos.lista();
    for (var i = 0; i < l.length; i++) if (clave(l[i]) === elegido) return i;
    return -1;
  }
  function mini(e) {
    return e.escudo ? { src: e.escudo, clase: 'mini-escudo' } : { icono: 'equipos', clase: 'mini-escudo' };
  }

  function registrar(NIVELES, iconos, ctx) {
    var E = window.Equipos;
    for (var k in ICONOS) iconos[k] = ICONOS[k];

    // Equipos de la liga elegida: una consulta; mientras llega se ve «Buscando…».
    function cargarLiga() {
      var id = eleccion.deporte + '/' + eleccion.liga;
      carga = { clave: id, estado: 'buscando', equipos: [] };
      E.cargarEquipos(eleccion.deporte, eleccion.liga, function (err, equipos) {
        if (carga.clave !== id) return;   // se eligió otra liga mientras tanto
        carga.estado = err ? 'error' : '';
        carga.equipos = equipos || [];
        ctx.refrescar();
      });
    }
    function entrarEnLiga(deporte, liga) {
      eleccion.deporte = deporte;
      eleccion.liga = liga;
      cargarLiga();
    }

    NIVELES.equipos = function (t) {
      var items = ctx.items(), l = E.lista();
      E.soltarEquipos();   // lo que se había traído de una liga ya no hace falta
      carga = { clave: '', estado: '', equipos: [] };
      if (l.length) {
        items.push({ texto: t.mostrarTarjeta, icono: 'equipos', interruptor: E.activa(),
          accion: function () { E.setActiva(!E.activa()); } });
        items.push({ seccion: t.misEquipos + ' · ' + l.length + '/' + E.MAX });
      }
      l.forEach(function (e) {
        items.push({ texto: e.nombre, detalle: nombreLiga(e), mini: mini(e), sub: 'equipos:uno', clave: clave(e),
          alEntrar: function () { elegido = clave(e); } });
      });
      if (l.length < E.MAX) {
        items.push({ texto: t.anadirEquipo, icono: 'crear', sub: 'equipos:deporte' });
      } else {
        items.push({ texto: t.maximoEquipos, lectura: true });
      }
      items.push({ separador: true });
      items.push({ texto: t.pistaEquipos, lectura: true, detalle: t.datosEspn });
      return t.misEquipos;
    };

    // Opciones de un equipo (OK o ▶ sobre él): mover y quitar.
    NIVELES['equipos:uno'] = function (t) {
      var items = ctx.items(), l = E.lista(), i = indiceElegido();
      if (i < 0) { ctx.subir(); return NIVELES[ctx.nivel()](t); }
      var e = l[i];
      if (i > 0) items.push({ id: 'subir', texto: t.subir, icono: 'arriba', accion: function () { E.mover(i, -1); ctx.enfocar(['subir', 'bajar']); } });
      if (i < l.length - 1) items.push({ id: 'bajar', texto: t.bajar, icono: 'abajo', accion: function () { E.mover(i, 1); ctx.enfocar(['bajar', 'subir']); } });
      items.push({ texto: t.quitarEquipo, icono: 'borrar', peligro: true, accion: function () {
        E.quitar(i);
        ctx.aviso(t.equipoQuitado(e.nombre));
        ctx.irA(['raiz', 'equipos']);
      } });
      return e.nombre;
    };

    NIVELES['equipos:deporte'] = function (t) {
      var items = ctx.items();
      E.ligas().forEach(function (d) {
        var una = d.ligas.length === 1;
        items.push({ texto: t.deportes[d.clave] || d.clave, icono: d.clave, detalle: una ? d.ligas[0].nombre : null,
          sub: una ? 'equipos:equipo' : 'equipos:liga', clave: d.clave,
          alEntrar: function () { if (una) entrarEnLiga(d.clave, d.ligas[0].id); else eleccion.deporte = d.clave; } });
      });
      return t.deporte;
    };

    NIVELES['equipos:liga'] = function (t) {
      var items = ctx.items(), d = ligasDe(eleccion.deporte);
      if (!d) { ctx.subir(); return NIVELES[ctx.nivel()](t); }
      d.ligas.forEach(function (l) {
        items.push({ texto: l.nombre, sub: 'equipos:equipo', clave: l.id, alEntrar: function () { entrarEnLiga(d.clave, l.id); } });
      });
      return t.deportes[d.clave] || d.clave;
    };

    // Equipos de la liga con su escudo; OK los elige o los quita (✓ = elegido).
    NIVELES['equipos:equipo'] = function (t) {
      var items = ctx.items(), liga = E.liga(eleccion.deporte, eleccion.liga);
      if (!liga) { ctx.subir(); return NIVELES[ctx.nivel()](t); }
      if (carga.estado === 'buscando') items.push({ texto: t.buscando, info: true });
      if (carga.estado === 'error') {
        items.push({ texto: t.sinConexion, info: true });
        items.push({ texto: t.reintentar, icono: 'buscar', accion: function () { cargarLiga(); } });
      }
      var elegidos = {};
      E.lista().forEach(function (e) { elegidos[clave(e)] = true; });
      carga.equipos.forEach(function (x) {
        var e = { deporte: eleccion.deporte, liga: eleccion.liga, id: x.id, nombre: x.nombre, corto: x.corto, escudo: x.escudo };
        var marcado = !!elegidos[clave(e)];
        items.push({ texto: x.nombre, mini: mini(x), marcado: marcado, accion: function () {
          if (marcado) { E.quitar(indiceDe(e)); ctx.aviso(t.equipoQuitado(x.nombre)); }
          else if (E.agregar(e)) ctx.aviso(t.equipoAnadido(x.nombre));
          else ctx.aviso(t.maximoEquipos);
        } });
      });
      return liga.nombre;
    };
    function indiceDe(e) {
      var l = E.lista();
      for (var i = 0; i < l.length; i++) if (clave(l[i]) === clave(e)) return i;
      return -1;
    }
  }

  window.EquiposMenu = { registrar: registrar };
})();
