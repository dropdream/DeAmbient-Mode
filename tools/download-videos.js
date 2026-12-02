// Downloads the background loops from Pixabay into ambiente/videos/.
// Descarga los videos de fondo desde Pixabay a ambiente/videos/.
//
//   node tools/download-videos.js
//
// The videos are not stored in the repository: the Pixabay Content License does not allow
// redistributing them as standalone files. If ffmpeg is on the PATH, the audio track is removed
// and anything larger than 1080p is scaled down so the TV plays it smoothly.
// Los videos no están en el repositorio: la licencia de Pixabay no permite redistribuirlos como
// archivos sueltos. Si ffmpeg está en el PATH, se quita el audio y se baja a 1080p lo que sea mayor.
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const VIDEOS = [
  { file: 'cascada.mp4',   page: 'https://pixabay.com/videos/id-127269/', url: 'https://cdn.pixabay.com/video/2022/08/09/127269-738105443_large.mp4' },
  { file: 'atardecer.mp4', page: 'https://pixabay.com/videos/id-139439/', url: 'https://cdn.pixabay.com/video/2022/11/17/139439-772291299_large.mp4' },
  { file: 'navidad.mp4',   page: 'https://pixabay.com/videos/id-141512/', url: 'https://cdn.pixabay.com/video/2022/12/03/141512-777708212_large.mp4' },
  { file: 'bosque.mp4',    page: 'https://pixabay.com/videos/id-147103/', url: 'https://cdn.pixabay.com/video/2023/01/19/147103-790883675_large.mp4' },
  { file: 'niebla.mp4',    page: 'https://pixabay.com/videos/id-150725/', url: 'https://cdn.pixabay.com/video/2023/02/14/150725-798877546_large.mp4' },
  { file: 'arboles.mp4',   page: 'https://pixabay.com/videos/id-155892/', url: 'https://cdn.pixabay.com/video/2023/03/24/155892-811426871_large.mp4' },
  { file: 'islandia.mp4',  page: 'https://pixabay.com/videos/id-165701/', url: 'https://cdn.pixabay.com/video/2023/06/04/165701-833149511_large.mp4' },
  { file: 'galaxia.mp4',   page: 'https://pixabay.com/videos/id-173805/', url: 'https://cdn.pixabay.com/video/2023/07/30/173805-850026202_large.mp4' }
];

const dir = process.env.VIDEOS_DIR || path.join(__dirname, '..', 'ambiente', 'videos');
const force = process.argv.includes('--force');

function hasFfmpeg() {
  try { execFileSync('ffmpeg', ['-version'], { stdio: 'ignore' }); return true; } catch (e) { return false; }
}

function videoHeight(file) {
  try {
    const out = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=height',
      '-of', 'csv=p=0', file]).toString().trim();
    return parseInt(out, 10) || 0;
  } catch (e) { return 0; }
}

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
      const big = videoHeight(raw) > 1080;
      const args = ['-v', 'error', '-y', '-i', raw, '-an'];
      if (big) args.push('-vf', 'scale=-2:1080,fps=30', '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-pix_fmt', 'yuv420p');
      else args.push('-c:v', 'copy');
      args.push('-movflags', '+faststart', dest);
      execFileSync('ffmpeg', args, { stdio: 'inherit' });
      fs.unlinkSync(raw);
    } else {
      fs.renameSync(raw, dest);
    }
    console.log(`${(fs.statSync(dest).size / 1048576).toFixed(1)} MB`);
  }
  console.log('Done / Listo. Videos: Pixabay Content License — https://pixabay.com/service/license-summary/');
}

main().catch((e) => { console.error(e); process.exit(1); });
