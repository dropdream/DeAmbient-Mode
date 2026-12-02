(function () {
  'use strict';

  var VERSION = '1.5.0';
  var S = window.AMBIENTE || {};
  var $ = function (id) { return document.getElementById(id); };

  // ---------- Preferencias guardadas en la TV ----------
  function leer(clave, porDefecto) {
    try {
      var v = localStorage.getItem('ambiente.' + clave);
      return v === null ? porDefecto : JSON.parse(v);
    } catch (e) { return porDefecto; }
  }
  function guardar(clave, valor) {
    try { localStorage.setItem('ambiente.' + clave, JSON.stringify(valor)); } catch (e) { /* sin almacenamiento */ }
  }

  // Opciones de reloj, fecha y clima (los nombres visibles están en i18n.js).
  var OPCIONES_RELOJ = {
    tipo: ['digital', 'digital12'].concat(window.Relojes ? window.Relojes.tipos : []),
    fuente: ['sistema', 'josefin', 'cormorant', 'playfair', 'quicksand', 'bebas', 'spacemono'],
    tamano: ['pequeno', 'mediano', 'grande'],
    posicion: ['abajo-izq', 'abajo-der', 'arriba-izq', 'arriba-der', 'centro']
  };
  var RELOJ_POR_DEFECTO = {
    tipo: S.formato24h === false ? 'digital12' : 'digital',
    fuente: 'sistema',
    tamano: 'mediano',
    posicion: 'abajo-izq',
    fecha: true,
    clima: true,
    musica: true
  };
  function leerReloj() {
    var r = leer('reloj', {}) || {};
    if (r.tipo === 'clasico') r.tipo = 'porcelana'; // nombre usado en la versión 1.2.0
    var out = {};
    for (var k in RELOJ_POR_DEFECTO) {
      var v = r[k];
      var valido = OPCIONES_RELOJ[k] ? OPCIONES_RELOJ[k].indexOf(v) >= 0 : typeof v === 'boolean';
      out[k] = valido ? v : RELOJ_POR_DEFECTO[k];
    }
    return out;
  }

  var estado = {
    reloj: leerReloj(),
    idioma: leer('idioma', S.idioma === 'en' ? 'en' : 'es'),
    escena: leer('escena', S.escenaInicial || 'aurora'),
    ubicacion: leer('ubicacion', { nombre: S.ciudad, lat: S.latitud, lon: S.longitud }),
    brillo: leer('brillo', 1),
    misAmbientes: leer('misAmbientes', []) || [],
    panelVisible: true
  };

  function T() { return window.TEXTOS[estado.idioma] || window.TEXTOS.es; }

  // ---------- Catálogo de ambientes ----------
  function escenas() {
    var lista = [];
    estado.misAmbientes.forEach(function (a) {
      lista.push({ id: a.id, tipo: 'fotos', fotos: a.fotos, nombre: a.nombre, propio: true });
    });
    (S.videos || []).forEach(function (v) {
      lista.push({ id: v.id, tipo: 'video', src: v.archivo, nombre: v[estado.idioma] || v.es || v.id });
    });
    (S.galerias || []).forEach(function (g) {
      lista.push({ id: g.id, tipo: 'fotos', galeria: g, nombre: g[estado.idioma] || g.es || g.id,
        detalle: (T().grupos[g.grupo] || '') + ' · ' + (window.Galerias ? window.Galerias.nombreFuente(g.fuente) : g.fuente) });
    });
    lista.push({ id: 'aurora', tipo: 'aurora', nombre: T().escenas.aurora });
    lista.push({ id: 'minimal', tipo: 'minimal', nombre: T().escenas.minimal });
    if (S.fotos && S.fotos.length) lista.push({ id: 'fotos', tipo: 'fotos', fotos: S.fotos, nombre: T().escenas.fotos });
    return lista;
  }
  function buscarEscena(id) {
    var l = escenas();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return l[0];
  }

  // ---------- Reloj ----------
  function dosDigitos(n) { return n < 10 ? '0' + n : '' + n; }
  function mayuscula(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function actualizarReloj() {
    var d = new Date();
    var t = T();
    var h = d.getHours();
    var sufijo = '';
    var formato24 = relojVisible.tipo !== 'digital12' && S.formato24h !== false;
    if (!formato24) {
      sufijo = h < 12 ? t.am : t.pm;
      h = h % 12 || 12;
    }
    $('hm').textContent = (formato24 ? dosDigitos(h) : h) + ':' + dosDigitos(d.getMinutes());
    $('ampm').textContent = sufijo;
    if (window.Relojes) window.Relojes.actualizar(d, { formato24: formato24, pronostico: pronostico });
    $('fecha').textContent = mayuscula(t.fecha(t.dias[d.getDay()], d.getDate(), t.meses[d.getMonth()]));
    aplicarBrillo();
  }

  // ---------- Apariencia del reloj, fecha y clima ----------
  // relojVisible es lo que se ve ahora: lo guardado o una vista previa desde el menú.
  var relojVisible = estado.reloj;
  var tipoMontado = null;

  function cambiarClase(prefijo, valor) {
    var c = document.body.className.split(' ').filter(function (x) { return x && x.indexOf(prefijo) !== 0; });
    c.push(prefijo + valor);
    document.body.className = c.join(' ');
  }
  function aplicarReloj(r) {
    r = r || estado.reloj;
    relojVisible = r;
    var analogico = !!(window.Relojes && window.Relojes.existe(r.tipo));
    cambiarClase('reloj-', analogico ? 'analogico' : 'digital');
    document.body.classList.toggle('con-digital', analogico && window.Relojes.tieneDigital(r.tipo));
    if (tipoMontado !== r.tipo) {
      tipoMontado = r.tipo;
      if (window.Relojes) window.Relojes.montar(analogico ? r.tipo : null, $('analogico'));
    }
    cambiarClase('fuente-', r.fuente);
    cambiarClase('tam-', r.tamano);
    cambiarClase('pos-', r.posicion);
    document.body.classList.toggle('sin-fecha', !r.fecha);
    document.body.classList.toggle('sin-clima', !r.clima);
    document.body.classList.toggle('sin-musica', !r.musica);
    actualizarReloj();
  }

  // ---------- Clima (Open-Meteo) ----------
  var ICONOS = {
    sol: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="20" cy="20" r="7"/><path d="M20 3v5M20 32v5M3 20h5M32 20h5M8 8l3.5 3.5M28.5 28.5L32 32M8 32l3.5-3.5M28.5 11.5L32 8"/></svg>',
    nube: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M12 30h17a7 7 0 0 0 0-14 10 10 0 0 0-19 3 5.5 5.5 0 0 0 2 11z"/></svg>',
    lluvia: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 24h17a7 7 0 0 0 0-14 10 10 0 0 0-19 3 5.5 5.5 0 0 0 2 11z"/><path d="M14 29l-2 5M21 29l-2 5M28 29l-2 5"/></svg>',
    nieve: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M20 4v32M6 12l28 16M6 28l28-16"/></svg>',
    tormenta: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 24h17a7 7 0 0 0 0-14 10 10 0 0 0-19 3 5.5 5.5 0 0 0 2 11z"/><path d="M21 26l-4 6h6l-4 6"/></svg>',
    niebla: '<svg width="40" height="40" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 14h28M4 21h32M8 28h24"/></svg>'
  };

  function describirClima(codigo, esDia) {
    if (codigo === 0) return [esDia ? 'sol' : 'nube', esDia ? 'despejado' : 'nocheDespejada'];
    if (codigo <= 2) return [esDia ? 'sol' : 'nube', 'parcial'];
    if (codigo === 3) return ['nube', 'nublado'];
    if (codigo === 45 || codigo === 48) return ['niebla', 'niebla'];
    if (codigo >= 51 && codigo <= 57) return ['lluvia', 'llovizna'];
    if (codigo >= 61 && codigo <= 67) return ['lluvia', 'lluvia'];
    if (codigo >= 71 && codigo <= 77) return ['nieve', 'nieve'];
    if (codigo >= 80 && codigo <= 82) return ['lluvia', 'chubascos'];
    if (codigo >= 85 && codigo <= 86) return ['nieve', 'nevadas'];
    if (codigo >= 95) return ['tormenta', 'tormenta'];
    return ['nube', ''];
  }

  var ultimoClima = null;
  var pronostico = []; // próximas 12 horas: { hora, temp, icono }

  function leerPronostico(hourly, desfaseSeg) {
    var lista = [];
    if (!hourly || !hourly.time) return lista;
    // "Ahora" en la hora local de la ubicación elegida (puede ser otra zona horaria).
    var ahora = new Date(Date.now() + (desfaseSeg || 0) * 1000);
    var claveAhora = ahora.getUTCFullYear() + '-' + dosDigitos(ahora.getUTCMonth() + 1) + '-' +
      dosDigitos(ahora.getUTCDate()) + 'T' + dosDigitos(ahora.getUTCHours());
    for (var i = 0; i < hourly.time.length && lista.length < 12; i++) {
      var t = hourly.time[i]; // hora local de la ubicación, p. ej. "2026-12-02T16:00"
      if (t.slice(0, 13) < claveAhora) continue;
      lista.push({
        hora: parseInt(t.slice(11, 13), 10),
        temp: hourly.temperature_2m[i],
        icono: describirClima(hourly.weather_code[i], hourly.is_day ? hourly.is_day[i] === 1 : true)[0]
      });
    }
    return lista;
  }

  function pintarClima() {
    if (!ultimoClima) return;
    var info = describirClima(ultimoClima.weather_code, ultimoClima.is_day === 1);
    $('clima-icono').innerHTML = ICONOS[info[0]];
    $('clima-temp').textContent = Math.round(ultimoClima.temperature_2m) + '°';
    var desc = info[1] ? T().clima[info[1]] : '';
    var ciudad = estado.ubicacion && estado.ubicacion.nombre;
    $('clima-desc').textContent = desc + (ciudad ? ' · ' + ciudad : '');
  }

  function actualizarClima() {
    var u = estado.ubicacion;
    if (!u || typeof u.lat !== 'number' || typeof u.lon !== 'number') return;
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + u.lat +
      '&longitude=' + u.lon + '&current=temperature_2m,weather_code,is_day' +
      '&hourly=temperature_2m,weather_code,is_day&forecast_days=2&timezone=auto';
    var xhr = new XMLHttpRequest();
    xhr.open('GET', url);
    xhr.timeout = 15000;
    xhr.onload = function () {
      try {
        var datos = JSON.parse(xhr.responseText);
        ultimoClima = datos.current;
        pronostico = leerPronostico(datos.hourly, datos.utc_offset_seconds);
        pintarClima();
        actualizarReloj();
      } catch (e) { /* se mantiene el último dato */ }
    };
    xhr.send();
  }

  // ---------- Fondo aurora (canvas a baja resolución, escalado suave) ----------
  var canvas = $('fondo');
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var PALETAS = [
    [[34, 90, 160], [120, 60, 170], [20, 150, 140], [200, 90, 120]],
    [[200, 110, 60], [150, 50, 90], [60, 40, 120], [230, 170, 90]],
    [[30, 120, 90], [20, 80, 140], [110, 170, 120], [40, 60, 110]]
  ];
  var manchas = [];
  for (var i = 0; i < 5; i++) {
    manchas.push({
      fx: 0.00007 + Math.random() * 0.00008,
      fy: 0.00006 + Math.random() * 0.00008,
      px: Math.random() * 6.28,
      py: Math.random() * 6.28,
      r: 55 + Math.random() * 45,
      c: i % 4
    });
  }

  function mezclar(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }

  function colorActual(indice, t) {
    var ciclo = (t / 600000) % PALETAS.length;
    var p = Math.floor(ciclo);
    var f = ciclo - p;
    f = f * f * (3 - 2 * f);
    return mezclar(PALETAS[p][indice], PALETAS[(p + 1) % PALETAS.length][indice], f);
  }

  var ultimoCuadro = 0;
  function dibujar(t) {
    requestAnimationFrame(dibujar);
    if (escenaActiva.tipo !== 'aurora' || t - ultimoCuadro < 50) return; // ~20 fps
    ultimoCuadro = t;

    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#05060a';
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';

    for (var i = 0; i < manchas.length; i++) {
      var m = manchas[i];
      var x = W / 2 + Math.sin(t * m.fx + m.px) * W * 0.45;
      var y = H / 2 + Math.cos(t * m.fy + m.py) * H * 0.45;
      var c = colorActual(m.c, t);
      var g = ctx.createRadialGradient(x, y, 0, x, y, m.r);
      var rgb = Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]);
      g.addColorStop(0, 'rgba(' + rgb + ',0.55)');
      g.addColorStop(1, 'rgba(' + rgb + ',0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // ---------- Fotos ----------
  var fotoIdx = -1, capaActiva = 'fotoA', temporizadorFotos = null, intentosFallidos = 0;
  var temporizadorCredito = null;

  // Crédito de la obra (galerías): título y fecha; autor y origen.
  function mostrarCredito(item) {
    var el = $('credito');
    el.classList.remove('visible');
    clearTimeout(temporizadorCredito);
    if (!item || typeof item === 'string' || !item.titulo) return;
    temporizadorCredito = setTimeout(function () {
      $('credito-titulo').textContent = item.titulo + (item.fecha ? ', ' + item.fecha : '');
      $('credito-autor').textContent = [item.autor, item.fuente].filter(Boolean).join(' · ');
      el.classList.add('visible');
    }, 1200);
  }

  // Cada elemento es una URL (fotos propias) o { src, titulo, autor, fecha, fuente } (galerías).
  function siguienteFoto() {
    var escena = escenaActiva;
    var lista = escena.fotos || [];
    if (!lista.length) return;
    fotoIdx = (fotoIdx + 1) % lista.length;
    var siguiente = capaActiva === 'fotoA' ? 'fotoB' : 'fotoA';
    var item = lista[fotoIdx];
    var src = typeof item === 'string' ? item : item.src;
    var img = new Image();
    img.onload = function () {
      if (escena !== escenaActiva) return; // se cambió de ambiente mientras cargaba
      intentosFallidos = 0;
      mostrarCredito(item);
      var capa = $(siguiente);
      capa.style.backgroundImage = 'url("' + src.replace(/"/g, '%22') + '")';
      // Reinicia el zoom lento para cada foto.
      capa.classList.remove('visible');
      void capa.offsetWidth;
      capa.classList.add('visible');
      $(capaActiva).classList.remove('visible');
      capaActiva = siguiente;
    };
    img.onerror = function () {
      // Foto ilegible (o USB retirado): salta a la siguiente sin quedar en bucle infinito.
      if (escena === escenaActiva && ++intentosFallidos < lista.length) siguienteFoto();
    };
    img.src = src;
  }

  // ---------- Videos ----------
  var video = $('video');
  function reproducirVideo(src) {
    video.classList.remove('listo');
    if (video.getAttribute('src') !== src) video.setAttribute('src', src);
    var p = video.play();
    if (p && p.catch) p.catch(function () { /* reintenta cuando el video esté listo */ });
  }
  video.addEventListener('playing', function () { video.classList.add('listo'); });
  video.addEventListener('canplay', function () {
    if (escenaActiva.tipo === 'video' && video.paused) video.play();
  });

  // ---------- Aplicar ambiente ----------
  var escenaActiva = { tipo: 'aurora' };

  function aplicarEscena() {
    escenaActiva = buscarEscena(estado.escena);
    estado.escena = escenaActiva.id;
    cambiarClase('tipo-', escenaActiva.tipo);

    clearInterval(temporizadorFotos);
    mostrarCredito(null);
    document.body.classList.toggle('modo-arte', !!escenaActiva.galeria);
    if (escenaActiva.tipo === 'fotos') {
      var seg = escenaActiva.galeria ? (S.segundosPorObra || 90) : (S.segundosPorFoto || 60);
      var empezar = function () {
        fotoIdx = -1;
        intentosFallidos = 0;
        document.documentElement.style.setProperty('--seg-foto', seg + 's');
        siguienteFoto();
        temporizadorFotos = setInterval(siguienteFoto, seg * 1000);
      };
      if (escenaActiva.galeria) {
        // Mientras llega la lista, quita la obra del ambiente anterior.
        $('fotoA').classList.remove('visible');
        $('fotoB').classList.remove('visible');
        var escena = escenaActiva;
        var avisoCarga = setTimeout(function () { aviso(T().cargandoGaleria, 4000); }, 600);
        window.Galerias.cargar(escena.galeria, function (obras) {
          clearTimeout(avisoCarga);
          if (escena !== escenaActiva) return;
          if (!obras || !obras.length) { aviso(T().sinGaleria, 5000); return; }
          escena.fotos = obras;
          empezar();
        });
      } else {
        empezar();
      }
    }
    if (escenaActiva.tipo === 'video') {
      reproducirVideo(escenaActiva.src);
    } else {
      video.pause();
    }
  }

  // ---------- Brillo, noche e inactividad ----------
  function esNoche() {
    var h = new Date().getHours();
    var desde = S.nocheDesde, hasta = S.nocheHasta;
    if (typeof desde !== 'number' || typeof hasta !== 'number') return false;
    return desde > hasta ? (h >= desde || h < hasta) : (h >= desde && h < hasta);
  }

  var inactivo = false, temporizadorInactividad = null;
  function reiniciarInactividad() {
    clearTimeout(temporizadorInactividad);
    var min = S.minutosInactividad;
    if (typeof min !== 'number' || min <= 0) return;
    temporizadorInactividad = setTimeout(function () {
      inactivo = true;
      if (window.Menu) window.Menu.cerrar();
      aplicarBrillo();
    }, min * 60 * 1000);
  }

  function aplicarBrillo() {
    var b = estado.brillo * (esNoche() ? (S.brilloNoche || 0.35) : 1);
    if (inactivo) b = Math.min(b, typeof S.brilloInactivo === 'number' ? S.brilloInactivo : 0.15);
    $('atenuador').style.opacity = (1 - b).toFixed(2);
  }

  function cambiarBrillo(paso) {
    estado.brillo = Math.round(Math.max(0.2, Math.min(1, estado.brillo + paso)) * 10) / 10;
    guardar('brillo', estado.brillo);
    aplicarBrillo();
    aviso(T().brillo + ' ' + Math.round(estado.brillo * 100) + '%');
  }

  function desplazarPanel() {
    // Mueve el reloj unos píxeles cada minuto para no dejar imágenes fijas.
    var dx = Math.round((Math.random() - 0.5) * 80);
    var dy = Math.round((Math.random() - 0.5) * 60);
    $('contenido').style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  }

  var temporizadorAviso = null;
  function aviso(texto, ms) {
    var el = $('aviso');
    el.textContent = texto;
    el.classList.add('visible');
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () { el.classList.remove('visible'); }, ms || 1800);
  }

  function salir() {
    try { tizen.application.getCurrentApplication().exit(); } catch (e) { /* fuera de la TV */ }
  }

  // ---------- API para el menú ----------
  window.App = {
    VERSION: VERSION,
    CREADOR: 'ECEDO 2026',
    t: T,
    escenas: escenas,
    escena: function () { return estado.escena; },
    setEscena: function (id) {
      estado.escena = id;
      guardar('escena', id);
      aplicarEscena();
    },
    idioma: function () { return estado.idioma; },
    setIdioma: function (l) {
      estado.idioma = l;
      guardar('idioma', l);
      document.documentElement.lang = l;
      actualizarReloj();
      pintarClima();
      if (window.Musica) window.Musica.pintar();
    },
    OPCIONES_RELOJ: OPCIONES_RELOJ,
    reloj: function () { return estado.reloj; },
    setReloj: function (clave, valor) {
      estado.reloj[clave] = valor;
      guardar('reloj', estado.reloj);
      aplicarReloj();
    },
    // Muestra un ajuste sin guardarlo (al recorrer opciones en el menú).
    previewReloj: function (clave, valor) {
      var copia = {};
      for (var k in estado.reloj) copia[k] = estado.reloj[k];
      copia[clave] = valor;
      aplicarReloj(copia);
    },
    restaurarReloj: function () {
      if (relojVisible !== estado.reloj) aplicarReloj();
    },
    misAmbientes: function () { return estado.misAmbientes; },
    crearAmbiente: function (carpeta) {
      var id = 'mio-' + Date.now();
      estado.misAmbientes.push({ id: id, nombre: carpeta.nombre, fotos: carpeta.fotos, uri: carpeta.uri });
      guardar('misAmbientes', estado.misAmbientes);
      return id;
    },
    borrarAmbiente: function (id) {
      estado.misAmbientes = estado.misAmbientes.filter(function (a) { return a.id !== id; });
      guardar('misAmbientes', estado.misAmbientes);
      if (estado.escena === id) { estado.escena = S.escenaInicial || 'aurora'; guardar('escena', estado.escena); }
      aplicarEscena();
    },
    ubicacion: function () { return estado.ubicacion; },
    setUbicacion: function (u) {
      estado.ubicacion = u;
      guardar('ubicacion', u);
      $('clima-desc').textContent = u.nombre;
      actualizarClima();
    },
    aviso: aviso
  };

  // ---------- Control remoto ----------
  var TECLA = { IZQ: 37, ARRIBA: 38, DER: 39, ABAJO: 40, OK: 13, RETURN: 10009, ESC: 27 };
  window.TECLA = TECLA;

  document.addEventListener('keydown', function (ev) {
    reiniciarInactividad();
    if (inactivo) {
      inactivo = false;
      aplicarBrillo();
      // La primera tecla tras la inactividad solo despierta la pantalla (Return sí sale).
      if (ev.keyCode !== TECLA.RETURN && ev.keyCode !== TECLA.ESC) { ev.preventDefault(); return; }
    }

    // Play/Pausa, CH+/CH- y demás teclas multimedia funcionan siempre, con o sin menú.
    if (window.Musica && window.Musica.tecla(ev.keyCode)) {
      ev.preventDefault();
      if (window.Menu && window.Menu.abierto()) window.Menu.refrescar();
      return;
    }

    if (window.Menu && window.Menu.abierto()) {
      window.Menu.tecla(ev);
      return;
    }

    switch (ev.keyCode) {
      case TECLA.DER: window.Menu.abrir(); break;
      case TECLA.ARRIBA: cambiarBrillo(0.1); break;
      case TECLA.ABAJO: cambiarBrillo(-0.1); break;
      case TECLA.OK:
        estado.panelVisible = !estado.panelVisible;
        document.body.classList.toggle('oculto', !estado.panelVisible);
        break;
      case TECLA.RETURN: case TECLA.ESC: salir(); break;
      default: return;
    }
    ev.preventDefault();
  });

  // Vuelve a reproducir el video si la app regresa al primer plano.
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && escenaActiva.tipo === 'video') video.play();
  });

  // ---------- Arranque ----------
  document.documentElement.lang = estado.idioma;
  aplicarEscena();
  aplicarReloj();
  requestAnimationFrame(dibujar);
  reiniciarInactividad();
  actualizarReloj();
  actualizarClima();
  setInterval(actualizarReloj, 1000);
  setInterval(actualizarClima, 15 * 60 * 1000);
  setInterval(desplazarPanel, 60 * 1000);
  setTimeout(function () { aviso(T().pistaMenu, 5000); }, 1500);

  // Diagnóstico opcional: envía a la PC lo que la app puede leer en la TV.
  if (S.diagnostico && window.Fotos) {
    setTimeout(function () {
      window.Fotos.diagnostico(function (info) {
        info.version = VERSION;
        var xhr = new XMLHttpRequest();
        xhr.open('POST', S.diagnostico);
        xhr.setRequestHeader('Content-Type', 'text/plain');
        xhr.send(JSON.stringify(info));
      });
    }, 3000);
  }
})();
