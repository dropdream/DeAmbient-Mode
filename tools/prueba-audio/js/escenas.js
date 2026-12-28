// Escenas de la prueba (ES5). El video de fondo corre siempre; cada escena añade (o no) audio.
//   iniciar(listo)     arranca; listo(info) cuando ya se puede medir (info.omitir = true si no se puede)
//   parar()            libera todo
//   tipo               'ninguno' | 'wa' (Web Audio) | 'tag' (<audio> de control): decide el HUD, las teclas y el veredicto
//   alSegundo(t, tot)  opcional: se llama cada segundo medido (escena de controles automaticos)
//   duracion           opcional: segundos propios de la escena (por defecto S.duracion)
var Escenas = [];

(function () {
  function emisora(id) {
    var i;
    for (i = 0; i < S.emisoras.length; i++) if (S.emisoras[i].id === id) return S.emisoras[i];
    return S.emisoras[0];
  }
  // Descriptor para el reproductor: la fuente se crea de nuevo en cada inicio (y en cada cambio de emisora).
  function descRed(e) {
    return { id: e.id, nombre: e.nombre, formato: e.formato, url: e.url, fuente: function () { return Fuentes.red(e.url); } };
  }
  function indiceEmisora(id) {
    var i;
    for (i = 0; i < S.emisoras.length; i++) if (S.emisoras[i].id === id) return i;
    return 0;
  }

  Escenas.push({
    id: '0-control-video', nombre: '0 Control: solo el video de fondo', nota: 'sin audio: el techo de fps del video en esta TV', tipo: 'ninguno',
    iniciar: function (listo) { listo({}); }, parar: function () { }
  });

  function webaudio(id, nombre, nota, idEmisora, extra) {
    var e = emisora(idEmisora), esc = {
      id: id, nombre: nombre, nota: nota, tipo: 'wa', emisoraId: idEmisora,
      iniciar: function (listo) {
        Reproductor.iniciar(descRed(e));
        listo({ emisora: e.id, formato: e.formato, url: e.url });
      },
      parar: function () { Reproductor.parar(true); }
    };
    var k;
    if (extra) for (k in extra) esc[k] = extra[k];
    return esc;
  }

  Escenas.push(webaudio('1-wa-soma-mp3', '1 Web Audio: SomaFM Groove Salad (MP3 128)', 'fetch + trozos MP3 + decodeAudioData, con video de fondo', 'soma'));
  Escenas.push(webaudio('2-wa-paradise-mp3', '2 Web Audio: Radio Paradise (MP3 128)', 'misma tecnica, otra emisora (otro servidor/CORS)', 'paradise'));
  Escenas.push(webaudio('3-wa-swiss-mp3', '3 Web Audio: Radio Swiss Jazz (MP3 128)', 'redirige 2 veces (http); otra emisora', 'swiss'));
  Escenas.push(webaudio('4-wa-aac', '4 Web Audio: Radio Paradise (AAC-LC 128, ADTS)', 'AAC: ¿decodeAudioData acepta trozos ADTS?', 'paradise-aac'));
  Escenas.push(webaudio('5-wa-aacp', '5 Web Audio: Radio Swiss Jazz (AAC+ 96)', 'HE-AAC (SBR implicito): mira desvio_ms y rate', 'swiss-aacp'));

  // MP3 largo: se descarga con tizen.download a wgt-private y se lee por trozos (no se carga entero en memoria).
  Escenas.push({
    id: '6-wa-mp3-largo', nombre: '6 Web Audio: MP3 largo (Grieg, 6:40) desde wgt-private', nota: 'tizen.download + lectura por trozos + decodificacion por partes',
    tipo: 'wa', emisoraId: null, duracion: 410,
    iniciar: function (listo) {
      Fuentes.preparar(function (err, desc, inf) {
        if (err) { listo({ omitir: true, error: err }); return; }
        var info = { descarga: inf };
        Informe.enviar({ ev: 'largo_listo', info: inf });
        Reproductor.iniciar({
          id: 'largo', nombre: 'Grieg Air (archivo)', formato: S.largo.formato, url: desc.ruta || desc.url, motivo: 'escena',
          fuente: function () { return Fuentes.archivo(desc); }
        });
        listo(info);
      });
    },
    parar: function () { Reproductor.parar(true); }
  });

  // Control: lo mismo por <audio> (esperado: el conflicto con el <video>).
  Escenas.push({
    id: '7-control-audio-tag', nombre: '7 Control: la radio por <audio> (como DeAmbient hoy)', nota: 'se espera ver pausas/waiting del video o de la radio',
    tipo: 'tag', emisoraId: 'paradise',
    iniciar: function (listo) { ControlAudio.iniciar('7-control-audio-tag', emisora('paradise').url); listo({ emisora: 'paradise' }); },
    parar: function () { ControlAudio.parar(); }
  });

  // Controles en Web Audio, automaticos: volumen, pausa/reanuda y cambio de emisora. Cada accion informa su latencia.
  var guion = [
    { t: 15, hacer: function () { Reproductor.volumen(0.3); } },
    { t: 25, hacer: function () { Reproductor.volumen(1); } },
    { t: 35, hacer: function () { Reproductor.pausar(); } },
    { t: 45, hacer: function () { Reproductor.reanudar(); } },
    { t: 60, hacer: function () { Reproductor.cambiar(descRed(emisora('paradise'))); } },
    { t: 80, hacer: function () { Reproductor.cambiar(descRed(emisora('swiss'))); } },
    { t: 100, hacer: function () { Reproductor.cambiar(descRed(emisora('soma'))); } }
  ];
  Escenas.push(webaudio('8-wa-controles', '8 Web Audio: volumen, pausa y cambio de emisora (automatico)', 'vol 30% a 15 s, pausa 35-45 s, cambios de emisora a 60/80/100 s', 'soma', {
    duracion: 120,
    alSegundo: function (t) {
      var i;
      for (i = 0; i < guion.length; i++) if (guion[i].t === t) { Informe.enviar({ ev: 'accion', escena: '8-wa-controles', t: t }); guion[i].hacer(); }
    }
  }));

  Escenas.emisora = emisora;
  Escenas.descRed = descRed;
  Escenas.indiceEmisora = indiceEmisora;
})();
