// Servidor estático para probar la app en el navegador de la PC (con Range, para el video).
//   node tools/prueba-audio/serve.js          (puerto 5192, o PORT=...)
// Abre: http://127.0.0.1:5192/?log=http://127.0.0.1:5183&dur=20&ventana=5&escena=1
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = __dirname, puerto = Number(process.env.PORT) || 5192;
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png',
  '.mp3': 'audio/mpeg', '.mp4': 'video/mp4', '.webm': 'video/webm', '.json': 'application/json' };
http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  rel = rel.replace(/^\/+/, '') || 'index.html';
  const archivo = path.join(raiz, rel);
  if (!archivo.startsWith(raiz + path.sep) || /(^|[\/])(build|serve\.js|empaquetar\.ps1|README\.md|generar-assets\.py|probar-es5\.js)([\/]|$)/.test(rel)) { res.writeHead(404); return res.end(); }
  fs.stat(archivo, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('no encontrado'); }
    const cab = { 'Content-Type': tipos[path.extname(archivo)] || 'application/octet-stream', 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes' };
    const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
    if (m && (m[1] || m[2])) {
      const ini = m[1] ? Number(m[1]) : st.size - Number(m[2]), fin = m[1] && m[2] ? Math.min(Number(m[2]), st.size - 1) : st.size - 1;
      if (ini > fin || ini >= st.size) { res.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); return res.end(); }
      res.writeHead(206, Object.assign(cab, { 'Content-Range': 'bytes ' + ini + '-' + fin + '/' + st.size, 'Content-Length': fin - ini + 1 }));
      return fs.createReadStream(archivo, { start: ini, end: fin }).pipe(res);
    }
    res.writeHead(200, Object.assign(cab, { 'Content-Length': st.size }));
    fs.createReadStream(archivo).pipe(res);
  });
}).listen(puerto, '127.0.0.1', () => console.log('Prueba audio en http://127.0.0.1:' + puerto));
