// Informes por XHR al log-server (tools/log-server.js: el cuerpo se imprime tal cual) y utilidades de redondeo. ES5.
var Informe = (function () {
  var enviados = 0, fallos = 0, ultimoError = '';

  function copiar(a, b) { var k; for (k in b) a[k] = b[k]; return a; }
  function r1(x) { return Math.round(10 * x) / 10; }
  function r2(x) { return Math.round(100 * x) / 100; }
  function memoriaMb() {
    var m = window.performance && performance.memory;
    return m && m.usedJSHeapSize ? r1(m.usedJSHeapSize / 1048576) : null;
  }

  function enviar(obj) {
    obj.app = 'prueba-audio'; obj.hora = new Date().toISOString();
    var texto = JSON.stringify(obj);
    try { console.log(texto); } catch (e) { /* sin consola */ }
    if (!S.logUrl) return;
    try {
      var x = new XMLHttpRequest();
      x.open('POST', S.logUrl);
      x.setRequestHeader('Content-Type', 'text/plain');
      x.timeout = 8000;
      x.onload = function () { enviados++; };
      x.onerror = x.ontimeout = function () { fallos++; ultimoError = 'sin conexion con ' + S.logUrl; };
      x.send(texto);
    } catch (e) { fallos++; ultimoError = String(e); }
  }

  return {
    copiar: copiar, r1: r1, r2: r2, memoriaMb: memoriaMb, enviar: enviar,
    estado: function () { return { ok: enviados, fallos: fallos, error: ultimoError }; }
  };
})();
