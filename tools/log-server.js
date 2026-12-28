// Recibe los informes de diagnóstico que envía la app desde la TV (settings.diagnostico).
// Uso: node tools/log-server.js   (escucha en el puerto 5181 de la red local; otro puerto: PORT=5183 node tools/log-server.js)
const http = require('http');
const puerto = Number(process.env.PORT) || 5181;
http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') { res.setHeader('Access-Control-Allow-Headers', 'Content-Type'); res.end(); return; }
  let body = '';
  req.on('data', c => { body += c; });
  req.on('end', () => {
    console.log(new Date().toLocaleTimeString(), req.socket.remoteAddress, body);
    res.end('ok');
  });
}).listen(puerto, '0.0.0.0', () => console.log('Esperando informes en :' + puerto));
