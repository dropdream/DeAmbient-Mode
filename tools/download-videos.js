// Downloads the background loops from Pixabay into ambiente/videos/ (only needed on the PC: for the
// browser preview and the screenshots; the TV downloads them by itself).
// Descarga los videos de fondo desde Pixabay a ambiente/videos/ (solo hace falta en la PC: vista
// previa en el navegador y capturas; la TV los descarga sola).
//
//   node tools/download-videos.js
//
// The videos are not stored in the repository: the Pixabay Content License does not allow
// redistributing them as standalone files. If ffmpeg is on the PATH, the audio track is removed,
// anything larger than 1080p is scaled down and heavy files are re-encoded at ~1.3 Mbps: older TVs
// (The Frame 2020, Tizen 5.5) refuse packages much larger than ~60 MB, and on a slow background the
// difference is not visible.
// Los videos no están en el repositorio: la licencia de Pixabay no permite redistribuirlos como
// archivos sueltos. Si ffmpeg está en el PATH, se quita el audio, se baja a 1080p lo que sea mayor y
// se recomprimen los pesados a ~1,3 Mbps: las TV antiguas (The Frame 2020, Tizen 5.5) rechazan
// paquetes de mucho más de ~60 MB, y en un fondo lento la diferencia no se nota.
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

// The list comes from the app's catalog / la lista sale del catálogo de la app (ambiente/data/catalogo.js)
const catalogText = fs.readFileSync(path.join(__dirname, '..', 'ambiente', 'data', 'catalogo.js'), 'utf8');
const VIDEOS = JSON.parse(catalogText.slice(catalogText.indexOf('{'), catalogText.lastIndexOf('}') + 1)).videos
  .map((v) => ({ file: v.id + '.mp4', author: v.autor, page: v.pagina, url: v.url }));

const dir = process.env.VIDEOS_DIR || path.join(__dirname, '..', 'ambiente', 'videos');
const force = process.argv.includes('--force');

function hasFfmpeg() {
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return true; } catch (e) { return false; }
}

// { height, bitrate (bits/s) } of the video stream / alto y tasa de bits del video
function probe(file) {
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=height,bit_rate',
      '-of', 'csv=p=0', file]).toString().trim().split(',');
    return { height: parseInt(out[0], 10) || 0, bitrate: parseInt(out[1], 10) || 0 };
  } catch (e) { return { height: 0, bitrate: 0 }; }
}
const MAX_BITRATE = 1600000;

async function main() {
  fs.mkdirSync(dir, { recursive: true });
  const ffmpeg = hasFfmpeg();
  if (!ffmpeg) console.log('ffmpeg not found: videos are saved as downloaded / ffmpeg no encontrado: se guardan tal cual');

  for (const v of VIDEOS) {
    const dest = path.join(dir, v.file);
    if (fs.existsSync(dest) && !force) { console.log(`✓ ${v.file} (already there / ya existe)`); continue; }

    process.stdout.write(`↓ ${v.file} … `);
    const res = await fetch(v.url, { headers: { 'User-Agent': 'Mozilla/5.0 DeAmbientMode' } });
    if (!res.ok) { console.log(`HTTP ${res.status} — download it by hand from / descárgalo a mano desde ${v.page}`); continue; }
    const raw = dest + '.download';
    fs.writeFileSync(raw, Buffer.from(await res.arrayBuffer()));

    if (ffmpeg) {
      const info = probe(raw);
      const big = info.height > 1080;
      const heavy = big || info.bitrate > MAX_BITRATE;
      // Writes to a temporary file first: an interrupted encode must not look finished on the next run.
      // Primero a un archivo temporal: una conversión interrumpida no debe parecer terminada.
      const tmp = dest + '.tmp.mp4';
      const args = ['-v', 'error', '-y', '-i', raw, '-map', '0:v:0', '-an'];
      if (big) args.push('-vf', 'scale=-2:1080,fps=30');
      if (heavy) args.push('-c:v', 'libx264', '-crf', '26', '-maxrate', '1300k', '-bufsize', '2600k', '-preset', 'slow', '-pix_fmt', 'yuv420p');
      else args.push('-c:v', 'copy');
      args.push('-movflags', '+faststart', tmp);
      execFileSync('ffmpeg', args, { stdio: 'inherit' });
      fs.renameSync(tmp, dest);
      fs.unlinkSync(raw);
    } else {
      fs.renameSync(raw, dest);
    }
    console.log(`${(fs.statSync(dest).size / 1048576).toFixed(1)} MB`);
  }
  console.log('Done / Listo. Videos: Pixabay Content License — https://pixabay.com/service/license-summary/');
  for (const v of VIDEOS) console.log(`  ${v.file}: ${v.author} — ${v.page}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
