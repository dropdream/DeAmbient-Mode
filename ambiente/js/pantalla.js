// Protector de pantalla de Samsung (el logo rebotando en negro): la TV lo activa tras un rato sin usar el mando.
// La app es un ambiente que se mira sin tocar nada, y con la música por Web Audio no hay ningún elemento multimedia
// reproduciéndose que lo evite, así que se apaga a mano mientras la app está a la vista:
//   webapis.appcommon.setScreenSaver(SCREEN_SAVER_OFF) al arrancar, al volver a primer plano y cada 5 minutos;
//   SCREEN_SAVER_ON al ocultarse o salir (para dejar la TV como estaba).
// Samsung Product API, AppCommon (Since Tizen 2.3):
//   https://developer.samsung.com/smarttv/develop/api-references/samsung-product-api-references/appcommon-api.html
// Necesita <script src="$WEBAPIS/webapis/webapis.js"> en index.html. Sin webapis (navegador de la PC) no hace nada.
(function () {
  'use strict';

  var S = window.AMBIENTE || {};
  var CADA = 5 * 60 * 1000;
  var avisadoSinApi = false;

  // Informe al log-server, solo con settings.diagnostico. Nunca debe romper la app.
  function registrar(linea) {
    if (!S.diagnostico) return;
    try {
      var x = new XMLHttpRequest();
      x.open('POST', S.diagnostico);
      x.setRequestHeader('Content-Type', 'text/plain');
      x.send(new Date().toISOString().slice(11, 23) + ' [pantalla] ' + linea);
    } catch (e) { /* sin diagnóstico */ }
  }

  function fijar(activo, motivo) {
    var nombre = activo ? 'on' : 'off';
    var api = null;
    try { api = window.webapis && window.webapis.appcommon; } catch (e) { api = null; }
    if (!api || !api.setScreenSaver || !api.AppCommonScreenSaverState) {
      if (!avisadoSinApi) { avisadoSinApi = true; registrar('protector ' + nombre + ' error: sin webapis.appcommon (' + motivo + ')'); }
      return;
    }
    try {
      var estados = api.AppCommonScreenSaverState;
      api.setScreenSaver(activo ? estados.SCREEN_SAVER_ON : estados.SCREEN_SAVER_OFF,
        function () { registrar('protector ' + nombre + ' ok (' + motivo + ')'); },
        function (e) { registrar('protector ' + nombre + ' error: ' + (e && (e.name || e.message) || e) + ' (' + motivo + ')'); });
    } catch (e2) {
      registrar('protector ' + nombre + ' error: ' + (e2 && (e2.name || e2.message) || e2) + ' (' + motivo + ')');
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) fijar(true, 'se oculta'); else fijar(false, 'primer plano');
  });
  window.addEventListener('unload', function () { fijar(true, 'sale'); });
  setInterval(function () { if (!document.hidden) fijar(false, 'cada 5 min'); }, CADA);
  if (!document.hidden) fijar(false, 'arranque');
})();
