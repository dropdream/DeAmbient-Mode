// Troceador: parte un flujo MP3 (o AAC con encabezados ADTS) en trozos de ~S.trozoSeg segundos CORTADOS EN LIMITES DE TRAMA, para que
// decodeAudioData pueda decodificar cada trozo por separado. Cada trozo repite al inicio las ultimas K tramas del anterior (solape):
// el depósito de bits del MP3 (y la ventana MDCT del AAC) hace que las primeras tramas de un trozo suelto salgan mal; esas tramas se
// descartan al programar (ver "trim": el reproductor arranca la fuente en ese desplazamiento). ES5.
var Troceador = (function () {
  var BR1 = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
  var BR2 = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
  var SR = { 3: [44100, 48000, 32000], 2: [22050, 24000, 16000], 0: [11025, 12000, 8000] };
  var SRA = [96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000];

  // Encabezado de trama MPEG audio capa III en la posicion i, o null. "clave" identifica el flujo (version + frecuencia), no el bitrate (VBR).
  function mp3(b, i) {
    if (b[i] !== 0xFF || (b[i + 1] & 0xE0) !== 0xE0) return null;
    var ver = (b[i + 1] >> 3) & 3, capa = (b[i + 1] >> 1) & 3, bi = (b[i + 2] >> 4) & 15, si = (b[i + 2] >> 2) & 3, pad = (b[i + 2] >> 1) & 1;
    if (ver === 1 || capa !== 1 || bi === 0 || bi === 15 || si === 3) return null;
    var br = (ver === 3 ? BR1 : BR2)[bi] * 1000, rate = SR[ver][si];
    return {
      len: (ver === 3 ? Math.floor(144 * br / rate) : Math.floor(72 * br / rate)) + pad,
      spf: ver === 3 ? 1152 : 576, rate: rate, clave: ver + '/' + rate
    };
  }

  // Encabezado ADTS (AAC) en la posicion i, o null.
  function adts(b, i) {
    if (b[i] !== 0xFF || (b[i + 1] & 0xF6) !== 0xF0) return null;
    var si = (b[i + 2] >> 2) & 15;
    if (si > 11) return null;
    var len = ((b[i + 3] & 3) << 11) | (b[i + 4] << 3) | (b[i + 5] >> 5);
    if (len < 7) return null;
    return { len: len, spf: 1024, rate: SRA[si], clave: 'aac/' + si };
  }

  function unir(a, b) {
    var r = new Uint8Array(a.length + b.length);
    r.set(a, 0); r.set(b, a.length);
    return r;
  }

  // formato: 'mp3' | 'aac'
  function crear(formato) {
    var cab = formato === 'aac' ? adts : mp3, min = formato === 'aac' ? 7 : 4;
    var K = S.solape && S.solape[formato] !== undefined ? S.solape[formato] : 3;
    var resto = new Uint8Array(0), id3 = formato === 'mp3', tramas = [], solape = [], meta = null, perdidos = 0, segCola = 0, tramasTotal = 0;

    function analizar() {
      var n = resto.length, i = 0;
      if (id3) {
        if (n < 10) return;
        if (resto[0] === 0x49 && resto[1] === 0x44 && resto[2] === 0x33) {       // "ID3": se salta la etiqueta
          var tam = ((resto[6] & 0x7F) << 21) | ((resto[7] & 0x7F) << 14) | ((resto[8] & 0x7F) << 7) | (resto[9] & 0x7F);
          tam += 10 + ((resto[5] & 0x10) ? 10 : 0);
          if (n < tam) return;
          i = tam;
        }
        id3 = false;
      }
      while (i + min <= n) {
        var h = cab(resto, i);
        if (!h) { i++; perdidos++; continue; }
        if (i + h.len + min > n) break;                  // falta el encabezado siguiente para confirmar que es una trama de verdad
        var h2 = cab(resto, i + h.len);
        if (!h2 || h2.clave !== h.clave) { i++; perdidos++; continue; }
        tramas.push(resto.subarray(i, i + h.len));
        tramasTotal++;
        meta = h; segCola += h.spf / h.rate; i += h.len;
      }
      resto = resto.subarray(i);
    }

    return {
      empujar: function (datos) {
        resto = resto.length ? unir(resto, datos) : datos;
        analizar();
      },
      // Devuelve el siguiente trozo (o null si aun no hay minSeg de audio; con vaciar=true entrega lo que haya).
      sacar: function (minSeg, vaciar) {
        if (!tramas.length || (!vaciar && segCola < minSeg)) return null;
        var nuevas = tramas.length, todas = solape.concat(tramas), total = 0, off = 0, j;
        for (j = 0; j < todas.length; j++) total += todas[j].length;
        var bytes = new Uint8Array(total);
        for (j = 0; j < todas.length; j++) { bytes.set(todas[j], off); off += todas[j].length; }
        var r = { bytes: bytes, trim: solape.length * meta.spf / meta.rate, esperado: segCola, nuevas: nuevas, spf: meta.spf, rate: meta.rate };
        solape = tramas.slice(Math.max(0, nuevas - K));
        tramas = []; segCola = 0;
        return r;
      },
      // Fin del flujo: la ultima trama no tiene encabezado siguiente que la confirme; se acepta si cuadra exacta con lo que queda.
      terminar: function () {
        if (resto.length >= min) {
          var h = cab(resto, 0);
          if (h && h.len <= resto.length) { tramas.push(resto.subarray(0, h.len)); meta = h; segCola += h.spf / h.rate; tramasTotal++; }
        }
        resto = new Uint8Array(0);
      },
      perdidos: function () { return perdidos; },
      tramas: function () { return tramasTotal; }
    };
  }

  return { crear: crear, _mp3: mp3, _adts: adts };
})();
