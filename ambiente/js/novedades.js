// Aviso de versión nueva. Lee el número de versión publicado en GitHub (el atributo `version` de
// config.xml en la rama main) como mucho una vez al día y al abrir "Acerca de". Solo lee un número:
// no descarga ni ejecuta nada. Sin red o con una respuesta rara, no pasa nada: no bloquea ni avisa.
(function () {
  'use strict';

  var App = window.App;
  var URL_VERSION = 'https://raw.githubusercontent.com/dropdream/DeAmbient-Mode/main/ambiente/config.xml';
  var CLAVE = 'ambiente.novedades';
  var UN_DIA = 24 * 3600000, ENTRE_CONSULTAS = 10 * 60000;

  // "1.10.0" -> [1, 10, 0]. Solo números separados por puntos; cualquier otra cosa no es una versión.
  function partes(v) {
    if (typeof v !== 'string' || !/^\d{1,4}(\.\d{1,4}){0,3}$/.test(v)) return null;
    return v.split('.').map(Number);
  }
  // 1 si a es mayor que b, -1 si es menor, 0 si son iguales (o alguna no es una versión). 1.10.0 > 1.9.0.
  function comparar(a, b) {
    var x = partes(a), y = partes(b);
    if (!x || !y) return 0;
    for (var i = 0; i < Math.max(x.length, y.length); i++) {
      var d = (x[i] || 0) - (y[i] || 0);
      if (d) return d > 0 ? 1 : -1;
    }
    return 0;
  }
  function versionPublicada(xml) {
    var m = /<widget\b[^>]*?\sversion\s*=\s*"([^"]*)"/.exec(String(xml));
    return m ? m[1] : null;
  }

  // Guardado: { t: cuándo se consultó, v: versión publicada, avisada: versión de la que ya se avisó }
  function leer() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE));
      if (d && typeof d === 'object') {
        return { t: typeof d.t === 'number' ? d.t : 0, v: partes(d.v) ? d.v : '', avisada: partes(d.avisada) ? d.avisada : '' };
      }
    } catch (e) { /* sin datos */ }
    return { t: 0, v: '', avisada: '' };
  }
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(datos)); } catch (e) { /* sin almacenamiento */ }
  }
  var datos = leer();

  // La versión publicada si es mayor que esta; si no, null.
  function nueva() { return datos.v && comparar(datos.v, App.VERSION) > 0 ? datos.v : null; }

  // Un aviso discreto, una sola vez por versión (si el menú está abierto, espera).
  function avisar() {
    var v = nueva();
    if (!v || datos.avisada === v) return;
    if (window.Menu && window.Menu.abierto()) { setTimeout(avisar, 60000); return; }
    var t = App.t();
    App.aviso(t.versionNueva(v) + '. ' + t.comoActualizar, 9000);
    datos.avisada = v;
    guardar();
  }

  var enCurso = false;
  // diario: true = solo si pasó un día desde la última consulta; false = al abrir Acerca de (cada 10 min como mucho).
  function comprobar(listo, diario) {
    var ahora = Date.now(), espera = diario ? UN_DIA : ENTRE_CONSULTAS;
    if (enCurso || (datos.t && ahora >= datos.t && ahora - datos.t < espera)) return;
    enCurso = true;
    var xhr = new XMLHttpRequest();
    xhr.open('GET', URL_VERSION + '?t=' + Math.floor(ahora / 3600000));
    xhr.timeout = 15000;
    xhr.onload = function () {
      enCurso = false;
      var v = xhr.status === 200 ? versionPublicada(xhr.responseText) : null;
      if (!partes(v)) return; // respuesta inesperada: se deja todo como estaba
      datos.t = Date.now();
      datos.v = v;
      guardar();
      if (listo) listo();
      avisar();
    };
    xhr.onerror = xhr.ontimeout = function () { enCurso = false; };
    xhr.send();
  }

  window.Novedades = {
    nueva: nueva,
    comprobar: function (listo) { comprobar(listo, false); },
    comparar: comparar,
    versionPublicada: versionPublicada
  };

  // Una vez pasado el arranque (sin pisar el aviso de bienvenida), y luego cada pocas horas por si la TV
  // queda encendida días: solo consulta si pasó un día.
  setTimeout(function () { comprobar(null, true); avisar(); }, 20000);
  setInterval(function () { comprobar(null, true); }, 6 * 3600000);
})();
