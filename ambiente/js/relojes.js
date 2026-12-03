// Estilos de reloj analógico dibujados en SVG.
// Cada estilo define: vb (tamaño del lienzo), digital (si muestra la hora digital debajo),
// construir(svg, defs) y opcionalmente actualizar(d, ctx).
(function () {
  'use strict';

  var NS = 'http://www.w3.org/2000/svg';

  // ---------- Utilidades de dibujo ----------
  function mezclarAttrs(a, b) { for (var k in b) a[k] = b[k]; return a; }
  function el(tag, attrs, padre) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (padre) padre.appendChild(e);
    return e;
  }
  function polar(r, grados) {
    var a = grados * Math.PI / 180;
    return [100 + r * Math.sin(a), 100 - r * Math.cos(a)];
  }
  function f(n) { return n.toFixed(2); }
  // Arco en sentido horario medido desde las 12.
  function arco(r, desde, hasta) {
    if (hasta - desde >= 359.9) hasta = desde + 359.9;
    if (hasta - desde < 0.01) hasta = desde + 0.01;
    var p1 = polar(r, desde), p2 = polar(r, hasta);
    var grande = hasta - desde > 180 ? 1 : 0;
    return 'M' + f(p1[0]) + ' ' + f(p1[1]) + ' A' + r + ' ' + r + ' 0 ' + grande + ' 1 ' + f(p2[0]) + ' ' + f(p2[1]);
  }
  function sector(r, desde, hasta) { return arco(r, desde, hasta) + ' L100 100 Z'; }
  function dos(n) { return n < 10 ? '0' + n : '' + n; }

  function marcas(g, n, r1, r2, attrs, filtro) {
    for (var i = 0; i < n; i++) {
      if (filtro && !filtro(i)) continue;
      var a = i * 360 / n, p1 = polar(r1, a), p2 = polar(r2, a);
      el('line', mezclarAttrs({ x1: f(p1[0]), y1: f(p1[1]), x2: f(p2[0]), y2: f(p2[1]) }, attrs), g);
    }
  }
  function numero(g, texto, r, grados, attrs) {
    var p = polar(r, grados);
    var t = el('text', mezclarAttrs({ x: f(p[0]), y: f(p[1]), 'text-anchor': 'middle', 'dominant-baseline': 'central' }, attrs || {}), g);
    t.textContent = texto;
    return t;
  }
  // Una aguja: grupo exterior (sombra fija) + grupo interior que gira.
  function aguja(svg, id, dibujar, filtro) {
    var exterior = el('g', filtro ? { filter: filtro } : {}, svg);
    var g = el('g', { id: id }, exterior);
    dibujar(g);
    return g;
  }
  function linea(g, largo, cola, attrs) {
    el('line', mezclarAttrs({ x1: 100, y1: 100 + cola, x2: 100, y2: 100 - largo, 'stroke-linecap': 'round' }, attrs), g);
  }
  function sombra(defs, id, sombras) {
    var fl = el('filter', { id: id, x: '-60%', y: '-60%', width: '220%', height: '220%' }, defs);
    sombras.forEach(function (s) {
      el('feDropShadow', { dx: s[0], dy: s[1], stdDeviation: s[2], 'flood-color': s[3], 'flood-opacity': s[4] }, fl);
    });
    return 'url(#' + id + ')';
  }
  function gradiente(tipo, defs, id, paradas, attrs) {
    var g = el(tipo, mezclarAttrs({ id: id }, attrs || {}), defs);
    paradas.forEach(function (p) {
      el('stop', { offset: p[0], 'stop-color': p[1], 'stop-opacity': p[2] === undefined ? 1 : p[2] }, g);
    });
    return 'url(#' + id + ')';
  }
  function radial(defs, id, paradas, attrs) { return gradiente('radialGradient', defs, id, paradas, attrs); }
  function lineal(defs, id, paradas, attrs) { return gradiente('linearGradient', defs, id, paradas, attrs); }

  // Iconos de clima pequeños (en coordenadas del lienzo), trazo blanco.
  var NUBE = 'M7 18h10a4 4 0 0 0 0-8 5.5 5.5 0 0 0-10.6 1.6A3.2 3.2 0 0 0 7 18z';
  function icono(g, tipo, cx, cy, tam, color) {
    var k = tam / 24;
    var c = el('g', {
      transform: 'translate(' + f(cx - 12 * k) + ' ' + f(cy - 12 * k) + ') scale(' + f(k) + ')',
      fill: 'none', stroke: color, 'stroke-width': 1.4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }, g);
    if (tipo === 'sol') {
      el('circle', { cx: 12, cy: 12, r: 4.5 }, c);
      for (var i = 0; i < 8; i++) {
        var a = i * Math.PI / 4;
        el('line', { x1: f(12 + Math.cos(a) * 7.2), y1: f(12 + Math.sin(a) * 7.2), x2: f(12 + Math.cos(a) * 9.6), y2: f(12 + Math.sin(a) * 9.6) }, c);
      }
    } else if (tipo === 'parcial') {
      el('circle', { cx: 9, cy: 8.5, r: 3.4 }, c);
      el('path', { d: 'M9 2.5v1.3M3 8.5h1.3M4.8 4.3l.9.9M13.2 4.3l-.9.9' }, c);
      el('path', { d: NUBE, transform: 'translate(1.5 2)' }, c);
    } else if (tipo === 'niebla') {
      el('path', { d: 'M4 9h16M3 13h18M5 17h14' }, c);
    } else if (tipo === 'nieve') {
      el('path', { d: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9' }, c);
    } else {
      el('path', { d: NUBE, transform: tipo === 'nube' ? '' : 'translate(0 -3)' }, c);
      if (tipo === 'lluvia') el('path', { d: 'M9 19l-1 3M13 19l-1 3M17 19l-1 3' }, c);
      if (tipo === 'tormenta') el('path', { d: 'M13 17l-2.5 3.5h3L11 24' }, c);
    }
  }

  // Color según temperatura (frío azul → templado gris arena → calor amarillo/naranjo).
  var ESCALA_TEMP = [[4, [90, 168, 216]], [13, [126, 196, 214]], [19, [196, 192, 182]], [25, [240, 216, 122]], [31, [242, 160, 88]]];
  function colorTemp(t) {
    if (t <= ESCALA_TEMP[0][0]) return 'rgb(' + ESCALA_TEMP[0][1].join(',') + ')';
    for (var i = 1; i < ESCALA_TEMP.length; i++) {
      if (t <= ESCALA_TEMP[i][0]) {
        var a = ESCALA_TEMP[i - 1], b = ESCALA_TEMP[i], u = (t - a[0]) / (b[0] - a[0]);
        return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(a[1][j] + (b[1][j] - a[1][j]) * u); }).join(',') + ')';
      }
    }
    return 'rgb(' + ESCALA_TEMP[ESCALA_TEMP.length - 1][1].join(',') + ')';
  }

  // ---------- Estilos ----------
  var ESTILOS = {

    // 1. Porcelana: esfera blanca abombada, agujas oscuras afiladas, segundero rojo y tapa dorada.
    porcelana: {
      construir: function (svg, defs) {
        var cara = radial(defs, 'po-cara', [[0, '#ffffff'], [0.55, '#f5f5f5'], [1, '#d9d9d9']], { cx: '42%', cy: '34%', r: '72%' });
        var brillo = lineal(defs, 'po-brillo', [[0, '#ffffff', 0.85], [1, '#ffffff', 0]], { x1: 0, y1: 0, x2: 0, y2: 1 });
        el('circle', { cx: 100, cy: 100, r: 90, fill: cara, filter: sombra(defs, 'po-sombra', [[0, 10, 10, '#000', 0.35]]) }, svg);
        el('circle', { cx: 100, cy: 100, r: 89, fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.9, 'stroke-width': 1.4 }, svg);
        el('ellipse', { cx: 100, cy: 66, rx: 64, ry: 40, fill: brillo, opacity: 0.55 }, svg);
        var g = el('g', { fill: '#8a8a8a', 'font-size': 15 }, svg);
        [[12, 0], [3, 90], [6, 180], [9, 270]].forEach(function (n) { numero(g, String(n[0]), 70, n[1]); });
        var sm = sombra(defs, 'po-mano', [[1.2, 2.4, 1.6, '#000', 0.35]]);
        aguja(svg, 'm-h', function (g) { el('polygon', { points: '100,111 95.4,100 100,52 104.6,100', fill: '#3a3a3a' }, g); }, sm);
        aguja(svg, 'm-m', function (g) { el('polygon', { points: '100,113 96.6,100 100,26 103.4,100', fill: '#2e2e2e' }, g); }, sm);
        aguja(svg, 'm-s', function (g) { linea(g, 70, 18, { stroke: '#e5482b', 'stroke-width': 2.2 }); }, sm);
        var oro = radial(defs, 'po-oro', [[0, '#fff6b0'], [0.6, '#f5c518'], [1, '#c39200']], { cx: '38%', cy: '34%' });
        el('circle', { cx: 100, cy: 100, r: 4.8, fill: oro, stroke: '#b38600', 'stroke-width': 0.6 }, svg);
      }
    },

    // 2. Pronóstico: disco claro elevado y anillo exterior coloreado con la temperatura de las próximas 12 horas.
    pronostico: {
      vb: 300,
      construir: function (svg, defs) {
        el('circle', { cx: 100, cy: 100, r: 106, fill: '#e7ebe9', 'fill-opacity': 0.9, filter: sombra(defs, 'pr-placa', [[0, 8, 14, '#000', 0.3]]) }, svg);
        el('circle', { cx: 100, cy: 100, r: 95, fill: 'none', stroke: '#c7c5bf', 'stroke-width': 2.6 }, svg);
        el('g', { id: 'pr-arcos', fill: 'none', 'stroke-width': 3.4 }, svg);
        var disco = lineal(defs, 'pr-disco', [[0, '#f4f6f5'], [1, '#e1e5e3']], { x1: 0, y1: 0, x2: 0, y2: 1 });
        el('circle', { cx: 100, cy: 100, r: 75, fill: disco, filter: sombra(defs, 'pr-sombra', [[0, 7, 8, '#000', 0.16], [0, -1, 1, '#fff', 0.8]]) }, svg);
        aguja(svg, 'm-h', function (g) { linea(g, 36, 3, { stroke: '#a7abab', 'stroke-width': 2.2 }); });
        aguja(svg, 'm-m', function (g) { linea(g, 60, 3, { stroke: '#a7abab', 'stroke-width': 2 }); });
        el('g', { id: 'pr-etiquetas', filter: sombra(defs, 'pr-texto', [[0, 1, 2.2, '#000', 0.7]]) }, svg);
      },
      actualizar: function (d, ctx) {
        var p = ctx.pronostico;
        var clave = p && p.length ? p[0].hora + ':' + p.map(function (x) { return Math.round(x.temp); }).join(',') : 'vacio';
        if (this._clave === clave) return;
        this._clave = clave;
        var arcos = document.getElementById('pr-arcos'), etiquetas = document.getElementById('pr-etiquetas');
        if (!arcos) return;
        arcos.innerHTML = '';
        etiquetas.innerHTML = '';
        if (!p || !p.length) return;
        p.slice(0, 12).forEach(function (h) {
          var a = (h.hora % 12) * 30;
          el('path', { d: arco(95, a + 0.6, a + 29.4), stroke: colorTemp(h.temp) }, arcos);
        });
        [2, 5, 8].forEach(function (i) {
          var h = p[i];
          if (!h) return;
          var pos = polar(132, (h.hora % 12) * 30 + 15);
          var g = el('g', { class: 'pr-etiqueta' }, etiquetas);
          icono(g, h.icono, pos[0] - 9, pos[1] - 9, 20, '#f2efe8');
          el('line', { x1: f(pos[0] - 7), y1: f(pos[1] + 9), x2: f(pos[0] + 7), y2: f(pos[1] - 1), stroke: '#f2efe8', 'stroke-width': 0.9 }, g);
          var t = el('text', { x: f(pos[0] + 6), y: f(pos[1] + 12), fill: '#f2efe8', 'font-size': 13 }, g);
          t.textContent = Math.round(h.temp) + '°';
        });
      }
    },

    // 3. Anillo: círculo oscuro con la hora digital dentro y un aro de tres colores.
    anillo: {
      construir: function (svg, defs) {
        el('circle', { cx: 100, cy: 100, r: 88, fill: '#1f2429', filter: sombra(defs, 'an-sombra', [[0, 6, 12, '#000', 0.4]]) }, svg);
        var aro = el('g', { fill: 'none', 'stroke-width': 10 }, svg);
        el('path', { d: arco(91, 284, 446), stroke: '#ff0a6c' }, aro);
        el('path', { d: arco(91, 90, 200), stroke: '#ff8a1c' }, aro);
        el('path', { d: arco(91, 204, 280), stroke: '#4fd0ff' }, aro);
        el('text', { id: 'an-hora', x: 100, y: 96, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#ffffff', 'font-size': 52, 'font-weight': 600 }, svg);
        el('text', { id: 'an-fecha', x: 100, y: 134, 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: '#b9bfc5', 'font-size': 16 }, svg);
      },
      actualizar: function (d, ctx) {
        var h = d.getHours();
        if (!ctx.formato24) h = h % 12 || 12;
        document.getElementById('an-hora').textContent = (ctx.formato24 ? dos(h) : h) + ':' + dos(d.getMinutes());
        document.getElementById('an-fecha').textContent = dos(d.getDate()) + '/' + dos(d.getMonth() + 1);
      }
    },

    // 4a. Cronógrafo: números grandes 12-03-06-09, minutería completa y segundero azul.
    cronografo: {
      construir: function (svg, defs) {
        el('circle', { cx: 100, cy: 100, r: 99, fill: '#04182a', 'fill-opacity': 0.35 }, svg);
        marcas(svg, 60, 91, 96, { stroke: '#ffffff', 'stroke-width': 0.8, 'stroke-opacity': 0.75 }, function (i) { return i % 5; });
        marcas(svg, 12, 86, 96, { stroke: '#ffffff', 'stroke-width': 1.8 });
        var g = el('g', { fill: '#ffffff' }, svg);
        [['12', 0], ['03', 90], ['06', 180], ['09', 270]].forEach(function (n) { numero(g, n[0], 64, n[1], { 'font-size': 25, 'font-weight': 700 }); });
        for (var i = 1; i < 12; i++) if (i % 3) numero(g, dos(i), 78, i * 30, { 'font-size': 7.5, 'fill-opacity': 0.85 });
        aguja(svg, 'm-h', function (g) { linea(g, 42, 0, { stroke: '#ffffff', 'stroke-width': 4 }); });
        aguja(svg, 'm-m', function (g) { linea(g, 68, 0, { stroke: '#ffffff', 'stroke-width': 2.8 }); });
        aguja(svg, 'm-s', function (g) { linea(g, 82, 16, { stroke: '#3fa2e8', 'stroke-width': 1.2 }); });
        el('circle', { cx: 100, cy: 100, r: 4.5, fill: '#3fa2e8' }, svg);
      }
    },

    // 4b. Sector: disco azul degradado; el minuto avanza como un sector iluminado y un arco exterior.
    sector: {
      construir: function (svg, defs) {
        var cara = radial(defs, 'se-cara', [[0, '#2b8aad'], [1, '#0d4359']], { cx: '35%', cy: '30%', r: '80%' });
        el('circle', { cx: 100, cy: 100, r: 90, fill: cara, 'fill-opacity': 0.94 }, svg);
        el('path', { id: 'se-sector', fill: '#ffffff', 'fill-opacity': 0.09 }, svg);
        el('circle', { cx: 100, cy: 100, r: 95, fill: 'none', stroke: '#ffffff', 'stroke-opacity': 0.14, 'stroke-width': 3.5 }, svg);
        el('path', { id: 'se-arco', fill: 'none', stroke: '#d6dee1', 'stroke-width': 3.5 }, svg);
        marcas(svg, 12, 72, 81, { stroke: '#ffffff', 'stroke-width': 1.6, 'stroke-opacity': 0.55 });
        aguja(svg, 'm-h', function (g) { linea(g, 42, 0, { stroke: '#ffffff', 'stroke-width': 5 }); });
        aguja(svg, 'm-m', function (g) { linea(g, 66, 0, { stroke: '#ffffff', 'stroke-width': 3.6 }); });
        aguja(svg, 'm-s', function (g) { linea(g, 88, 0, { stroke: '#a9dcef', 'stroke-width': 0.9 }); });
      },
      actualizar: function (d) {
        var a = (d.getMinutes() + d.getSeconds() / 60) * 6;
        document.getElementById('se-sector').setAttribute('d', sector(90, 0, a));
        document.getElementById('se-arco').setAttribute('d', arco(95, 0, a));
      }
    },

    // 4c. Orbital: aro exterior con el avance de la hora y un círculo interior para los segundos.
    orbital: {
      construir: function (svg, defs) {
        el('circle', { cx: 100, cy: 100, r: 92, fill: '#04182a', 'fill-opacity': 0.28, stroke: '#ffffff', 'stroke-opacity': 0.3, 'stroke-width': 1.5 }, svg);
        el('path', { id: 'or-hora', fill: 'none', stroke: '#3fa9e0', 'stroke-width': 3 }, svg);
        var g = el('g', { fill: '#ffffff' }, svg);
        [['12', 0], ['03', 90], ['06', 180], ['09', 270]].forEach(function (n) { numero(g, n[0], 76, n[1], { 'font-size': 15, 'font-weight': 700 }); });
        el('circle', { cx: 100, cy: 100, r: 36, fill: 'none', stroke: '#3fa9e0', 'stroke-opacity': 0.35, 'stroke-width': 2 }, svg);
        el('path', { id: 'or-seg', fill: 'none', stroke: '#3fa9e0', 'stroke-width': 2.4 }, svg);
        [['00', 0], ['15', 90], ['30', 180], ['45', 270]].forEach(function (n) { numero(g, n[0], 27, n[1], { 'font-size': 6, 'fill-opacity': 0.8 }); });
        aguja(svg, 'm-h', function (g) { linea(g, 48, 0, { stroke: '#ffffff', 'stroke-width': 5 }); });
        aguja(svg, 'm-m', function (g) { linea(g, 66, 0, { stroke: '#ffffff', 'stroke-width': 3.6 }); });
      },
      actualizar: function (d) {
        var h = (d.getHours() % 12 + d.getMinutes() / 60) * 30;
        document.getElementById('or-hora').setAttribute('d', arco(92, 0, h));
        document.getElementById('or-seg').setAttribute('d', arco(36, 0, d.getSeconds() * 6 + 0.5));
      }
    },

    // 4d. Números: solo los doce números alrededor, sin esfera.
    numeros: {
      construir: function (svg, defs) {
        var g = el('g', { fill: '#ffffff', filter: sombra(defs, 'nu-sombra', [[0, 1, 3, '#000', 0.5]]) }, svg);
        for (var i = 1; i <= 12; i++) {
          var grande = i % 3 === 0;
          numero(g, i === 12 ? '12' : dos(i), 84, i * 30, { 'font-size': grande ? 15 : 9, 'font-weight': grande ? 700 : 400 });
        }
        var sm = sombra(defs, 'nu-mano', [[0, 1, 2, '#000', 0.5]]);
        aguja(svg, 'm-h', function (g) { linea(g, 44, 0, { stroke: '#ffffff', 'stroke-width': 4.6 }); }, sm);
        aguja(svg, 'm-m', function (g) { linea(g, 64, 0, { stroke: '#ffffff', 'stroke-width': 3.4 }); }, sm);
        aguja(svg, 'm-s', function (g) { linea(g, 74, 14, { stroke: '#3fa2e8', 'stroke-width': 1.2 }); }, sm);
        el('circle', { cx: 100, cy: 100, r: 4, fill: '#3fa2e8' }, svg);
      }
    },

    // 4e. Contorno: un aro luminoso y dos agujas blancas.
    contorno: {
      construir: function (svg, defs) {
        el('circle', {
          cx: 100, cy: 100, r: 88, fill: '#000000', 'fill-opacity': 0.18, stroke: '#4fc3f7', 'stroke-width': 5,
          filter: sombra(defs, 'co-brillo', [[0, 0, 4, '#4fc3f7', 0.75]])
        }, svg);
        var sm = sombra(defs, 'co-mano', [[0, 1, 2, '#000', 0.45]]);
        aguja(svg, 'm-h', function (g) { linea(g, 40, 0, { stroke: '#ffffff', 'stroke-width': 6 }); }, sm);
        aguja(svg, 'm-m', function (g) { linea(g, 62, 0, { stroke: '#ffffff', 'stroke-width': 5 }); }, sm);
      }
    }
  };

  // 5. Neumórfico claro y oscuro: disco en relieve suave, cuatro marcas y segundero índigo.
  function neumorfico(p) {
    return {
      digital: true,
      construir: function (svg, defs) {
        el('circle', {
          cx: 100, cy: 100, r: 86, fill: p.disco,
          filter: sombra(defs, 'ne-relieve', [[-7, -7, 9, p.luz, p.luzOp], [9, 9, 11, p.osc, p.oscOp]])
        }, svg);
        el('circle', { cx: 100, cy: 100, r: 85.5, fill: 'none', stroke: p.borde, 'stroke-width': 1 }, svg);
        marcas(svg, 4, 64, 75, { stroke: p.marcas, 'stroke-width': 1.3 });
        aguja(svg, 'm-h', function (g) { linea(g, 44, 0, { stroke: p.hora, 'stroke-width': 4.6 }); });
        aguja(svg, 'm-m', function (g) { linea(g, 64, 0, { stroke: p.minuto, 'stroke-width': 3.4 }); });
        aguja(svg, 'm-s', function (g) { linea(g, 66, 12, { stroke: p.segundo, 'stroke-width': 1.6 }); });
        el('circle', { cx: 100, cy: 100, r: 4.6, fill: p.segundo }, svg);
      }
    };
  }
  ESTILOS.neumorfico = neumorfico({
    disco: '#eceef3', luz: '#ffffff', luzOp: 0.3, osc: '#8f95ab', oscOp: 0.55, borde: 'rgba(255,255,255,.7)',
    marcas: '#a3a6b2', hora: '#4a4b5b', minuto: '#5b5c6c', segundo: '#3b3fc4'
  });
  ESTILOS['neumorfico-oscuro'] = neumorfico({
    disco: '#272832', luz: '#3b3c49', luzOp: 0.9, osc: '#08080c', oscOp: 0.9, borde: 'rgba(255,255,255,.05)',
    marcas: '#6d6f80', hora: '#c7c8d2', minuto: '#b3b4bf', segundo: '#5257e8'
  });

  // ---------- Montaje y actualización ----------
  var activo = null;

  function girar(id, grados) {
    var e = document.getElementById(id);
    if (e) e.setAttribute('transform', 'rotate(' + grados.toFixed(2) + ' 100 100)');
  }

  function montar(tipo, contenedor) {
    var estilo = ESTILOS[tipo];
    contenedor.innerHTML = '';
    activo = estilo ? { tipo: tipo, estilo: estilo } : null;
    if (!estilo) return;
    estilo._clave = null;
    var vb = estilo.vb || 200, margen = (vb - 200) / 2;
    var svg = el('svg', { viewBox: (-margen) + ' ' + (-margen) + ' ' + vb + ' ' + vb, 'aria-hidden': 'true' }, contenedor);
    var escala = (vb * 2) + 'px * var(--escala)';
    svg.style.width = 'calc(' + escala + ')';
    svg.style.height = 'calc(' + escala + ')';
    // El lienzo extra del estilo Pronóstico no debe desplazar el reloj respecto de los demás.
    svg.style.margin = margen ? 'calc(' + (-margen * 2) + 'px * var(--escala))' : '0';
    var defs = el('defs', {}, svg);
    estilo.construir(svg, defs);
  }

  function actualizar(d, ctx) {
    if (!activo) return;
    var s = d.getSeconds(), m = d.getMinutes() + s / 60, h = (d.getHours() % 12) + m / 60;
    girar('m-h', h * 30);
    girar('m-m', m * 6);
    girar('m-s', s * 6);
    if (activo.estilo.actualizar) activo.estilo.actualizar(d, ctx || {});
  }

  window.Relojes = {
    tipos: Object.keys(ESTILOS),
    existe: function (tipo) { return !!ESTILOS[tipo]; },
    // Píxeles (a escala 1) que el dibujo sobresale de su caja por cada lado (estilo Pronóstico).
    desborde: function () { return activo ? (activo.estilo.vb || 200) - 200 : 0; },
    tieneDigital: function (tipo) { return !!(ESTILOS[tipo] && ESTILOS[tipo].digital); },
    montar: montar,
    actualizar: actualizar
  };
})();
