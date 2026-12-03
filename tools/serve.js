// Servidor estático mínimo para previsualizar la app en el navegador de la PC.
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', 'ambiente');
const port = Number(process.env.PORT) || 5180;
const types = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg'
};
const binario = /^(image|font|video|audio)\//;

http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  rel = rel.replace(/^\/+/, '') || 'index.html';
  const file = path.join(root, rel);
  if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('no encontrado'); }
    const ext = path.extname(file).toLowerCase();
    const type = types[ext] || 'application/octet-stream';
    const ctype = binario.test(type) || type === 'application/octet-stream' ? type : type + '; charset=utf-8';
    const enviar = (opciones) => {
      const s = fs.createReadStream(file, opciones);
      s.on('error', () => res.destroy());
      s.pipe(res);
    };
    const range = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (range && (range[1] || range[2])) {
      // Rangos de bytes: el navegador los necesita para repetir videos en bucle.
      let start, end;
      if (!range[1]) { start = Math.max(0, st.size - Number(range[2])); end = st.size - 1; } // "bytes=-500": los últimos 500
      else { start = Number(range[1]); end = range[2] ? Math.min(Number(range[2]), st.size - 1) : st.size - 1; }
      if (start >= st.size || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${st.size}` });
        return res.end();
      }
      res.writeHead(206, { 'Content-Type': ctype, 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${start}-${end}/${st.size}`, 'Content-Length': end - start + 1 });
      return enviar({ start, end });
    }
    res.writeHead(200, { 'Content-Type': ctype, 'Accept-Ranges': 'bytes', 'Content-Length': st.size });
    enviar();
  });
}).listen(port, '127.0.0.1', () => console.log(`Vista previa: http://localhost:${port}`));
