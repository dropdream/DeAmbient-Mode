// Vistas del clima con pronóstico de varios días: tarjeta (3 días, junto al reloj), barra
// (5 días, arriba o abajo) y columna (5 días, a un lado). Solo arma el HTML; main.js decide
// dónde va y cuándo se muestra.
(function () {
  'use strict';

  var GOTA = '<svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor"><path d="M10 2.5c3 4 5 6.6 5 9.2a5 5 0 0 1-10 0c0-2.6 2-5.2 5-9.2z"/></svg>';

  function grados(v) { return Math.round(v) + '°'; }

  function dia(d, nombre, iconos) {
    // Lluvia: solo si es probable (≥ 30 %), redondeada a la decena.
    var lluvia = d.lluvia !== null && d.lluvia >= 30 ?
      '<div class="d-lluvia">' + GOTA + (Math.round(d.lluvia / 10) * 10) + '%</div>' : '';
    return '<div class="dia">' +
      '<div class="d-nombre">' + nombre + '</div>' +
      '<div class="d-icono">' + iconos[d.icono] + '</div>' +
      lluvia +
      '<div class="d-temp"><span class="d-max">' + grados(d.max) + '</span><span class="d-min">' + grados(d.min) + '</span></div>' +
      '</div>';
  }

  // o: { diseno, actual: { icono, temp, desc }, hoy (día de hoy o null), dias: [...], ciudad, sol: '↑ 06:29  ↓ 20:51',
  //      t (textos), iconos }
  function html(o) {
    var t = o.t, n = o.diseno === 'tarjeta' ? 3 : 5;
    var extra = o.diseno === 'tarjeta' ? '' :
      '<div class="h-extra">' + (o.ciudad ? '<span class="h-ciudad">' + o.ciudad + '</span>' : '') +
      (o.sol ? '<span class="h-sol">' + o.sol + '</span>' : '') + '</div>';
    var rango = o.hoy ? '<div class="h-rango"><span class="d-max">' + grados(o.hoy.max) + '</span><span class="d-min">' +
      grados(o.hoy.min) + '</span></div>' : '';
    var s = '<div class="hoy">' +
      '<div class="h-principal"><span class="h-icono">' + o.iconos[o.actual.icono] + '</span>' +
      '<span class="h-temp">' + grados(o.actual.temp) + '</span></div>' +
      '<div class="h-datos"><div class="h-desc">' + o.actual.desc + '</div>' + rango + extra + '</div>' +
      '</div><div class="divisor"></div><div class="dias">';
    o.dias.slice(0, n).forEach(function (d) { s += dia(d, t.diasAbrev[d.dia], o.iconos); });
    return s + '</div>';
  }

  window.ClimaVista = { html: html };
})();
