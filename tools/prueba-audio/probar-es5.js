// Comprueba que todo el JS que corre en la TV (Chromium 69) es sintaxis ES5 (acorn, ecmaVersion 5).
//   npm i acorn --prefix <carpeta-temporal>      (una vez)
//   node tools/prueba-audio/probar-es5.js <carpeta-temporal>/node_modules/acorn
const fs = require('fs'), path = require('path');
const acorn = require(process.argv[2] || 'acorn');
const raiz = __dirname;
const archivos = [];
for (const d of ['js']) {
  for (const f of fs.readdirSync(path.join(raiz, d))) if (f.endsWith('.js')) archivos.push(path.join(d, f));
}
let fallos = 0;
for (const f of archivos) {
  try { acorn.parse(fs.readFileSync(path.join(raiz, f), 'utf8'), { ecmaVersion: 5 }); console.log('ES5 OK   ', f); }
  catch (e) { fallos++; console.log('NO ES5   ', f, e.message); }
}
process.exit(fallos ? 1 : 0);
