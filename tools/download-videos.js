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

// author = Pixabay user, credited in the app and in the README / autor = usuario de Pixabay
const VIDEOS = [
  { file: 'cascada.mp4',    author: 'favorisxp',    page: 'https://pixabay.com/videos/cascade-jungle-forest-tropical-127269/',
    url: 'https://cdn.pixabay.com/video/2022/08/09/127269-738105443_large.mp4' },
  { file: 'atardecer.mp4',  author: 'favorisxp',    page: 'https://pixabay.com/videos/zen-wellness-sunset-dusk-139439/',
    url: 'https://cdn.pixabay.com/video/2022/11/17/139439-772291299_large.mp4' },
  { file: 'navidad.mp4',    author: 'favorisxp',    page: 'https://pixabay.com/videos/christmas-snow-lights-garlands-141512/',
    url: 'https://cdn.pixabay.com/video/2022/12/03/141512-777708212_large.mp4' },
  { file: 'bosque.mp4',     author: 'favorisxp',    page: 'https://pixabay.com/videos/trees-forest-cascade-foggy-mist-147103/',
    url: 'https://cdn.pixabay.com/video/2023/01/19/147103-790883675_large.mp4' },
  { file: 'niebla.mp4',     author: 'favorisxp',    page: 'https://pixabay.com/videos/cascade-forest-nature-mist-foggy-150725/',
    url: 'https://cdn.pixabay.com/video/2023/02/14/150725-798877546_large.mp4' },
  { file: 'arboles.mp4',    author: 'favorisxp',    page: 'https://pixabay.com/videos/trees-atmosphere-loop-fog-cascade-155892/',
    url: 'https://cdn.pixabay.com/video/2023/03/24/155892-811426871_large.mp4' },
  { file: 'islandia.mp4',   author: 'favorisxp',    page: 'https://pixabay.com/videos/cascade-iceland-nature-landscape-165701/',
    url: 'https://cdn.pixabay.com/video/2023/06/04/165701-833149511_large.mp4' },
  { file: 'galaxia.mp4',    author: 'favorisxp',    page: 'https://pixabay.com/videos/galaxy-milky-way-space-universe-173805/',
    url: 'https://cdn.pixabay.com/video/2023/07/30/173805-850026202_large.mp4' },
  { file: 'hexagonos.mp4',  author: 'tommyvideo',   page: 'https://pixabay.com/videos/octagon-abstract-lights-particle-5192/',
    url: 'https://cdn.pixabay.com/video/2016/09/13/5192-183786490_large.mp4' },
  { file: 'mar.mp4',        author: 'mario_krimer', page: 'https://pixabay.com/videos/water-dark-background-sea-deep-304019/',
    url: 'https://cdn.pixabay.com/video/2025/09/14/304019_large.mp4' },
  { file: 'fluido.mp4',     author: 'amit_artios',  page: 'https://pixabay.com/videos/fluid-gradient-shape-energy-153957/',
    url: 'https://cdn.pixabay.com/video/2023/03/09/153957-806571952_large.mp4' },
  { file: 'bokeh.mp4',      author: 'tommyvideo',   page: 'https://pixabay.com/videos/bokeh-lights-particles-background-55859/',
    url: 'https://cdn.pixabay.com/video/2020/11/07/55859-504238916_large.mp4' },
  { file: 'polvo.mp4',      author: 'tommyvideo',   page: 'https://pixabay.com/videos/space-galaxy-abstract-lights-5200/',
    url: 'https://cdn.pixabay.com/video/2016/09/13/5200-183786525_large.mp4' },
  { file: 'particulas.mp4', author: 'olenchic',     page: 'https://pixabay.com/videos/particles-light-green-wallpaper-202587/',
    url: 'https://cdn.pixabay.com/video/2024/03/01/202587-918431513_large.mp4' },
  { file: 'dorado.mp4',     author: 'tommyvideo',   page: 'https://pixabay.com/videos/bokeh-particle-circles-background-4979/',
    url: 'https://cdn.pixabay.com/video/2016/09/06/4979-181688563_large.mp4' },
  { file: 'nubes.mp4',      author: 'motionvision', page: 'https://pixabay.com/videos/cloud-cloudscape-weather-sky-48501/',
    url: 'https://cdn.pixabay.com/video/2020/08/29/48501-454713916_large.mp4' }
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
      // Writes to a temporary file first: an interrupted encode must not look finished on the next run.
      // Primero a un archivo temporal: una conversión interrumpida no debe parecer terminada.
      const tmp = dest + '.tmp.mp4';
      const args = ['-v', 'error', '-y', '-i', raw, '-map', '0:v:0', '-an'];
      if (big) args.push('-vf', 'scale=-2:1080,fps=30', '-c:v', 'libx264', '-crf', '23', '-preset', 'medium', '-pix_fmt', 'yuv420p');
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
