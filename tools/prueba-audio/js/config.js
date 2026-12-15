// Ajustes de la prueba (ES5). Cambia logUrl a la IP de la PC que corre: PORT=5183 node tools/log-server.js
var S = {
  logUrl: '',
  duracion: 300,           // segundos por escena (criterio: sin cortes en 5 min)
  ventana: 10,             // segundos por ventana de medicion
  auto: false,             // true: al terminar cada escena pasa a la siguiente (tecla 3 lo alterna)
  clip: 'assets/clip-pixabay.mp4',   // recorte REAL del video 'navidad' del catalogo (H.264 High 1080p60), ffmpeg -c copy
  // --- Web Audio en streaming ---
  trozoSeg: 1.5,           // duracion aproximada de cada trozo que se decodifica (en limites de trama)
  colchonSeg: 2.5,         // audio ya decodificado antes de empezar a sonar
  maxAdelanteSeg: 12,      // si ya hay tanto audio por delante no se lee mas de la red (contrapresion)
  solape: { mp3: 3, aac: 3 },   // tramas del trozo anterior que se repiten al inicio del siguiente (deposito de bits / ventana MDCT)
  // --- criterios del spike ---
  fpsOk: 55,               // el video de fondo debe mantenerse en esta tasa (o mas)
  arranqueOkMs: 3000,      // del pedido al primer sonido
  // MP3 largo: Grieg, "Air" (Suite Holberg), 6:40, CC0 en archive.org
  largo: {
    url: 'https://archive.org/download/EdvardGriegOp40/EdvardGriegOp40N4Air.mp3',
    nombre: 'largo.mp3', bytesMin: 6000000, formato: 'mp3'
  },
  emisoras: [
    { id: 'soma',     nombre: 'SomaFM Groove Salad',   formato: 'mp3', url: 'https://ice2.somafm.com/groovesalad-128-mp3' },
    { id: 'paradise', nombre: 'Radio Paradise',        formato: 'mp3', url: 'https://stream.radioparadise.com/mp3-128' },
    { id: 'swiss',    nombre: 'Radio Swiss Jazz',      formato: 'mp3', url: 'https://stream.srg-ssr.ch/m/rsj/mp3_128' },
    { id: 'paradise-aac', nombre: 'Radio Paradise AAC', formato: 'aac', url: 'https://stream.radioparadise.com/aac-128' },
    { id: 'swiss-aacp',   nombre: 'Radio Swiss Jazz AAC+', formato: 'aac', url: 'https://stream.srg-ssr.ch/m/rsj/aacp_96' },
    { id: 'soma-aac', nombre: 'SomaFM Groove Salad AAC', formato: 'aac', url: 'https://ice2.somafm.com/groovesalad-64-aac' }
  ]
};
