// Mis equipos: tarjeta con el próximo partido (o el marcador en vivo, o el resultado) de hasta 3 equipos.
// Datos: API pública de ESPN, sin clave y no oficial. Todo campo se valida: si algo falla o cambia, la fila
// (o la tarjeta entera) se oculta sin errores. El menú está en js/equipos-menu.js; las ligas, en data/ligas-equipos.js.
//
//  · Calendario: una consulta por equipo (teams/<id>/schedule?fixture=true; la NBA, el béisbol y el hockey pesan
//    1 MB o más) al encender y cada 12 h; de ahí se guardan los próximos 4 partidos, así al terminar uno se pasa al
//    siguiente sin volver a pedirlo. (teams/<id> a secas pesa 20 KB pero ESPN no le pone CORS: no sirve desde la app.)
//  · En vivo: scoreboard de la liga (una consulta por liga, nunca por equipo) cada 60 s, solo desde 20 min antes
//    del partido hasta que termina. Fuera de eso no se consulta nada.
//  · Caché en localStorage (equiposCache); los escudos los guarda el navegador. Nada grande queda en memoria.
//
// Probar sin red (solo en PC, nunca en la TV): http://localhost:5180/?equipos-demo=hoy,vivo,final
//   estados: hoy · manana · dia · vivo · descanso · final · largo (nombres largos) · sin (tarjeta oculta);
//   un deporte detrás de los dos puntos (vivo:baloncesto, final:beisbol; futbol, baloncesto, americano, beisbol,
//   hockey). Desde la consola: Equipos.demo('hoy,vivo,final') y Equipos.demo(null) para salir.
(function () {
  'use strict';

  var App = window.App;
  if (!App) return;
  var S = window.AMBIENTE || {};
  var $ = function (id) { return document.getElementById(id); };

  var BASE = 'https://site.api.espn.com/apis/site/v2/sports/';
  var MAX_EQUIPOS = 3;
  var VIGENCIA_MS = 12 * 3600000;      // el calendario guardado vale 12 h
  var ANTES_MS = 20 * 60000;           // se consulta el marcador desde 20 min antes del partido
  var DURACION_MAX_MS = 5 * 3600000;   // y hasta 5 h después de su inicio, como mucho
  var FINAL_MS = 4 * 3600000;          // el resultado final se ve 4 h
  var SONDEO_MS = 60000;
  var ANCHO = 720, ANCHO_PILDORA = 660, AIRE = 70, MX = 140, MT = 130, MB = 120;
  var enTv = typeof tizen !== 'undefined';

  // ---------- Guardado ----------
  function leer(clave, porDefecto) {
    try {
      var v = localStorage.getItem('ambiente.' + clave);
      return v === null ? porDefecto : JSON.parse(v);
    } catch (e) { return porDefecto; }
  }
  function guardar(clave, valor) {
    if (demo) return; // la demostración no toca lo guardado
    try { localStorage.setItem('ambiente.' + clave, JSON.stringify(valor)); } catch (e) { /* sin almacenamiento */ }
  }

  // ---------- Ligas ----------
  function buscarDeporte(clave) {
    var l = window.LIGAS_EQUIPOS || [];
    for (var i = 0; i < l.length; i++) if (l[i].clave === clave) return l[i];
    return null;
  }
  function buscarLiga(clave, id) {
    var d = buscarDeporte(clave), i;
    if (!d) return null;
    for (i = 0; i < d.ligas.length; i++) if (d.ligas[i].id === id) return d.ligas[i];
    return null;
  }
  function rutaLiga(clave, id) { return buscarDeporte(clave).espn + '/' + id; }
  function claveEquipo(e) { return e.deporte + '/' + e.liga + '/' + e.id; }

  // ---------- Equipos elegidos ----------
  var demo = null;   // { lista, datos } mientras se usan datos fijos (?equipos-demo=…)

  function normalizar(c) {
    var r = { activa: !(c && c.activa === false), lista: [] };
    if (c && Array.isArray(c.lista)) {
      c.lista.forEach(function (e) {
        if (r.lista.length >= MAX_EQUIPOS || !e || e.id === undefined || e.id === null || !buscarLiga(e.deporte, e.liga)) return;
        r.lista.push({ deporte: e.deporte, liga: e.liga, id: String(e.id), nombre: String(e.nombre || ''),
          corto: String(e.corto || e.nombre || ''), escudo: typeof e.escudo === 'string' ? e.escudo : '' });
      });
    }
    return r;
  }
  var cfg = normalizar(leer('equipos', {}));

  function lista() { return demo ? demo.lista : cfg.lista; }
  function activa() { return demo ? true : cfg.activa; }

  // ---------- Datos de cada equipo ----------
  // datos[clave] = { t (cuándo se pidió), ev (próximo partido o el que se juega), ult (último, ya terminado), fin }
  // Un partido va compactado: { id, fecha (ms), estado ('pre'|'in'|'post'), tipo, reloj, periodo, detalle, comp,
  //   sinHora, eq: [{ id, nombre, corto, escudo, pts, casa }, …] }
  var datos = {};
  var intentos = {};   // clave → { n, ultimo }: fallos seguidos, para esperar más cada vez

  function analizarFecha(s) {
    if (typeof s !== 'string') return 0;
    var m = /^(\d{4}-\d\d-\d\dT\d\d:\d\d)(Z|[+-]\d\d:\d\d)$/.exec(s);
    var ms = Date.parse(m ? m[1] + ':00' + m[2] : s); // ESPN no pone los segundos
    return isNaN(ms) ? 0 : ms;
  }

  // Los escudos de ESPN son de 500 px: se pide una copia de 96 px (la TV decodifica menos).
  function escudoUrl(u) {
    if (typeof u !== 'string' || !u) return '';
    u = u.replace(/^http:/, 'https:');
    var m = /^https:\/\/a\.espncdn\.com(\/i\/teamlogos\/[^?#]+)$/.exec(u);
    return m ? 'https://a.espncdn.com/combiner/i?img=' + m[1] + '&w=96&h=96' : u;
  }

  function puntos(s) {
    if (s && typeof s === 'object') s = s.displayValue !== undefined ? s.displayValue : s.value;
    if (typeof s === 'number') s = String(s);
    return typeof s === 'string' && /^\d{1,3}$/.test(s) ? s : null;
  }

  function compactar(ev, liga) {
    try {
      var c = ev.competitions && ev.competitions[0];
      if (!c || !c.competitors || c.competitors.length !== 2) return null;
      var status = c.status || ev.status || {}, tipo = status.type || {};
      if (tipo.state !== 'pre' && tipo.state !== 'in' && tipo.state !== 'post') return null;
      var fecha = analizarFecha(c.date || ev.date);
      if (!fecha) return null;
      var eq = [];
      for (var i = 0; i < 2; i++) {
        var k = c.competitors[i], tm = k.team || {}, logo = tm.logos && tm.logos[0] ? tm.logos[0].href : tm.logo;
        var id = k.id !== undefined ? k.id : tm.id;
        if (id === undefined || !(tm.displayName || tm.shortDisplayName)) return null;
        eq.push({ id: String(id), nombre: String(tm.displayName || tm.shortDisplayName), corto: String(tm.shortDisplayName || tm.displayName),
          escudo: escudoUrl(logo), pts: tipo.state === 'pre' ? null : puntos(k.score), casa: k.homeAway === 'home' });
      }
      var l = ev.league || {};
      return { id: String(ev.id), fecha: fecha, estado: tipo.state, tipo: String(tipo.name || ''),
        reloj: String(status.displayClock || ''), periodo: +status.period || 0, detalle: String(tipo.shortDetail || tipo.detail || ''),
        comp: String(l.shortName || l.name || (liga && liga.corto) || ''), sinHora: c.timeValid === false, eq: eq };
    } catch (e) { return null; }
  }

  function eventoValido(ev) {
    return !!ev && typeof ev.fecha === 'number' && /^(pre|in|post)$/.test(ev.estado) && Array.isArray(ev.eq) && ev.eq.length === 2 &&
      !!ev.eq[0] && !!ev.eq[1] && typeof ev.eq[0].nombre === 'string' && typeof ev.eq[1].nombre === 'string';
  }

  function leerCache() {
    var c = leer('equiposCache', {}), r = {};
    if (!c || typeof c !== 'object' || Array.isArray(c)) return r;
    lista().forEach(function (e) {
      var d = c[claveEquipo(e)];
      if (!d || typeof d.t !== 'number') return;
      r[claveEquipo(e)] = { t: d.t, ev: eventoValido(d.ev) ? d.ev : null, prox: Array.isArray(d.prox) ? d.prox.filter(eventoValido) : [],
        ult: eventoValido(d.ult) ? d.ult : null, fin: typeof d.fin === 'number' ? d.fin : 0 };
    });
    return r;
  }
  function guardarCache() {
    var c = {};
    lista().forEach(function (e) { if (datos[claveEquipo(e)]) c[claveEquipo(e)] = datos[claveEquipo(e)]; });
    guardar('equiposCache', c);
  }

  // ---------- Red ----------
  // ESPN pone la cabecera CORS solo a lo que su caché guardó al responder a un navegador; si otro cliente (sin
  // Origin) llenó antes esa dirección, la respuesta sale sin ella y la TV la rechaza. Con un parámetro propio la
  // dirección es solo de esta app (siempre la llena un navegador) y la cabecera nunca falta.
  function api(ruta, consulta) { return BASE + ruta + '?' + (consulta ? consulta + '&' : '') + 'app=deambient'; }

  var peticiones = [];
  function pedir(url, ok, fallo) {
    var xhr = new XMLHttpRequest(), hecho = false;
    function fin(bien, d) {
      if (hecho) return;
      hecho = true;
      var i = peticiones.indexOf(xhr);
      if (i >= 0) peticiones.splice(i, 1);
      try { if (bien) ok(d); else fallo(); } catch (e) {
        // La respuesta no era lo esperado (ESPN cambió algo): cuenta como fallo, y el que esperaba sigue su camino.
        if (bien) { try { fallo(); } catch (e2) { /* nada más que hacer */ } }
      }
    }
    peticiones.push(xhr);
    xhr.open('GET', url);
    xhr.timeout = 20000;
    xhr.onload = function () {
      var d = null;
      if (xhr.status === 200) { try { d = JSON.parse(xhr.responseText); } catch (e) { d = null; } }
      xhr.onload = null;
      fin(!!d && typeof d === 'object', d);   // la respuesta se suelta al salir (no queda nada grande en memoria)
    };
    xhr.onerror = xhr.ontimeout = function () { fin(false); };
    try { xhr.send(); } catch (e) { fin(false); }
  }
  function cancelarPeticiones() {
    peticiones.slice().forEach(function (x) { try { x.abort(); } catch (e) { /* ya terminó */ } });
    peticiones = [];
  }

  // Calendario de un equipo. La respuesta pesa (la NBA, 1 MB): se toman solo los partidos que importan y el
  // resto se suelta al salir. Los partidos acabados hace poco (NBA, NFL…) dan el último resultado.
  function cargarCalendario(e, listo) {
    var liga = buscarLiga(e.deporte, e.liga), k = claveEquipo(e), previo = datos[k];
    var i = intentos[k] = intentos[k] || { n: 0, ultimo: 0 };
    pedir(api(rutaLiga(e.deporte, e.liga) + '/teams/' + encodeURIComponent(e.id) + '/schedule', 'fixture=true'), function (r) {
      var ahora = Date.now(), cand = [];
      (r.events || []).forEach(function (x) {
        var f = x ? analizarFecha(x.date) : 0;
        if (f > ahora - 8 * 3600000) cand.push({ f: f, x: x });
      });
      cand.sort(function (a, b) { return a.f - b.f; });
      var prox = [], ult = null;
      cand.slice(0, 10).forEach(function (c) {
        var ev = compactar(c.x, liga);
        if (!ev) return;
        if (ev.estado === 'post') { if (!esAplazado(ev)) ult = ev; }
        else if (prox.length < 4 && ev.fecha + DURACION_MAX_MS > ahora) prox.push(ev);
      });
      var d = { t: ahora, ev: prox.shift() || null, prox: prox, ult: ult, fin: 0 };
      if (!ult && previo && previo.ult) { d.ult = previo.ult; d.fin = previo.fin; }
      else if (ult && previo && previo.ult && previo.ult.id === ult.id) d.fin = previo.fin;
      i.n = 0; i.ultimo = ahora;
      datos[k] = d;
      guardarCache();
      listo(true);
    }, function () { i.n++; i.ultimo = Date.now(); listo(false); });
  }

  // Equipos de una liga, para elegirlos en el menú: [{ id, nombre, corto, escudo }] ordenados por nombre.
  var ultimaLiga = null;   // solo se recuerda la última liga consultada
  function cargarEquipos(deporte, ligaId, listo) {
    var k = deporte + '/' + ligaId;
    if (ultimaLiga && ultimaLiga.k === k) { listo(null, ultimaLiga.equipos); return; }
    if (demo) { listo(null, equiposDemo(deporte, ligaId)); return; }
    pedir(api(rutaLiga(deporte, ligaId) + '/teams'), function (r) {
      var crudos = r.sports[0].leagues[0].teams, eq = [];
      crudos.forEach(function (x) {
        var t = x.team;
        if (!t || t.id === undefined || !t.displayName) return;
        eq.push({ id: String(t.id), nombre: String(t.displayName), corto: String(t.shortDisplayName || t.displayName),
          escudo: escudoUrl(t.logos && t.logos[0] ? t.logos[0].href : '') });
      });
      eq.sort(function (a, b) { return a.nombre < b.nombre ? -1 : a.nombre > b.nombre ? 1 : 0; });
      if (!eq.length) { listo(new Error('vacío')); return; }
      ultimaLiga = { k: k, equipos: eq };
      listo(null, eq);
    }, function () { listo(new Error('red')); });
  }
  function soltarEquipos() { ultimaLiga = null; }

  // Marcador de una liga: actualiza el partido de cada equipo elegido que juega en ella.
  // fecha (AAAAMMDD, opcional): otro día que el de hoy en ESPN, por si el partido pasó la medianoche de allá.
  function consultarMarcador(deporte, ligaId, equipos, listo, fecha) {
    var liga = buscarLiga(deporte, ligaId);
    pedir(api(rutaLiga(deporte, ligaId) + '/scoreboard', fecha ? 'dates=' + fecha : ''), function (r) {
      var cambio = false, vistos = {};
      (r.events || []).forEach(function (x) {
        var ev = compactar(x, liga);
        if (!ev) return;
        equipos.forEach(function (e) {
          var d = datos[claveEquipo(e)];
          if (!d || !d.ev || ev.id !== d.ev.id || (ev.eq[0].id !== e.id && ev.eq[1].id !== e.id)) return;
          vistos[claveEquipo(e)] = true;
          if (JSON.stringify(ev) !== JSON.stringify(d.ev)) cambio = true;
          aplicarMarcador(d, ev);
        });
      });
      if (cambio) guardarCache();
      // Un partido que ya debería estar en marcha y no sale: tal vez ESPN ya cambió de día; se busca en el suyo.
      var perdidos = equipos.filter(function (e) {
        var d = datos[claveEquipo(e)];
        return !fecha && d && d.ev && !vistos[claveEquipo(e)] && Date.now() > d.ev.fecha + 10 * 60000;
      });
      if (perdidos.length) {
        var dd = new Date(datos[claveEquipo(perdidos[0])].ev.fecha - 5 * 3600000);   // día de EE. UU. (ET, sin horario de verano)
        consultarMarcador(deporte, ligaId, perdidos, listo, dd.getUTCFullYear() + dos(dd.getUTCMonth() + 1) + dos(dd.getUTCDate()));
        return;
      }
      listo(true);
    }, function () { listo(false); });
  }

  // El siguiente partido de la lista guardada pasa a ser el próximo.
  function avanzar(d) {
    var ahora = Date.now();
    d.ev = null;
    while (d.prox && d.prox.length) {
      var n = d.prox.shift();
      if (n.fecha + DURACION_MAX_MS > ahora && !(d.ult && d.ult.id === n.id)) { d.ev = n; return; }
    }
    d.t = ahora - VIGENCIA_MS + 15 * 60000;   // no queda ninguno: el calendario se vuelve a pedir en 15 min
  }

  function aplicarMarcador(d, ev) {
    if (ev.estado === 'post') {
      if (esAplazado(ev)) { d.ev = ev; return; }
      d.ult = ev;
      d.fin = Date.now();
      avanzar(d);
    } else {
      d.ev = ev;
    }
  }

  // ---------- Qué mostrar ----------
  function esAplazado(ev) { return ev.tipo === 'STATUS_POSTPONED' || ev.tipo === 'STATUS_CANCELED' || ev.tipo === 'STATUS_SUSPENDED'; }

  // En juego > resultado final (unas horas después de terminar) > próximo partido.
  function filaDe(e, ahora) {
    var d = datos[claveEquipo(e)];
    if (!d) return null;
    var ev = eventoValido(d.ev) ? d.ev : null;
    if (ev && ev.estado === 'in') return { tipo: 'vivo', ev: ev };
    if (eventoValido(d.ult) && d.ult.estado === 'post' && !esAplazado(d.ult)) {
      var fin = d.fin || d.ult.fecha + 3 * 3600000;
      if (ahora - fin < FINAL_MS && ahora >= d.ult.fecha) return { tipo: 'final', ev: d.ult };
    }
    if (ev && ev.estado === 'pre' && ahora <= ev.fecha + DURACION_MAX_MS) return { tipo: 'pre', ev: ev };
    return null;
  }

  // ---------- Textos ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function dos(n) { return n < 10 ? '0' + n : '' + n; }
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function textoHora(t, d) {
    var h = d.getHours(), m = dos(d.getMinutes());
    if (App.reloj().tipo !== 'digital12' && S.formato24h !== false) return dos(h) + ':' + m;
    var marca = h < 12 ? t.am : t.pm, hora = (h % 12 || 12) + ':' + m, l = App.idioma();
    if (l === 'ja' || l === 'zh') return marca + hora;
    if (l === 'ko') return marca + ' ' + hora;
    return hora + ' ' + marca;
  }

  function textoDia(t, ms) {
    var d = new Date(ms), hoy = new Date(), man = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + 1);
    if (d.toDateString() === hoy.toDateString()) return t.hoy;
    if (d.toDateString() === man.toDateString()) return t.manana;
    return mayuscula(t.fechaCorta(t.diasCortos[d.getDay()], d.getDate(), t.mesesCortos[d.getMonth()]));
  }

  // Minuto o periodo de un partido en juego.
  function textoVivo(t, e, ev) {
    if (ev.tipo === 'STATUS_HALFTIME') return t.descanso;
    var reloj = ev.reloj ? ' ' + ev.reloj : '';
    if (e.deporte === 'futbol') return ev.reloj;
    if (e.deporte === 'baloncesto' || e.deporte === 'americano') return (ev.periodo > 4 ? t.prorroga : t.cuarto(ev.periodo)) + reloj;
    if (e.deporte === 'hockey') return (ev.periodo > 3 ? t.prorroga : t.tercio(ev.periodo)) + reloj;
    var m = /^(Top|Bot|Mid|End)\w*\s+(\d+)/i.exec(ev.detalle);   // béisbol: ▲5 = alta de la 5.ª entrada
    if (m) return (/^top/i.test(m[1]) ? '▲' : /^bot/i.test(m[1]) ? '▼' : '') + m[2];
    return ev.periodo ? String(ev.periodo) : '';
  }

  // Texto de la segunda línea según cuánto sitio hay (S9): 0 rival y competición completos · 1 rival con nombre
  // corto · 2 además la competición abreviada · 3 solo el rival.
  function compAbreviada(e, ev) {
    var liga = buscarLiga(e.deporte, e.liga), c = ev.comp || '', cl = c.toLowerCase();
    if (liga && liga.corto && (cl === liga.nombre.toLowerCase() || liga.nombre.toLowerCase().indexOf(cl) >= 0 || cl.indexOf(liga.corto.toLowerCase()) >= 0)) return liga.corto;
    return c.length > 16 ? c.slice(0, 15) + '…' : c;
  }

  // Las partes de una fila: escudos, «vs» o marcador y las dos líneas de texto (null si el partido no es de ese equipo).
  function partesFila(t, e, f, nivel) {
    var ev = f.ev, yo = ev.eq[0].id === e.id ? 0 : 1;
    var a = ev.eq[yo], b = ev.eq[1 - yo];
    if (ev.eq[0].id !== e.id && ev.eq[1].id !== e.id) return null;
    nivel = nivel || 0;
    var rival = nivel >= 1 ? b.corto : b.nombre;
    var comp = nivel === 0 || nivel === 1 ? ev.comp : nivel === 2 ? compAbreviada(e, ev) : '';
    var medio, l1, l2 = esc(rival) + (comp ? ' · ' + esc(comp) : '');
    var img = function (x) { return '<span class="eq-escudo">' + (x.escudo ? '<img alt="" src="' + esc(x.escudo) + '" onerror="this.style.visibility=\'hidden\'">' : '') + '</span>'; };
    if (f.tipo === 'pre') {
      medio = '<span class="eq-vs">' + t.vs + '</span>';
      var d = new Date(ev.fecha);
      l1 = esAplazado(ev) ? t.aplazado : esc(textoDia(t, ev.fecha)) + (ev.sinHora ? '' : ' · <b>' + esc(textoHora(t, d)) + '</b>');
    } else {
      medio = '<span class="eq-marcador' + ((a.pts || '').length + (b.pts || '').length > 4 ? ' eq-largo' : '') + '">' + esc(a.pts === null ? '–' : a.pts) + '<i>–</i>' + esc(b.pts === null ? '–' : b.pts) + '</span>';
      l1 = f.tipo === 'vivo' ? '<span class="eq-envivo">' + t.enVivo + '</span> ' + esc(textoVivo(t, e, ev)) :
        '<b>' + t.finalPartido + '</b>' + (new Date(ev.fecha).toDateString() === new Date().toDateString() ? '' : ' · ' + esc(textoDia(t, ev.fecha)));
    }
    return { tipo: f.tipo, a: img(a), medio: medio, b: img(b), l1: l1, l2: l2 };
  }

  function fila(t, e, f, nivel, cambio) {
    var p = partesFila(t, e, f, nivel);
    if (!p) return '';
    // Rejilla fija: escudo · centro de ancho fijo («vs» o marcador) · escudo · texto. Nada salta al pasar a EN VIVO.
    return '<div class="eq-fila eq-' + p.tipo + (cambio ? ' eq-cambio' : '') + '">' + p.a + '<span class="eq-centro">' + p.medio + '</span>' + p.b +
      '<span class="eq-texto"><span class="eq-l1">' + p.l1 + '</span><span class="eq-l2">' + p.l2 + '</span></span></div>';
  }

  // ---------- Tarjeta ----------
  var tarjeta = null, claveActual = '', filasVista = [], visible = false, decision = null, ultimaEntrada = '', ultimaCajaCuadros = '', cajaVista = null;
  var derivaTarjeta = { x: 0, y: 0 }, enFundido = false, temporizadorRincon = null, ocultoPorMenu = false;
  var marcadores = {}, realce = {};   // último marcador de cada equipo y hasta cuándo brilla el que acaba de cambiar (S8)

  function crearTarjeta() {
    if (tarjeta) return tarjeta;
    tarjeta = document.createElement('div');
    tarjeta.id = 'equipos';
    tarjeta.setAttribute('aria-hidden', 'true');
    document.body.insertBefore(tarjeta, $('aviso'));   // debajo del atenuador y de los avisos
    return tarjeta;
  }

  // Las filas que hay ahora: lo que está EN VIVO va primero (S8); el resto, en el orden elegido.
  function filasAhora() {
    var ahora = Date.now(), t = App.t(), vivas = [], otras = [];
    if (activa()) {
      lista().forEach(function (e) {
        var f = filaDe(e, ahora);
        if (!f || !fila(t, e, f, 0)) return;
        var k = claveEquipo(e), a = f.ev.eq[f.ev.eq[0].id === e.id ? 0 : 1], b = f.ev.eq[f.ev.eq[0].id === e.id ? 1 : 0];
        var m = f.tipo === 'pre' ? null : a.pts + '-' + b.pts;
        if (m !== null && marcadores[k] !== undefined && marcadores[k] !== null && marcadores[k] !== m && f.tipo === 'vivo') realce[k] = ahora + 4000;   // gol, canasta, carrera…
        marcadores[k] = m;
        (f.tipo === 'vivo' ? vivas : otras).push({ e: e, f: f, cambio: !!realce[k] && ahora < realce[k] });
      });
    }
    return vivas.concat(otras);
  }

  // La capa del modo Cuadro (js/capa.js) pinta los partidos a su manera: sin nombres ni liga.
  function partidos(max) {
    var t = App.t();
    return filasAhora().slice(0, max).map(function (r) {
      var p = partesFila(t, r.e, r.f, 0);
      return p && { tipo: p.tipo, a: p.a, medio: p.medio, b: p.b, estado: p.l1 };
    }).filter(Boolean);
  }
  function avisarCapa() { if (window.Capa) window.Capa.pintar(); }

  function pintar() {
    var t = App.t(), filas = filasAhora();
    avisarCapa();
    if (!filas.length) { quitarTarjeta(); return; }
    crearTarjeta();
    var clave = App.idioma() + '|' + (App.reloj().tipo === 'digital12') + '|' + filas.map(function (r) { return fila(t, r.e, r.f, 0, r.cambio); }).join('');
    filasVista = filas;
    if (clave !== claveActual) { claveActual = clave; ultimaEntrada = ''; }
    visible = true;
    ubicar();
  }
  function quitarTarjeta() {
    claveActual = '';
    filasVista = [];
    visible = false;
    decision = null;
    ultimaEntrada = '';
    clearTimeout(temporizadorRincon);
    enFundido = false;
    if (!tarjeta) { avisarCuadros(null); return; }
    tarjeta.className = '';
    tarjeta.innerHTML = '';
    avisarCuadros(null);
  }

  // Dibuja las filas (todas, o solo la primera EN VIVO en la píldora). Si el rival o la competición no caben en la
  // línea, esa fila pasa a nombre corto, competición abreviada o solo el rival (D8 / S9).
  function renderizar(modo) {
    var t = App.t(), filas = modo === 'pildora' ? [filasVista[0]] : filasVista, i, nivel, el, cont = document.createElement('div');
    tarjeta.classList.toggle('pildora', modo === 'pildora');
    tarjeta.style.width = (modo === 'pildora' ? ANCHO_PILDORA : ANCHO) + 'px';
    tarjeta.innerHTML = '';
    for (i = 0; i < filas.length; i++) {
      for (nivel = 0; nivel < 4; nivel++) {
        cont.innerHTML = fila(t, filas[i].e, filas[i].f, nivel, filas[i].cambio);
        el = cont.firstChild;
        tarjeta.appendChild(el);
        var l2 = el.getElementsByClassName('eq-l2')[0], l1 = el.getElementsByClassName('eq-l1')[0];
        if (nivel === 3 || (l2.scrollWidth <= l2.clientWidth + 1 && l1.scrollWidth <= l1.clientWidth + 1)) break;
        tarjeta.removeChild(el);
      }
    }
  }

  // a contra uno o varios rectángulos b
  function choca(a, b, m) {
    if (Array.isArray(b)) return b.some(function (x) { return choca(a, x, m); });
    return a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
  }

  // Zona que ocupa el crédito de la obra (cuando el ambiente lo tiene): ver `#credito` en style.css.
  function zonaCredito() {
    if (!(App.tieneCredito ? App.tieneCredito() : App.infoObra && App.infoObra())) return null;
    var c = document.body.classList, ancho = 820, x, abajo = 30;
    if (c.contains('clima-barra') && c.contains('lado-abajo')) abajo = 230;
    if (c.contains('clima-columna') && c.contains('lado-der')) { ancho = 560; x = 1920 - 500 - ancho; }
    else if (c.contains('clima-columna') && c.contains('lado-izq')) { ancho = 560; x = 500; }
    else x = c.contains('pos-abajo-der') || c.contains('pos-arriba-der') ? 100 : 1920 - 100 - ancho;
    return { x: x, y: 1080 - abajo - 72, w: ancho, h: 72 };
  }

  // Lo que ocupa el reloj de verdad (S2): cada línea del bloque (hora, fecha, clima…), y en los analógicos el dibujo
  // de la esfera (con lo que sobresale) y no la caja entera del bloque. Posiciones finales: el bloque aún se mueve.
  function cajasReloj(caja) {
    if (!caja) return [];
    var c = $('contenido');
    if (!c || !c.offsetWidth) return [caja];
    var analogico = document.body.classList.contains('reloj-analogico');
    var e = analogico && window.Relojes ? window.Relojes.desborde() * (parseFloat(getComputedStyle(document.body).getPropertyValue('--escala')) || 1) : 0;
    var k = caja.w / (c.offsetWidth + 2 * e), ox = caja.x + e * k, oy = caja.y + e * k, r = [];
    for (var i = 0; i < c.children.length; i++) {
      var h = c.children[i];
      if (!h.offsetWidth || !h.offsetHeight) continue;
      var m = analogico && h.id === 'analogico' ? e : 0;   // el dibujo de la esfera sobresale de su caja
      // La hora: algunas fuentes (Bebas, Space Mono) dibujan fuera de su línea; se le da un 10 % de holgura arriba y abajo y un 5 % a los lados.
      var gx = h.id === 'hora' ? h.offsetWidth * 0.05 : 0, gy = h.id === 'hora' ? h.offsetHeight * 0.1 : 0;
      r.push({ x: ox + (h.offsetLeft - m - gx) * k, y: oy + (h.offsetTop - m - gy) * k, w: (h.offsetWidth + 2 * m + 2 * gx) * k, h: (h.offsetHeight + 2 * m + 2 * gy) * k });
    }
    return r.length ? r : [caja];
  }

  // La duración de la transición la pone el CSS (equipos.css), nunca un style en línea: un style.transition en línea
  // anula las reglas del menú y del fundido de salida (R4). 'ninguna' la quita solo un instante; '4s' es la deriva.
  function aplicarPosicion(d, duracion) {
    var s = tarjeta.style;
    tarjeta.classList.toggle('lenta', duracion === '4s');
    if (duracion === 'ninguna') s.transition = 'none';
    s.transform = 'translate(' + Math.round(d.x + derivaTarjeta.x) + 'px,' + Math.round(d.y + derivaTarjeta.y) + 'px) scale(' + d.k + ')';
    if (duracion === 'ninguna') { void tarjeta.offsetWidth; s.transition = ''; }
  }

  // Cambio de rincón (R1): la tarjeta no viaja en diagonal por encima del reloj; se funde donde estaba y reaparece, también
  // con fundido, en el rincón nuevo.
  function cambiarDeRincon() {
    enFundido = true;
    tarjeta.classList.add('rincon');
    tarjeta.classList.remove('visible', 'lenta');
    clearTimeout(temporizadorRincon);
    temporizadorRincon = setTimeout(function () {
      enFundido = false;
      if (!decision || !visible) return;
      aplicarPosicion(decision, 'ninguna');
      tarjeta.classList.remove('rincon');
      tarjeta.classList.add('visible');
    }, 400);
  }

  // Escalas que se prueban, de mayor a menor: las del reloj y además 0,8 y 0,7 absolutas (con el reloj Grande, sin ellas, la
  // tarjeta no bajaba de 0,92 y se ocultaba aunque cupiera algo más pequeño: R2). Nunca por debajo de 0,68.
  function escalonar(base) {
    var l = base.concat([0.8, 0.7]).sort(function (a, b) { return b - a; }), r = [];
    l.forEach(function (x) { if (x >= 0.68 && (!r.length || r[r.length - 1] - x >= 0.03)) r.push(x); });
    return r;
  }

  // Dónde va: el rincón opuesto al reloj, fuera de la barra o columna del clima, del reloj y del crédito. Si no cabe
  // nada a ningún tamaño: píldora de una línea solo con lo EN VIVO (S1) y, si tampoco hay nada en vivo o ni la píldora
  // cabe, la tarjeta se oculta. Nunca se pone encima de algo (D1).
  function ubicar() {
    if (!tarjeta || !visible || !filasVista.length) return;
    var b = document.body.classList;
    if (b.contains('menu-abierto') || b.contains('panel-abierto')) { ocultoPorMenu = true; tarjeta.classList.remove('lenta'); avisarCuadros(null); return; }
    var rz = App.reservaClima(), cajas = cajasReloj(App.cajaReloj()), credito = zonaCredito();
    var pos = App.reloj().posicion || 'abajo-izq';
    var enmarcado = b.contains('tipo-cuadros') && !!(App.tieneCredito && App.tieneCredito());   // arte enmarcado: una obra con su título
    var k0 = 0.5 + 0.5 * (parseFloat(getComputedStyle(document.body).getPropertyValue('--escala')) || 1);   // S3: sigue el tamaño del reloj (Pequeño .8 · Mediano 1 · Grande 1,18), sin volver ilegible el texto
    var entrada = [JSON.stringify(rz), JSON.stringify(cajas.map(function (x) { return [Math.round(x.x), Math.round(x.y), Math.round(x.w), Math.round(x.h)]; })),
      JSON.stringify(credito), pos, k0, enmarcado, claveActual].join('|');
    if (entrada !== ultimaEntrada) {
      ultimaEntrada = entrada;
      var x0 = rz.izq ? rz.izq + AIRE : MX, x1 = 1920 - (rz.der ? rz.der + AIRE : MX);
      var y0 = rz.arriba ? rz.arriba + AIRE : MT, y1 = 1080 - (rz.abajo ? rz.abajo + AIRE : MB);
      var v = pos.indexOf('abajo') === 0 ? 'abajo' : pos.indexOf('arriba') === 0 ? 'arriba' : 'centro';
      var hz = pos.indexOf('-izq') > 0 ? 'izq' : pos.indexOf('-der') > 0 ? 'der' : 'centro';
      var ov = v === 'abajo' ? 'arriba' : 'abajo', oh = hz === 'izq' ? 'der' : 'izq';
      // En arte enmarcado se prueba primero el rincón del lado del reloj (encima o debajo de él): deja a la obra el lado opuesto entero (R3).
      var candidatas = v === 'centro' ? [['arriba', 'der'], ['arriba', 'izq'], ['abajo', 'der'], ['abajo', 'izq']] :
        enmarcado ? [[ov, hz], [ov, oh], [v, oh], [v, hz]] : [[ov, oh], [ov, hz], [v, oh], [v, hz]];
      var intentar = function (modo) {
        renderizar(modo);
        var w = modo === 'pildora' ? ANCHO_PILDORA : ANCHO;
        var h = tarjeta.offsetHeight || 100, escalas = escalonar(modo === 'pildora' ? [k0, k0 * 0.88] : [k0, k0 * 0.88, k0 * 0.78]), j, i;
        for (j = 0; j < escalas.length; j++) {
          if (escalas[j] < 0.68) continue;
          for (i = 0; i < candidatas.length; i++) {
            var cw = w * escalas[j], ch = h * escalas[j];
            var r = { x: candidatas[i][1] === 'izq' ? x0 : x1 - cw, y: candidatas[i][0] === 'arriba' ? y0 : y1 - ch, w: cw, h: ch, k: escalas[j], modo: modo, rincon: candidatas[i].join('-') };
            if (!choca(r, cajas, 30) && !(credito && choca(r, credito, 20))) return r;
          }
        }
        return null;
      };
      var anterior = decision;
      decision = intentar('completa') || (filasVista[0].f.tipo === 'vivo' ? intentar('pildora') : null);
      if (decision) {
        var mismoModo = !!anterior && anterior.modo === decision.modo;
        decision.animar = mismoModo && anterior.rincon === decision.rincon;      // mismo rincón: se desliza
        decision.cambioRincon = mismoModo && anterior.rincon !== decision.rincon;   // otro rincón: fundido (R1)
      }
    }
    if (!decision) {
      clearTimeout(temporizadorRincon);
      enFundido = false;
      tarjeta.classList.remove('visible', 'rincon', 'lenta');
      avisarCuadros(null);
      return;
    }
    var cuadros = b.contains('oculto') ? null : decision;
    if (enFundido) { avisarCuadros(cuadros); return; }   // el temporizador la coloca cuando termine el fundido
    // Si estaba oculta (menú, panel, OK o sin sitio) aparece ya en su sitio, sin viajar desde donde estuvo.
    var primera = !tarjeta.classList.contains('visible') || ocultoPorMenu || b.contains('oculto');
    ocultoPorMenu = false;
    // (sin transiciones —una hoja que las quite, o una TV que las desactive— no hay fundido ni espera: va directa)
    if (decision.cambioRincon && !primera && parseFloat(getComputedStyle(tarjeta).transitionDuration) > 0) {
      decision.cambioRincon = false;
      cambiarDeRincon();
    } else {
      tarjeta.classList.add('visible');
      aplicarPosicion(decision, decision.animar && !primera ? undefined : 'ninguna');
    }
    decision.animar = true;
    avisarCuadros(cuadros);
  }

  // Los cuadros de la pared se apartan de la tarjeta.
  function avisarCuadros(caja) {
    var clave = caja ? [caja.x, caja.y, caja.w, caja.h].join(',') : '';
    if (clave === ultimaCajaCuadros) return;
    ultimaCajaCuadros = clave;
    cajaVista = caja;
    if (document.body.classList.contains('tipo-cuadros') && window.Cuadros) window.Cuadros.reubicar();
  }

  // Corre la tarjeta unos píxeles de vez en cuando (como el reloj) para no dejar imágenes fijas.
  function derivar() {
    derivaTarjeta = { x: Math.round((Math.random() - 0.5) * 20), y: Math.round((Math.random() - 0.5) * 16) };
    if (tarjeta && visible && decision && !enFundido) {
      aplicarPosicion(decision, '4s');
      setTimeout(function () { if (tarjeta) tarjeta.classList.remove('lenta'); }, 4300);   // la clase lenta no debe quedarse: pisaría el fundido del menú
    }
  }

  // ---------- Reloj de trabajo ----------
  var temporizador = null, enCurso = false, inicioCurso = 0;

  function enVentana(d, ahora) {
    var ev = d && d.ev;
    if (!eventoValido(ev) || ev.estado === 'post') return false;
    return ev.estado === 'in' || (ahora >= ev.fecha - ANTES_MS && ahora <= ev.fecha + DURACION_MAX_MS);
  }

  // Una vez por minuto: consulta lo que toque (marcadores o calendarios) y repinta si algo cambió.
  function tic() {
    if (enCurso && Date.now() - inicioCurso > 180000) enCurso = false;   // una consulta que nunca terminó no debe frenar las demás
    if (demo || enCurso) { pintar(); return; }
    var equipos = activa() ? lista() : [];
    if (!equipos.length) { pintar(); return; }
    var ahora = Date.now(), pendientes = 0, ligas = {}, calendarios = [];
    function uno() { if (--pendientes <= 0) { enCurso = false; pintar(); } }
    equipos.forEach(function (e) {
      var d = datos[claveEquipo(e)], i = intentos[claveEquipo(e)] || { n: 0, ultimo: 0 };
      // El partido de la lista ya pasó (nunca se vio terminar): se sigue con el siguiente.
      if (d && d.ev && d.ev.estado === 'pre' && ahora > d.ev.fecha + DURACION_MAX_MS) avanzar(d);
      if (enVentana(d, ahora)) {
        var lk = e.deporte + '/' + e.liga;
        (ligas[lk] = ligas[lk] || []).push(e);
      } else if ((!d || ahora - d.t >= VIGENCIA_MS) && ahora - i.ultimo >= Math.min(60, 2 * Math.pow(2, i.n)) * 60000) {
        calendarios.push(e);
      }
    });
    Object.keys(ligas).forEach(function (lk) {
      var e0 = ligas[lk][0];
      pendientes++;
      consultarMarcador(e0.deporte, e0.liga, ligas[lk], function () { uno(); });
    });
    if (calendarios.length) {   // de uno en uno: cada respuesta pesa y no deben convivir en memoria
      pendientes++;
      (function siguiente(n) {
        if (n >= calendarios.length) { uno(); return; }
        cargarCalendario(calendarios[n], function () { pintar(); siguiente(n + 1); });
      })(0);
    }
    if (pendientes) { enCurso = true; inicioCurso = Date.now(); }
    pintar(); // con lo que ya hay (la caché) mientras llegan los datos
  }

  function iniciar() {
    clearInterval(temporizador);
    cancelarPeticiones();
    enCurso = false;
    datos = demo ? demo.datos : leerCache();
    intentos = {};
    pintar();
    if (demo) return;
    temporizador = setInterval(tic, SONDEO_MS);
    setTimeout(tic, 3000);   // al encender: calendario del día y marcador si hay partido
  }

  // ---------- API para el menú ----------
  function guardarCfg() {
    guardar('equipos', cfg);
    var nuevos = {};
    cfg.lista.forEach(function (e) { if (datos[claveEquipo(e)]) nuevos[claveEquipo(e)] = datos[claveEquipo(e)]; });
    datos = nuevos;
    guardarCache();
    pintar();
    setTimeout(tic, 200);
  }

  function agregar(e) {
    if (demo) return false;
    var nuevo = normalizar({ lista: [e] }).lista[0];
    if (!nuevo || cfg.lista.length >= MAX_EQUIPOS) return false;
    for (var i = 0; i < cfg.lista.length; i++) if (claveEquipo(cfg.lista[i]) === claveEquipo(nuevo)) return false;
    cfg.lista.push(nuevo);
    cfg.activa = true;
    guardarCfg();
    return true;
  }
  function quitar(i) {
    if (demo || i < 0 || i >= cfg.lista.length) return;
    cfg.lista.splice(i, 1);
    guardarCfg();
  }
  function mover(i, paso) {
    var j = i + paso;
    if (demo || i < 0 || j < 0 || i >= cfg.lista.length || j >= cfg.lista.length) return;
    var x = cfg.lista[i];
    cfg.lista[i] = cfg.lista[j];
    cfg.lista[j] = x;
    guardarCfg();
  }
  function setActiva(si) {
    if (demo) return;
    cfg.activa = !!si;
    guardar('equipos', cfg);
    pintar();
    if (si) setTimeout(tic, 200);
  }

  function resumen() {
    var t = App.t(), n = lista().length;
    if (!n) return t.ninguno;
    return activa() ? t.nEquipos(n) : t.desactivada;
  }

  // ---------- Datos fijos para probar sin red (solo en PC) ----------
  var DEMO_EQUIPOS = {
    futbol: [['Colo-Colo', 'Colo-Colo', '#f2f2f2', '#111', 'chi.1'], ['Universidad de Chile', 'U. de Chile', '#1f4e9c', '#fff', 'chi.1'], ['Real Madrid', 'Real Madrid', '#f4f4f4', '#2b4a8b', 'esp.1'], ['Boca Juniors', 'Boca', '#12326e', '#f5c400', 'arg.1']],
    baloncesto: [['Los Angeles Lakers', 'Lakers', '#552583', '#fdb927', 'nba'], ['Boston Celtics', 'Celtics', '#007a33', '#fff', 'nba']],
    americano: [['Kansas City Chiefs', 'Chiefs', '#e31837', '#ffb81c', 'nfl'], ['San Francisco 49ers', '49ers', '#aa0000', '#b3995d', 'nfl']],
    beisbol: [['New York Yankees', 'Yankees', '#0c2340', '#fff', 'mlb'], ['Los Angeles Dodgers', 'Dodgers', '#005a9c', '#fff', 'mlb']],
    hockey: [['Boston Bruins', 'Bruins', '#fcb514', '#111', 'nhl'], ['Edmonton Oilers', 'Oilers', '#041e42', '#ff4c00', 'nhl']]
  };
  function escudoDemo(nombre, fondo, tinta) {
    var ini = nombre.split(/\s+/).map(function (p) { return p.charAt(0); }).join('').slice(0, 2).toUpperCase();
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><circle cx="48" cy="48" r="44" fill="' + fondo + '" stroke="' + tinta +
      '" stroke-width="5"/><text x="48" y="60" font-family="Arial" font-size="34" font-weight="700" text-anchor="middle" fill="' + tinta + '">' + ini + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function equipoDemo(deporte, i) {
    var l = DEMO_EQUIPOS[deporte] || DEMO_EQUIPOS.futbol, x = l[i % l.length];
    return { id: 'demo-' + deporte + '-' + (i % l.length), nombre: x[0], corto: x[1], escudo: escudoDemo(x[0], x[2], x[3]), liga: x[4] };
  }
  function equiposDemo(deporte, ligaId) {
    var l = DEMO_EQUIPOS[deporte] || DEMO_EQUIPOS.futbol, r = [];
    for (var i = 0; i < l.length; i++) { var e = equipoDemo(deporte, i); e.nombre = l[i][0]; r.push(e); }
    return r;
  }
  var DEPORTE_POR_TURNO = ['futbol', 'baloncesto', 'beisbol', 'americano', 'hockey'];

  // spec: 'hoy,vivo:baloncesto,final' (ver arriba). null sale de la demostración.
  function activarDemo(spec) {
    if (enTv && !S.autoprueba) return false;   // en la TV solo la autoprueba puede usar datos fijos
    if (!spec) { demo = null; iniciar(); return true; }
    var ahora = Date.now(), d = { lista: [], datos: {} };
    String(spec).split(',').slice(0, MAX_EQUIPOS).forEach(function (s, n) {
      var p = s.split(':'), estado = p[0].trim(), dep = p[1] && buscarDeporte(p[1].trim()) ? p[1].trim() : DEPORTE_POR_TURNO[n % DEPORTE_POR_TURNO.length];
      if (estado === 'sin') return;
      var yo = equipoDemo(dep, 0), rival = equipoDemo(dep, 1);
      yo.id += '-' + n;
      if (estado === 'largo') { yo.nombre = 'Club Deportivo Universidad Católica de Valparaíso'; rival.nombre = 'Asociación Atlética Argentinos Juniors del Oeste'; }
      var liga = buscarDeporte(dep).ligas[0];
      var ev = { id: 'demo-' + n, fecha: ahora, estado: 'pre', tipo: 'STATUS_SCHEDULED', reloj: '', periodo: 0, detalle: '', comp: liga.corto, sinHora: false,
        eq: [{ id: yo.id, nombre: yo.nombre, corto: yo.corto, escudo: yo.escudo, pts: null, casa: n % 2 === 0 }, { id: rival.id, nombre: rival.nombre, corto: rival.corto, escudo: rival.escudo, pts: null, casa: n % 2 !== 0 }] };
      var reg = { futbol: 'STATUS_IN_PROGRESS' };
      var dd = { t: ahora, ev: ev, ult: null, fin: 0 };
      if (estado === 'hoy' || estado === 'largo') ev.fecha = ahora + 3 * 3600000;
      else if (estado === 'manana') ev.fecha = ahora + 27 * 3600000;
      else if (estado === 'dia') ev.fecha = ahora + 4 * 86400000;
      else if (estado === 'vivo' || estado === 'descanso') {
        ev.estado = 'in'; ev.fecha = ahora - 3000000; ev.tipo = estado === 'descanso' ? 'STATUS_HALFTIME' : (reg[dep] || 'STATUS_IN_PROGRESS');
        ev.reloj = dep === 'futbol' ? "67'" : '5:23'; ev.periodo = dep === 'futbol' ? 2 : 3; ev.detalle = dep === 'beisbol' ? 'Top 5th' : '';
        ev.eq[0].pts = dep === 'futbol' ? '2' : dep === 'beisbol' ? '3' : '78'; ev.eq[1].pts = dep === 'futbol' ? '1' : dep === 'beisbol' ? '4' : '74';
      } else if (estado === 'final') {
        ev.estado = 'post'; ev.fecha = ahora - 3 * 3600000; ev.tipo = 'STATUS_FINAL';
        ev.eq[0].pts = dep === 'futbol' ? '3' : '112'; ev.eq[1].pts = dep === 'futbol' ? '1' : '104';
        dd.ev = null; dd.ult = ev; dd.fin = ahora - 3600000;
      } else return;
      d.lista.push({ deporte: dep, liga: liga.id, id: yo.id, nombre: yo.nombre, corto: yo.corto, escudo: yo.escudo });
      d.datos[dep + '/' + liga.id + '/' + yo.id] = dd;
    });
    demo = d;
    iniciar();
    return true;
  }

  // Vuelve a leer lo guardado (la autoprueba cambia y restaura el almacenamiento a mano).
  function reiniciar() {
    cfg = normalizar(leer('equipos', {}));
    demo = null;
    iniciar();
  }

  window.Equipos = {
    MAX: MAX_EQUIPOS,
    ligas: function () { return window.LIGAS_EQUIPOS || []; },
    liga: buscarLiga,
    lista: lista,
    activa: activa,
    setActiva: setActiva,
    agregar: agregar,
    quitar: quitar,
    mover: mover,
    cargarEquipos: cargarEquipos,
    soltarEquipos: soltarEquipos,
    resumen: resumen,
    enDemo: function () { return !!demo; },
    demo: activarDemo,
    pintar: pintar,
    partidos: partidos,
    ubicar: ubicar,
    tic: tic,
    reiniciar: reiniciar,
    // Zona que ocupa la tarjeta (null si no se ve): los cuadros de la pared la esquivan.
    zonaCredito: zonaCredito,
    caja: function () { return document.body.classList.contains('oculto') ? null : cajaVista; },
    // Para la autoprueba: estado interno resumido.
    diagnostico: function () {
      var mostrada = !!tarjeta && tarjeta.classList.contains('visible');
      return { visible: mostrada, oculta: visible && !mostrada, modo: decision ? decision.modo : null, escala: decision ? decision.k : null,
        filas: mostrada ? tarjeta.getElementsByClassName('eq-fila').length : 0, caja: cajaVista, peticiones: peticiones.length };
    },
    _marcador: function (equipo, ev) { var d = datos[claveEquipo(equipo)]; if (d) { aplicarMarcador(d, ev); pintar(); } },
    _datos: function () { return datos; },
    _compactar: compactar
  };

  // ?equipos-demo=… (solo en PC)
  var m = !enTv && /[?&]equipos-demo=([^&]*)/.exec(location.search);
  if (m) activarDemo(decodeURIComponent(m[1]) || 'hoy');
  else iniciar();
  setInterval(derivar, 5 * 60000);
})();
