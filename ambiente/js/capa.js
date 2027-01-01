// Modo Cuadro: la obra es el fondo y no se mueve (js/cuadros.js); la hora, el clima, Mis equipos, la radio y el
// crédito van por delante, en una sola capa. Sin pared, a los lados de la obra si a cada uno quedan 361 px de
// paspartú o más; si no, en una banda abajo, con paspartú y bisel detrás de ella donde tape la obra. Con pared,
// siempre a los lados. Solo se anima la opacidad (la TV es lenta).
(function () {
  'use strict';

  var FRANJA_LADOS = 361;           // px de paspartú a cada lado de la obra para poner ahí los widgets
  var BANDA_Y = 924;                // la banda va de aquí al borde de abajo (156 px)
  var RELEVO_MS = 1300;             // la obra nueva aparece cuando ya se fue la anterior (como en cuadros.js)
  var CON_MENU_X = 600;             // vista previa desde el menú: la columna izquierda se corre a su derecha
  var ZOOM_MIN = 0.85;              // si algo no cabe (fuente ancha, 12 h, idioma largo) se achica hasta aquí

  // Tinta por paspartú y por pared: principal, secundaria y tono detrás de cada lado (medidos para 4,5:1 o más).
  var TINTA_MAT = {
    blanco: ['#1b1a18', '#6d6b67'], crema: ['#1b1a18', '#646056'], negro: ['#f2efe8', '#888783'],
    gris: ['#1b1a18', '#292827'], verde: ['#1b1a18', '#1b1a18'], azul: ['#f2efe8', '#b5b9bf']
  };
  var TINTA_PARED = {
    oscura: ['#f2efe8', '#9c9993', ''],
    yeso: ['#1b1a18', '#494743', 'rgba(255,255,255,.3)'],
    hormigon: ['#f2efe8', '#e0ded8', 'rgba(0,0,0,.4)'],
    ladrillo: ['#1b1a18', '#484643', 'rgba(255,255,255,.3)'],
    madera: ['#f2efe8', '#e6e0d7', 'rgba(0,0,0,.28)'],
    lino: ['#1b1a18', '#33322e', 'rgba(255,255,255,.3)'],
    papel: ['#f2efe8', '#aaaca7', 'rgba(0,0,0,.28)']
  };

  var cont = document.getElementById('capa');
  var activo = false, estilo = { paspartu: 'blanco', pared: 'ninguna' };
  var obra = null, pieza = null;    // rectángulo y datos de la obra que se ve (null: aún no hay)
  var temporizador = null, espera = null, porEntrar = null, deriva = { x: 0, y: 0 };
  var htmlDe = {};                  // lo último escrito en cada bloque: solo se reescribe lo que cambia

  function crear(clase, padre) {
    var d = document.createElement('div');
    d.className = clase;
    if (padre) padre.appendChild(d);
    return d;
  }
  var tonoIzq = crear('capa-tono izq', cont), tonoDer = crear('capa-tono der', cont);
  var detras = crear('capa-detras', cont), corte = crear('capa-corte', cont);
  var bisel = crear('bisel', corte);
  var colIzq = crear('capa-col izq', cont), colDer = crear('capa-col der', cont);
  var etiqueta = crear('capa-etiqueta', cont), fila = crear('capa-fila', cont);
  var bloque = {
    reloj: crear('c-sec c-reloj'), clima: crear('c-sec c-clima'), dias: crear('c-sec c-dias'),
    equipos: crear('c-sec c-equipos'), radio: crear('c-radio'), credito: crear('c-sec c-credito')
  };

  function esc(s) {
    return String(s === undefined || s === null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function escribir(nombre, html) {
    if (htmlDe[nombre] === html) return false;
    htmlDe[nombre] = html;
    bloque[nombre].innerHTML = html;
    return true;
  }
  function grados(v) { return Math.round(v) + '°'; }

  // ---------- Qué va en cada bloque ----------
  function htmlReloj(d) {
    var ampm = d.ampm ? '<span class="c-ampm">' + esc(d.ampm) + '</span>' : '';
    return '<div class="c-hora"><span class="c-medir">' + (d.ampmAntes ? ampm : '') + esc(d.hora) + (d.ampmAntes ? '' : ampm) + '</span></div>' +
      (d.fecha ? '<div class="c-fecha">' + esc(d.fecha) + '</div>' : '');
  }
  function htmlAhora(c) {
    return '<div class="c-ahora"><span class="c-icono">' + c.icono + '</span><span class="c-temp">' + grados(c.temp) + '</span>' +
      '<span class="c-datos"><span class="c-desc">' + esc(c.desc) + '</span>' +
      (c.hoy ? '<span class="c-rango"><span>' + grados(c.hoy.max) + '</span><span class="c-min">' + grados(c.hoy.min) + '</span></span>' : '') +
      '</span></div>';
  }
  function htmlDias(dias) {
    if (!dias.length) return '';
    return '<div class="c-semana">' + dias.map(function (x) {
      return '<div class="c-dia"><div class="c-dnombre">' + esc(x.nombre) + '</div><div class="c-dicono">' + x.icono + '</div>' +
        '<div class="c-dtemp"><span class="c-max">' + grados(x.max) + '</span><span class="c-min">' + grados(x.min) + '</span></div></div>';
    }).join('') + '</div>';
  }
  function htmlPartidos(l) {
    return l.map(function (p) {
      return '<div class="c-partido c-' + p.tipo + '"><div class="c-eqfila">' + p.a + '<span class="eq-centro">' + p.medio + '</span>' + p.b +
        '</div><div class="c-eqestado">' + p.estado + '</div></div>';
    }).join('');
  }
  function htmlCredito(c, enColumna) {
    if (!c) return '';
    var lineas = [c.autor, c.fuente].filter(Boolean);
    var s = '<div class="c-titulo">' + esc(c.titulo) + '</div>';
    if (enColumna) return s + lineas.map(function (l) { return '<div class="c-autor">' + esc(l) + '</div>'; }).join('');
    return s + (lineas.length ? '<div class="c-autor">' + esc(lineas.join(' · ')) + '</div>' : '');
  }

  // ---------- Disposición ----------
  function aLosLados(o) { return estilo.pared !== 'ninguna' || !o || (1920 - o.w) / 2 >= FRANJA_LADOS; }
  // Con el menú abierto en «Reloj y clima» o «Mis equipos» los widgets siguen a la vista, a la derecha del menú.
  function conMenu() {
    var c = document.body.classList;
    return c.contains('menu-abierto') && c.contains('vista-widgets');
  }
  // La parte de la obra que queda detrás de la banda (null si no la toca).
  function tapada(o) { return o && !aLosLados(o) && o.y + o.h > BANDA_Y ? o : null; }
  function firma(o) {
    var t = tapada(o);
    return (aLosLados(o) ? 'lados' : 'banda') + (t ? [t.x, t.y, t.w].join(',') : '');
  }

  function caja(el, x, y, w, h) {
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.width = w + 'px';
    el.style.height = h + 'px';
    el.style.display = 'block';
  }

  function tinta() {
    var t = estilo.pared === 'ninguna' ? TINTA_MAT[estilo.paspartu] || TINTA_MAT.blanco : TINTA_PARED[estilo.pared] || TINTA_PARED.oscura;
    var clave = estilo.pared + '-' + estilo.paspartu;
    if (cont.getAttribute('data-tinta') === clave) return;
    cont.setAttribute('data-tinta', clave);
    cont.style.setProperty('--t1', t[0]);
    cont.style.setProperty('--t2', t[1]);
    cont.style.setProperty('--t3', t[0] === '#1b1a18' ? 'rgba(27,26,24,.22)' : 'rgba(242,239,232,.22)');
    tonoIzq.style.background = tonoDer.style.background = estilo.pared === 'ninguna' ? '' : t[2];
    if (window.Cuadros) window.Cuadros.biselar(bisel, estilo.paspartu);
    detras.style.background = window.Cuadros ? window.Cuadros.PASPARTU[estilo.paspartu] : '';
  }

  function acomodar(padre, nombres) {
    var visibles = 0;
    nombres.forEach(function (n) {
      var b = bloque[n];
      if (b.parentNode !== padre) padre.appendChild(b);
      var hay = !!htmlDe[n];
      b.style.display = hay ? '' : 'none';
      b.classList.toggle('con-linea', hay && visibles > 0);
      if (hay) visibles++;
    });
    // El orden en el documento es el de la lista.
    for (var i = 0; i < nombres.length; i++) if (padre.children[i] !== bloque[nombres[i]]) padre.insertBefore(bloque[nombres[i]], padre.children[i] || null);
    return visibles;
  }

  // ¿Se sale algo de su sitio? Se mide cada línea que no puede partirse.
  function desborda(el) {
    var l = el.querySelectorAll('.c-medir, .c-fecha, .c-ahora, .c-semana, .c-eqfila, .c-eqestado');
    for (var i = 0; i < l.length; i++) {
      var x = l[i], limite = x.classList.contains('c-medir') ? x.parentNode : x;
      if ((x.classList.contains('c-medir') ? x.offsetWidth : x.scrollWidth) > limite.clientWidth + 1) return true;
    }
    return false;
  }
  function achicar(b, z) {
    b.style.zoom = z === 1 ? '' : z;
  }

  function ajustar(lados) {
    var n, z;
    for (n in bloque) achicar(bloque[n], 1);
    if (lados) {
      ['reloj', 'clima', 'equipos'].forEach(function (nombre) {
        var b = bloque[nombre];
        if (!htmlDe[nombre]) return;
        for (z = 0.95; z >= ZOOM_MIN - 0.001 && desborda(b); z -= 0.05) achicar(b, Math.round(z * 100) / 100);
      });
      return;
    }
    var sobra = function () { return fila.scrollWidth > fila.clientWidth + 1; };
    for (z = 0.95; z >= ZOOM_MIN - 0.001 && sobra(); z -= 0.05) for (n in bloque) achicar(bloque[n], Math.round(z * 100) / 100);
    if (sobra()) bloque.dias.style.display = 'none';
  }

  function colocar() {
    var lados = aLosLados(obra), menu = conMenu(), d = window.App.datosCapa();
    var partidos = window.Equipos && window.Equipos.partidos ? window.Equipos.partidos(lados ? 3 : 2) : [];
    var cred = pieza ? window.App.creditoObra(pieza) : null;
    var conPared = estilo.pared !== 'ninguna';
    // Sin sitio bajo la obra (Fino) o con pared, el crédito va al pie de la columna izquierda.
    var credAlPie = lados && (conPared || !obra || 1080 - (obra.y + obra.h) < 96);
    tinta();
    cont.classList.toggle('lados', lados);
    cont.classList.toggle('banda', !lados);

    var cambio = escribir('reloj', htmlReloj(d));
    var semana = d.clima ? htmlDias(d.clima.dias) : '';
    cambio = escribir('clima', d.clima ? htmlAhora(d.clima) + (lados ? semana : '') : '') || cambio;
    cambio = escribir('dias', d.clima && !lados ? semana : '') || cambio;
    cambio = escribir('equipos', htmlPartidos(partidos)) || cambio;
    cambio = escribir('radio', d.radio ? '♪ ' + esc(d.radio) : '') || cambio;
    var htmlC = htmlCredito(cred, credAlPie);
    // En la banda, la radio comparte bloque con el crédito.
    cambio = escribir('credito', htmlC || (!lados && d.radio ? '<div></div>' : '')) || cambio;

    var clave = [lados, menu, estilo.pared, credAlPie, obra ? [obra.x, obra.y, obra.w, obra.h] : ''].join('|');
    if (!cambio && clave === cont.getAttribute('data-clave')) return;
    cont.setAttribute('data-clave', clave);

    tonoIzq.style.display = tonoDer.style.display = conPared && estilo.pared !== 'oscura' ? 'block' : 'none';
    tonoIzq.style.left = (menu ? CON_MENU_X - 16 : 0) + 'px';
    detras.style.display = corte.style.display = 'none';
    colIzq.style.left = (menu ? CON_MENU_X : 36) + 'px';
    colIzq.style.display = colDer.style.display = lados ? 'block' : 'none';
    fila.style.display = lados ? 'none' : 'flex';
    fila.style.left = (menu ? CON_MENU_X : 100) + 'px';
    fila.style.width = (1920 - 100 - (menu ? CON_MENU_X : 100)) + 'px';

    if (lados) {
      // Sin partidos ni radio, el clima pasa a la derecha (el lado no queda vacío).
      var climaDer = !htmlDe.equipos && !htmlDe.radio;
      acomodar(colIzq, climaDer ? ['reloj'] : ['reloj', 'clima']);
      acomodar(colDer, climaDer ? ['clima'] : ['equipos']);
      if (bloque.radio.parentNode !== colDer) colDer.appendChild(bloque.radio);
      bloque.radio.style.display = htmlDe.radio ? '' : 'none';
      bloque.dias.style.display = 'none';
      if (credAlPie) {
        colIzq.appendChild(bloque.credito);
        etiqueta.style.display = 'none';
      } else {
        etiqueta.appendChild(bloque.credito);
        etiqueta.style.display = 'block';
        etiqueta.style.left = obra.x + 'px';
        etiqueta.style.top = (obra.y + obra.h + 24) + 'px';
        etiqueta.style.width = obra.w + 'px';
      }
      bloque.credito.classList.remove('con-linea');
      bloque.credito.style.display = htmlDe.credito ? '' : 'none';
    } else {
      etiqueta.style.display = 'none';
      acomodar(fila, ['reloj', 'clima', 'dias', 'equipos', 'credito']);
      bloque.credito.classList.remove('con-linea');
      if (bloque.radio.parentNode !== bloque.credito) bloque.credito.appendChild(bloque.radio);
      bloque.radio.style.display = htmlDe.radio ? '' : 'none';
      var n = 0, i;
      for (i = 0; i < fila.children.length; i++) if (fila.children[i].style.display !== 'none') n++;
      fila.style.justifyContent = n < 3 ? 'space-around' : 'space-between';
      var t = tapada(obra);
      if (t) {
        // Paspartú del mismo color sobre la parte de la obra que queda bajo la banda (y 10 px más, por el bisel),
        // y el mismo bisel alrededor de lo que queda a la vista: la ventana del paspartú «se cierra».
        caja(detras, t.x - 10, BANDA_Y, t.w + 20, Math.min(1080, t.y + t.h + 10) - BANDA_Y);
        caja(corte, t.x, t.y, t.w, BANDA_Y - t.y);
      }
    }
    ajustar(lados);
    // Vista previa con el menú: la columna corrida tapa la obra, así que lleva paspartú detrás.
    var previa = lados && menu && obra && !conPared && obra.x < CON_MENU_X + 316;
    detras.classList.toggle('previa', !!previa);
    if (previa) {
      var ultimo = colIzq.children.length ? colIzq.children[colIzq.children.length - 1] : null;
      var alto = credAlPie || !ultimo ? 896 : ultimo.offsetTop + ultimo.offsetHeight;
      caja(detras, CON_MENU_X - 24, 68, 348, alto + 48);
    }
    mover();
  }

  // Deriva anti-quemado: las columnas y la banda se corren unos píxeles (lo que va pegado a la obra, no).
  function mover() {
    var t = 'translate(' + deriva.x + 'px,' + deriva.y + 'px)';
    colIzq.style.transform = colDer.style.transform = fila.style.transform = t;
  }

  function mostrar(si) { cont.classList.toggle('saliendo', !si); }

  function pintar() {
    if (!activo || espera || !window.App || !window.App.datosCapa) return;
    // Sin obra y fundiéndose: no se redibuja (sin obra todo va a los lados, y la banda saltaría antes de irse).
    if (!obra && cont.classList.contains('saliendo')) return;
    colocar();
  }

  window.Capa = {
    // Empieza (o actualiza) el modo Cuadro con ese paspartú y esa pared.
    escena: function (e) {
      var nuevo = !activo;
      estilo = { paspartu: e.paspartu || 'blanco', pared: e.pared || 'ninguna' };
      activo = true;
      document.body.classList.add('modo-cuadro');
      if (nuevo) {
        obra = null;
        pieza = null;
        // Hasta saber la forma de la obra no se sabe si va a los lados o en banda; si tarda, se muestra igual.
        mostrar(estilo.pared !== 'ninguna');
        clearTimeout(temporizador);
        temporizador = setTimeout(function () { if (activo && !obra) { mostrar(true); pintar(); } }, 2500);
      }
      pintar();
    },
    // La obra que se ve cambió. relevo: la anterior aún se está yendo.
    obra: function (rect, p, relevo) {
      if (!activo) return;
      // Un reacomodo de la obra que está entrando, con la anterior aún a la vista, no adelanta la capa: entra a su
      // hora y ya con el sitio nuevo.
      if (espera && p === porEntrar.pieza) { porEntrar.rect = rect; return; }
      porEntrar = { rect: rect, pieza: p };
      clearTimeout(temporizador);
      clearTimeout(espera);
      espera = null;
      var aplicar = function () {
        espera = null;
        obra = porEntrar.rect;
        pieza = porEntrar.pieza;
        pintar();
        etiqueta.classList.remove('saliendo');
        mostrar(true);
      };
      if (!relevo) { aplicar(); return; }
      // Si cambia la disposición o el paspartú de detrás, toda la capa se va con la obra que sale y entra ya en su
      // sitio con la que llega; si no, solo se releva el crédito.
      if (firma(rect) !== firma(obra)) mostrar(false);
      etiqueta.classList.add('saliendo');
      espera = setTimeout(aplicar, RELEVO_MS);
    },
    quitar: function () {
      activo = false;
      clearTimeout(temporizador);
      clearTimeout(espera);
      espera = null;
      obra = null;
      pieza = null;
      document.body.classList.remove('modo-cuadro');
      cont.classList.remove('saliendo');
    },
    // Cambió la hora, el clima, los partidos, la música, la fuente, el idioma o el menú.
    pintar: function (rehacer) {
      if (rehacer) { htmlDe = {}; cont.removeAttribute('data-clave'); }
      pintar();
    },
    derivar: function (d) { deriva = { x: Math.round(d.x / 2), y: Math.round(d.y / 2) }; if (activo) mover(); },
    // Para la autoprueba: cómo quedó la capa.
    diagnostico: function () {
      return { activo: activo, lados: aLosLados(obra), obra: obra, visible: !cont.classList.contains('saliendo') && getComputedStyle(cont).opacity !== '0' };
    }
  };
})();
