// Cuadros: una obra a la vez (modo 'cuadro') o varias en la pared (modo 'galeria').
// Las obras son fotos y videos del USB o de una galería de arte.
// Modo cuadro: la obra es el fondo, centrada y fija; los widgets van por delante (js/capa.js). Sin pared, el
// paspartú llena la pantalla (la TV es el marco); con pared, el cuadro va en una caja fija con los lados libres.
// Modo galería: los cuadros se acomodan en la zona libre de la pantalla, fuera del reloj.
// En la TV más lenta solo un video se decodifica con fluidez: nunca hay más de un video a la vez.
(function () {
  'use strict';

  var cont = document.getElementById('cuadros');
  var moldura = 12;      // grosor del marco (px); 0 = sin marco
  var escalaMat = 1;     // grosor del paspartú: fino, medio o grueso
  var MOLDURAS = { ninguno: 0, negro: 12, blanco: 12, madera: 14, dorado: 14 };
  var ESCALA_MAT = { fino: 0.55, medio: 1, grueso: 1.7 };
  var BORDE = 50;        // margen con el borde de la pantalla
  var AIRE = 60;         // separación con el reloj
  var SEPARACION = 70;   // entre cuadros de la galería
  var MAX_GALERIA = 3;
  var MARGEN_SOLA = { fino: 48, medio: 100, grueso: 180 };   // cuadro sin pared: margen mínimo según el grosor
  var CAJA_PARED = { x: 361, y: 100, w: 1198, h: 880 };      // cuadro con pared: caja fija que deja libres los lados
  var PASPARTU = { blanco: '#f2efe8', crema: '#e7dcc5', negro: '#161616', gris: '#8e9096', verde: '#6f8a76', azul: '#2f4468' };
  var pared = 'ninguna', grosor = 'medio';

  var escena = null, piezas = [], idx = -1, seg = 60, ultima = null;
  var gen = 0;           // cambia al iniciar/detener: descarta cargas de un ambiente anterior
  var temporizador = null, proximo = 0, fallos = 0;
  var slots = [];        // { nodo, medio, w, h, pendiente, carga }
  var cajas = [];        // zona de cada hueco de la galería

  // ---------- Carga de una obra (foto o video) ----------
  function soltar(m) {
    if (!m || m.tagName !== 'VIDEO') return;
    m.pause();
    m.removeAttribute('src');
    try { m.load(); } catch (e) { /* libera el decodificador */ }
  }

  function reproducir(v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* se reintenta al poder reproducir */ });
  }

  function cargar(p, listo) {
    if (p.tipo === 'video') {
      var v = document.createElement('video');
      v.muted = true;
      v.setAttribute('muted', '');
      v.setAttribute('playsinline', '');
      v.preload = 'auto';
      var hecho = false;
      v.addEventListener('loadedmetadata', function () {
        if (hecho) return;
        hecho = true;
        listo(v, v.videoWidth || 1920, v.videoHeight || 1080);
      });
      v.addEventListener('error', function () {
        if (hecho) return;
        hecho = true;
        soltar(v);
        listo(null);
      });
      v.src = p.uri;
      return;
    }
    var img = new Image();
    img.onload = function () { listo(img, img.naturalWidth, img.naturalHeight); };
    img.onerror = function () { listo(null); };
    img.src = p.uri;
  }

  // ---------- Dónde caben los cuadros ----------
  // Zonas rectangulares libres alrededor del reloj (o la pantalla completa si aún no se midió).
  function zonasLibres() {
    // La pantalla menos la barra o columna del clima (si hay).
    var rz = (window.App && window.App.reservaClima && window.App.reservaClima()) || { arriba: 0, abajo: 0, izq: 0, der: 0 };
    var x0 = BORDE + rz.izq, y0 = BORDE + rz.arriba, x1 = 1920 - BORDE - rz.der, y1 = 1080 - BORDE - rz.abajo;
    var pantalla = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    var c = window.App && window.App.cajaReloj();
    if (!c) return quitarEquipos([pantalla]);
    var der = c.x + c.w + AIRE, abajo = c.y + c.h + AIRE;
    var zonas = [
      { x: der, y: y0, w: x1 - der, h: pantalla.h },                       // a la derecha del reloj
      { x: x0, y: y0, w: c.x - AIRE - x0, h: pantalla.h },                 // a la izquierda
      { x: x0, y: y0, w: pantalla.w, h: c.y - AIRE - y0 },                 // arriba
      { x: x0, y: abajo, w: pantalla.w, h: y1 - abajo }                    // abajo
    ].filter(function (z) { return z.w >= 320 && z.h >= 260; });
    return quitarEquipos(zonas.length ? zonas : [pantalla]);
  }

  // La tarjeta de Mis equipos (js/equipos.js) y el título de la obra (crédito) también ocupan sitio: a cada zona se le
  // recorta ese rectángulo, quedándose con el trozo mayor (solo a las zonas que lo tocan).
  function quitarEquipos(zonas) {
    var E = window.Equipos;
    zonas = quitarRect(zonas, E && E.caja && E.caja(), 30);
    return quitarRect(zonas, E && E.zonaCredito && E.zonaCredito(), 16);
  }
  function quitarRect(zonas, q, m) {
    if (!q) return zonas;
    var r = zonas.map(function (z) {
      if (z.x >= q.x + q.w + m || z.x + z.w <= q.x - m || z.y >= q.y + q.h + m || z.y + z.h <= q.y - m) return z;
      var partes = [
        { x: z.x, y: z.y, w: q.x - m - z.x, h: z.h },
        { x: q.x + q.w + m, y: z.y, w: z.x + z.w - (q.x + q.w + m), h: z.h },
        { x: z.x, y: z.y, w: z.w, h: q.y - m - z.y },
        { x: z.x, y: q.y + q.h + m, w: z.w, h: z.y + z.h - (q.y + q.h + m) }
      ].filter(function (p) { return p.w >= 320 && p.h >= 260; });
      partes.sort(function (p1, p2) { return p2.w * p2.h - p1.w * p1.h; });
      return partes[0] || null;
    }).filter(Boolean);
    return r.length ? r : zonas;   // no queda sitio: más vale una obra que roza la tarjeta que ninguna
  }

  // Tamaño y posición de un cuadro (obra + paspartú + moldura) centrado en una caja.
  function encajar(w, h, caja) {
    var k = escalaMat;
    var mat = Math.round(Math.max(22 * k, Math.min(90 * k, Math.min(caja.w, caja.h) * 0.075 * k)));
    var borde = mat + moldura;
    var k = Math.min((caja.w * 0.94 - 2 * borde) / w, (caja.h * 0.94 - 2 * borde) / h, 3);
    var pw = Math.max(16, Math.round(w * k)), ph = Math.max(16, Math.round(h * k));
    var fw = pw + 2 * borde, fh = ph + 2 * borde;
    return {
      pw: pw, ph: ph, mat: mat, area: pw * ph,
      x: Math.round(caja.x + (caja.w - fw) / 2),
      y: Math.round(caja.y + (caja.h - fh) / 2)
    };
  }

  // Modo cuadro sin pared: la obra entera (sin recorte), centrada, lo más grande que deja el margen. No depende
  // de los widgets, del menú ni del panel.
  function encajarSola(w, h) {
    var m = MARGEN_SOLA[grosor] || 100, asp = w / h;
    var ancho = Math.min(1920 - 2 * m, (1080 - 2 * m) * asp);
    var pw = Math.round(ancho), ph = Math.round(ancho / asp);
    return { sola: true, pw: pw, ph: ph, x: Math.round((1920 - pw) / 2), y: Math.round((1080 - ph) / 2) };
  }

  // Modo cuadro con pared: el cuadro entero (moldura incluida) es el mayor que cabe en la caja fija.
  function encajarEnPared(w, h) {
    var mat = Math.round(Math.max(22 * escalaMat, Math.min(90 * escalaMat, CAJA_PARED.h * 0.075 * escalaMat)));
    var borde = mat + moldura;
    var k = Math.min((CAJA_PARED.w - 2 * borde) / w, (CAJA_PARED.h - 2 * borde) / h);
    var pw = Math.round(w * k), ph = Math.round(h * k);
    return { pw: pw, ph: ph, mat: mat, x: Math.round(960 - (pw + 2 * borde) / 2), y: Math.round(540 - (ph + 2 * borde) / 2) };
  }

  // El mismo bisel a 45° (9 px hacia afuera) en la obra y en el paspartú de detrás de la banda.
  function mezclar(hex, hacia, k) {
    var n = parseInt(hex.slice(1), 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255];
    return 'rgb(' + c.map(function (v) { return Math.round(v * (1 - k) + hacia * k); }).join(',') + ')';
  }
  function biselar(el, paspartu) {
    var base = PASPARTU[paspartu] || PASPARTU.blanco, osc = paspartu === 'negro' || paspartu === 'azul';
    var claro = mezclar(base, 255, osc ? 0.22 : 0.6), oscuro = mezclar(base, 0, osc ? 0.55 : 0.16);
    el.style.borderColor = claro + ' ' + oscuro + ' ' + oscuro + ' ' + claro;
    el.style.boxShadow = '0 0 0 1px ' + (osc ? 'rgba(255,255,255,.14)' : 'rgba(0,0,0,.28)');
  }

  // Modo galería: huecos iguales en fila (o en columna si la zona es alta) dentro de la zona mayor.
  function calcularCajas(n) {
    var zona = null;
    zonasLibres().forEach(function (z) { if (!zona || z.w * z.h > zona.w * zona.h) zona = z; });
    var fila = zona.w >= zona.h;
    var largo = fila ? zona.w : zona.h;
    while (n > 1 && (largo - SEPARACION * (n - 1)) / n < 300) n--; // que no queden diminutos
    var tam = (largo - SEPARACION * (n - 1)) / n;
    var res = [];
    for (var i = 0; i < n; i++) {
      res.push(fila ?
        { x: zona.x + i * (tam + SEPARACION), y: zona.y + zona.h * 0.04, w: tam, h: zona.h * 0.92 } :
        { x: zona.x, y: zona.y + i * (tam + SEPARACION), w: zona.w, h: tam });
    }
    return res;
  }

  function ubicar(nodo, medio, e) {
    medio.style.width = e.pw + 'px';
    medio.style.height = e.ph + 'px';
    nodo.classList.toggle('sola', !!e.sola);
    nodo.style.padding = e.sola ? '0' : e.mat + 'px';
    nodo.style.borderWidth = e.sola ? '0' : moldura + 'px';
    nodo.style.left = e.x + 'px';
    nodo.style.top = e.y + 'px';
    if (e.sola) biselar(nodo.querySelector('.bisel'), escena.paspartu || 'blanco');
  }

  function encajeDe(i, w, h) {
    if (escena.modo === 'galeria') return encajar(w, h, cajas[i]);
    return pared === 'ninguna' ? encajarSola(w, h) : encajarEnPared(w, h);
  }

  // En modo cuadro la capa de widgets sigue a la obra (js/capa.js).
  function avisarCapa(e, p, relevo) {
    if (escena.modo === 'cuadro' && window.Capa) window.Capa.obra({ x: e.x, y: e.y, w: e.pw, h: e.ph }, p, relevo);
  }

  // Pone una obra en un hueco con fundido; la anterior se desvanece y se libera.
  function poner(i, medio, w, h, p) {
    var nodo = document.createElement('div');
    nodo.className = 'cuadro';
    var obra = document.createElement('div');
    obra.className = 'obra';
    medio.className = 'pieza';
    obra.appendChild(medio);
    nodo.appendChild(obra);
    var bisel = document.createElement('div');
    bisel.className = 'bisel';
    nodo.appendChild(bisel);
    var encaje = encajeDe(i, w, h);
    ubicar(nodo, medio, encaje);
    cont.appendChild(nodo);
    void nodo.offsetWidth;

    var viejo = slots[i];
    // En modo cuadro la obra nueva puede quedar en otro lugar (según su forma): primero se va la
    // anterior y luego aparece la nueva, para no superponer dos marcos. En la galería cada hueco
    // está fijo y se funden en el mismo sitio.
    var esperar = escena.modo === 'cuadro' && viejo && viejo.nodo;
    if (esperar) {
      var g = gen;
      setTimeout(function () { if (g === gen) nodo.classList.add('visible'); }, 1300);
    } else {
      nodo.classList.add('visible');
    }
    if (viejo && viejo.nodo) {
      var vn = viejo.nodo, vm = viejo.medio;
      if (esperar) vn.style.transition = 'opacity 1.2s ease';
      vn.classList.remove('visible');
      setTimeout(function () { soltar(vm); if (vn.parentNode) vn.parentNode.removeChild(vn); }, 2600);
    }
    slots[i] = { nodo: nodo, medio: medio, w: w, h: h, pieza: p, pendiente: null, carga: slots[i] ? slots[i].carga : 0 };
    avisarCapa(encaje, p, !!esperar);
  }

  // ---------- Elección de la próxima obra ----------
  function hayOtroVideo(i) {
    for (var j = 0; j < slots.length; j++) {
      if (j === i || !slots[j]) continue;
      var s = slots[j];
      if ((s.medio && s.medio.tagName === 'VIDEO') || (s.pendiente && s.pendiente.tipo === 'video')) return true;
    }
    return false;
  }

  // ¿Está esa obra a la vista (o cargándose) en otro hueco de la galería?
  function enOtroHueco(i, p) {
    for (var j = 0; j < slots.length; j++) {
      var s = slots[j];
      if (j !== i && s && (s.pieza === p || s.pendiente === p)) return true;
    }
    return false;
  }

  function elegir(i) {
    for (var n = 0; n < piezas.length; n++) {
      idx = (idx + 1) % piezas.length;
      // Orden aleatorio: se baraja al empezar y cada vez que se completa una vuelta.
      if (idx === 0 && escena.aleatorio && piezas.length > 1) piezas = window.App.barajar(piezas, ultima);
      var p = piezas[idx];
      if (p.tipo === 'video' && escena.modo === 'galeria' && hayOtroVideo(i)) continue;
      // Tras barajar, una obra del final de la vuelta anterior puede seguir en otro hueco: se salta.
      if (escena.modo === 'galeria' && piezas.length > cajas.length && enOtroHueco(i, p)) continue;
      ultima = p;
      return p;
    }
    return null; // solo quedan videos y ya hay uno a la vista: se mantiene lo que hay
  }

  // Carga la próxima obra en el hueco i. En modo cuadro, un video se ve entero y después sigue.
  function llenar(i) {
    var g = gen;
    if (!slots[i]) slots[i] = { nodo: null, medio: null, w: 0, h: 0, pendiente: null, carga: 0 };
    var p = elegir(i);
    if (!p) return;
    var n = ++slots[i].carga;
    slots[i].pendiente = p;
    cargar(p, function (m, w, h) {
      if (g !== gen || !slots[i] || n !== slots[i].carga) { soltar(m); return; }
      slots[i].pendiente = null;
      if (!m) {
        window.App.obraFallida(p.uri, p.dl);
        // Obra ilegible (formato no soportado o USB retirado): prueba con la siguiente.
        if (++fallos < piezas.length) llenar(i);
        else if (escena.alFallar) escena.alFallar(); // ninguna obra se pudo abrir (p. ej. el USB no está puesto)
        return;
      }
      fallos = 0;
      poner(i, m, w, h, p);
      if (escena.alMostrar && escena.modo === 'cuadro') escena.alMostrar(p); // crédito de la obra (galerías enmarcadas)
      if (m.tagName !== 'VIDEO') return;
      var unico = piezas.length === 1;
      m.loop = escena.modo === 'galeria' || unico;
      if (escena.modo === 'cuadro' && !unico) {
        // El video marca el ritmo: al terminar, la próxima obra (como mucho 10 minutos).
        clearTimeout(temporizador);
        temporizador = setTimeout(siguienteCuadro, 600000);
        m.addEventListener('ended', function () { if (g === gen && slots[0] && slots[0].medio === m) siguienteCuadro(); });
      }
      m.addEventListener('error', function () { if (g === gen && slots[i] && slots[i].medio === m) { window.App.obraFallida(p.uri, p.dl); llenar(i); } });
      reproducir(m);
    });
  }

  function siguienteCuadro() {
    clearTimeout(temporizador);
    temporizador = setTimeout(siguienteCuadro, seg * 1000);
    llenar(0);
  }

  function rotarGaleria() {
    clearTimeout(temporizador);
    temporizador = setTimeout(rotarGaleria, seg * 1000);
    llenar(proximo);
    proximo = (proximo + 1) % cajas.length;
  }

  // ---------- API ----------
  function limpiar() {
    gen++;
    clearTimeout(temporizador);
    slots.forEach(function (s) { if (s) soltar(s.medio); });
    slots = [];
    cajas = [];
    cont.innerHTML = '';
    escena = null;
  }

  function detener() {
    limpiar();
    if (window.Capa) window.Capa.quitar();
  }

  // Color del paspartú, grosor, marco y pared (clases del contenedor + medidas).
  function aplicarEstilo(e) {
    var galeria = e.modo === 'galeria';
    pared = e.pared || 'ninguna';
    if (galeria && pared === 'ninguna') pared = 'oscura';   // la galería siempre tiene pared
    grosor = e.grosor || 'medio';
    cont.className = 'paspartu-' + (e.paspartu || 'blanco') + ' marco-' + (e.marco || 'negro') +
      (pared === 'ninguna' ? ' sin-pared' : ' p-' + pared);
    moldura = MOLDURAS[e.marco] !== undefined ? MOLDURAS[e.marco] : 12;
    escalaMat = ESCALA_MAT[grosor] || 1;
    var clara = galeria && pared !== 'oscura', antes = document.body.classList.contains('con-fondo');
    if (clara !== antes) {
      document.body.classList.toggle('con-fondo', clara);
      if (window.App.encuadrar) window.App.encuadrar('ya'); // el fondo cambia el tamaño del bloque del reloj
    }
    if (!window.Capa) return;
    if (galeria) window.Capa.quitar();
    else window.Capa.escena({ paspartu: e.paspartu || 'blanco', pared: pared });
  }

  // Cambia el estilo de lo que ya se ve, sin recargar las obras (vista previa al recorrer el panel).
  function estilo(e) {
    if (!escena) return;
    aplicarEstilo(e);
    reubicar();
  }

  function iniciar(e, segundos) {
    detener(); // la capa empieza de cero: ni el crédito ni el bisel de la obra anterior (la nueva puede tardar o no llegar)
    escena = e;
    piezas = (e.piezas || []).slice();
    seg = segundos || 60;
    idx = -1;
    ultima = null;
    fallos = 0;
    proximo = 0;
    aplicarEstilo(e);
    if (!piezas.length) return;
    if (e.desde) {
      // Se empieza por esa obra (en orden aleatorio va segunda: al llegar a la primera se volvería a barajar)
      var pos = piezas.map(function (p) { return p.uri; }).indexOf(e.desde);
      if (pos >= 0 && e.aleatorio && piezas.length > 1) {
        piezas.splice(1, 0, piezas.splice(pos, 1)[0]);
        idx = 0;
      } else if (pos >= 0) idx = pos - 1;
      delete e.desde;
    }
    if (e.modo === 'galeria') {
      cajas = calcularCajas(Math.min(MAX_GALERIA, piezas.length));
      var g = gen;
      // Los cuadros aparecen uno tras otro.
      cajas.forEach(function (c, i) { setTimeout(function () { if (g === gen) llenar(i); }, i * 700); });
      // Si hay más obras que huecos, cada cierto tiempo cambia una (de a una, por turnos).
      if (piezas.length > cajas.length) temporizador = setTimeout(rotarGaleria, seg * 1000);
    } else {
      siguienteCuadro();
      if (piezas.length === 1) clearTimeout(temporizador); // una sola obra: queda fija
    }
  }

  // La lista de obras cambió (se editó el álbum): se sigue sin reiniciar. Lo que se ve se queda donde está, lo
  // quitado se reemplaza y lo nuevo entra al final. false si no se puede (hay que iniciar de nuevo).
  function cambiar(nuevas) {
    if (!escena || !nuevas.length || !piezas.length) return false;
    var porUri = {}, viejas = {}, antes = piezas.length, k;
    nuevas.forEach(function (p) { porUri[p.uri] = p; });
    piezas.forEach(function (p) { viejas[p.uri] = true; });
    var l = escena.aleatorio ?
      piezas.filter(function (p) { return porUri[p.uri]; }).map(function (p) { return porUri[p.uri]; })
        .concat(nuevas.filter(function (p) { return !viejas[p.uri]; })) :
      nuevas.slice();
    var lugar = function (uri) { for (var j = 0; j < l.length; j++) if (l[j].uri === uri) return j; return -1; };
    if (ultima && porUri[ultima.uri]) {
      idx = lugar(ultima.uri);
      ultima = porUri[ultima.uri];
    } else {
      // La que tocaba seguir: la primera posterior que sigue en la lista
      var sig = -1;
      for (k = 1; k <= antes && sig < 0; k++) sig = lugar(piezas[(idx + k + antes) % antes].uri);
      idx = sig - 1;
      ultima = null;
    }
    piezas = l;
    escena.piezas = nuevas.slice();
    if (escena.modo === 'galeria') {
      if (Math.min(MAX_GALERIA, l.length) !== Math.min(MAX_GALERIA, antes)) { iniciar(escena, seg); return true; }
      slots.forEach(function (s, i) {
        if (!s) return;
        var p = s.pendiente || s.pieza;
        if (!p) return;
        if (!porUri[p.uri]) { llenar(i); return; }
        if (s.pieza && porUri[s.pieza.uri]) s.pieza = porUri[s.pieza.uri];
      });
      if (l.length <= cajas.length) clearTimeout(temporizador);
      else if (antes <= cajas.length) { clearTimeout(temporizador); temporizador = setTimeout(rotarGaleria, seg * 1000); }
      return true;
    }
    var s = slots[0], p = s && (s.pendiente || s.pieza);
    var seVa = !p || !porUri[p.uri];
    // Con un video, pasar de una a varias obras (o al revés) cambia el bucle: se vuelve a poner
    var esVideo = !seVa && p.tipo === 'video' && (antes === 1) !== (l.length === 1);
    if (seVa || esVideo) {
      if (esVideo) idx--;
      siguienteCuadro();
      if (l.length === 1) clearTimeout(temporizador);
      return true;
    }
    if (s.pieza && porUri[s.pieza.uri]) s.pieza = porUri[s.pieza.uri];
    if (l.length === 1) clearTimeout(temporizador);
    else if (antes === 1) { clearTimeout(temporizador); temporizador = setTimeout(siguienteCuadro, seg * 1000); }
    return true;
  }

  // El reloj cambió de lugar o tamaño: se reacomodan los cuadros visibles sin recargarlos.
  function reubicar() {
    if (!escena) return;
    if (escena.modo === 'galeria') {
      var nuevas = calcularCajas(Math.min(MAX_GALERIA, piezas.length));
      if (nuevas.length !== cajas.length) { iniciar(escena, seg); return; }
      cajas = nuevas;
    }
    slots.forEach(function (s, i) {
      if (!s || !s.nodo) return;
      var encaje = encajeDe(i, s.w, s.h);
      ubicar(s.nodo, s.medio, encaje);
      avisarCapa(encaje, s.pieza, false);
    });
  }

  window.Cuadros = {
    iniciar: iniciar, detener: detener, cambiar: cambiar, reubicar: reubicar, estilo: estilo, biselar: biselar, PASPARTU: PASPARTU,
    // La obra del primer hueco (la única en modo cuadro).
    actual: function () { return slots[0] && slots[0].pieza ? slots[0].pieza : null; },
    // Todas las obras que se ven ahora (la galería muestra hasta tres)
    visibles: function () { return slots.filter(function (s) { return s && s.pieza; }).map(function (s) { return s.pieza; }); }
  };
})();
