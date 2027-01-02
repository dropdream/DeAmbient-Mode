# DeAmbient Mode

**An open-source replacement for Samsung's discontinued Ambient Mode, for The Frame and other Tizen TVs.**
**Un reemplazo de código abierto para el Modo Ambiente que Samsung dejó de ofrecer, para The Frame y otras TV Tizen.**

![Version](https://img.shields.io/badge/version-1.12.1-blue) ![Tizen](https://img.shields.io/badge/Tizen-5.5%20%7C%206.5-1428a0) ![License: MIT](https://img.shields.io/badge/license-MIT-green)

[English](#english) · [Español](#español) · [Italiano](README.it.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md)

<sub>The translated READMEs were made with Claude and are **waiting for review by native speakers**: corrections are welcome (pull request or issue). / Los README traducidos los hizo Claude y **esperan la revisión de hablantes nativos**: se agradecen correcciones.</sub>

![DeAmbient Mode on a Samsung The Frame](docs/screenshots/home.jpg)

| | |
|---|---|
| ![Gallery wall: your own photos framed with a white mat](docs/screenshots/frames-gallery.jpg) | ![Single framed piece with a cream mat](docs/screenshots/frames-single.jpg) |
| ![Framed mode on a plaster wall: clock and weather on one side, My teams on the other](docs/screenshots/frames-wall.jpg) | ![◀ panel: choosing the wall with a live preview](docs/screenshots/panel-wall.jpg) |
| ![Your own video framed with a black mat](docs/screenshots/frames-video.jpg) | ![Art gallery: National Gallery of Art](docs/screenshots/gallery-art.jpg) |
| ![Space gallery: NASA](docs/screenshots/gallery-space.jpg) | ![Porcelain clock](docs/screenshots/clock-porcelain.jpg) |
| ![Forecast clock](docs/screenshots/clock-forecast.jpg) | ![Ring clock](docs/screenshots/clock-ring.jpg) |
| ![Soft dark clock](docs/screenshots/clock-soft-dark.jpg) | ![Chronograph clock](docs/screenshots/clock-chronograph.jpg) |
| ![Side menu](docs/screenshots/menu.jpg) | ![Ambiences grouped: landscapes, animated, art, space and your own](docs/screenshots/menu-ambiences.jpg) |
| ![Weather card with a 3-day forecast](docs/screenshots/weather-card.jpg) | ![Weather bar with a 5-day forecast](docs/screenshots/weather-bar.jpg) |
| ![Weather column with a 5-day forecast](docs/screenshots/weather-column.jpg) | ![Weather layout menu with live preview](docs/screenshots/menu-weather-layout.jpg) |
| ![Art group](docs/screenshots/menu-art.jpg) | ![Create an ambience: choose photos and videos from a USB stick](docs/screenshots/menu-create.jpg) |
| ![Create an ambience: full screen, framed or gallery wall](docs/screenshots/menu-frame-style.jpg) | ![Clock style menu with live preview](docs/screenshots/menu-clock-styles.jpg) |
| ![Music menu: radio search and stations](docs/screenshots/menu-music.jpg) | ![Dimming menu: night schedule and level, and dimming when idle](docs/screenshots/menu-dimming.jpg) |
| ![Language menu: eight languages, each in its own language](docs/screenshots/menu-language.jpg) | ![Ambiences with a thumbnail each; the background previews as you move](docs/screenshots/menu-ambience-thumbs.jpg) |
| ![◀ panel for an art gallery: framed, mat, wall, frame, interval and work information](docs/screenshots/panel-art.jpg) | ![◀ panel: choosing the frame with a live preview](docs/screenshots/panel-frame.jpg) |
| ![◀ panel for your own photos: mat, wall, frame, order and interval](docs/screenshots/panel-photos.jpg) | ![About: version, credits and new-version notice](docs/screenshots/menu-about.jpg) |
| ![My teams menu: up to three teams](docs/screenshots/menu-teams.jpg) | ![Download content: the collections of an index](docs/screenshots/menu-download.jpg) |

---

## English

DeAmbient Mode is a regular TV app (it does not use Art Mode) that turns the screen into a calm ambient display: a looping nature video, a clock, the date, the weather and, if you want, background music. Everything is controlled with the TV remote.

**Current version: 1.12.1** · Version 1.12.1 was tested on Samsung The Frame 43" (QN43LS03TA, 2020, Tizen 5.5).

### What's new in 1.12.1

- **Editable albums**: in *My ambiences*, OK shows an album and ▶ opens *Edit album*: *Album photos* (OK removes or restores one, and you see it full size behind the menu), *Add photos*, *Rename* with the TV keyboard and *Delete album* (a second OK). Ambiences made from a USB folder can be edited the same way.
- **A thumbnail on every album**: its first photo. Albums you already had get theirs little by little, without you doing anything; without the USB drive the thumbnail is dimmed and the row says why.
- **Remove a photo while you look at it**: with an album on screen, the ◀ panel has *Remove this photo* (a second OK) and *Edit album*. No file is ever deleted.
- **Gentler rotating collections**: photos are reduced in steps, with a pause between them when the renewal runs in the background, and the optional diagnostics no longer repeat warnings.
- **Works that would not open**: if an ambience lost its works because the collection was downloaded again, the app finds them again at startup. Deleting what you downloaded now keeps your favourites and the works your ambiences use, and says how many. Deleting one work that is in an album says so first, and takes it out of the album.
- **Radio for hours on end**: after a few hours of radio the TV could slowly run out of memory until it froze. Now, if a piece of audio cannot be decoded, it is skipped and the radio keeps playing. The radio also no longer reconnects for no reason after the TV stalls.
- **Frame mode holds fewer layers in memory**.

### What's new in 1.12.0

- **Frame mode, like The Frame's art mode**: the artwork is now the background and stays put. The clock, weather, My teams and the artwork credit go in front of it, at the sides or in a band below depending on the artwork's shape, in ink that suits the mat. Hiding them or opening a menu never moves the picture. Framed ambiences you already had take this style.
- **Walls**: in the ◀ panel, *Wall* hangs the frame on smooth plaster, concrete, painted brick, wood, linen, wallpaper or a plain dark wall (*None* lets the mat fill the screen). Gallery walls can use them too.
- **OK hides everything**: widgets and credit, in every mode. They also hide by themselves after 10 minutes without the remote (*Clock & weather → Hide when idle*: 5 to 60 minutes, or off); any key brings them back.
- **Easier to read over photos and video**: the widgets sit on a translucent dark card.
- **New side menus**: a floating card, a light pill on the focused row, and the artwork's title and artist at the top of the ◀ panel.

### What's new in 1.11.0

- **Collection indexes**: a site with many collections can publish an *index* (format in [docs/coleccion.md](docs/coleccion.md)). Type its address in **Ambiences → Download content** and the TV shows the list (name, number of works, landscape or portrait); pick one and it is imported. It works today with Wallside's index (28 collections of public-domain museum art).
- **Rotating cache for online collections**: instead of saving a whole collection (about 24 MB), keep only 12 works (6, 12 or 24, your choice) that renew daily: new works replace the oldest. Favourites, album works and the one on screen are never deleted. 12 works take about 8 MB (several rotating collections share a 20 MB quota, so each keeps fewer), the 50 MB the TV keeps free are never touched, and without network nothing visible happens (what is saved stays). In the address's options: *Renew now*, *Works kept*, *Stop rotating*. In the ◀ panel the work says it will be renewed and lets you keep it (★). If you had saved the whole collection, choosing the rotating cache asks you to confirm and says how many works will be deleted.
- **Long titles**: titles of up to 120 characters (they were cut at 80), shortened with "…" on screen. *My photos* receives renewals without restarting a full-screen slideshow (framed and gallery walls are rebuilt once, after the renewal).

### What's new in 1.10.0

- **Download content**: in **Ambiences → Download content** type a web address (with the on-screen keyboard, or a USB/Bluetooth keyboard) and the TV downloads a photo (JPG, PNG, WebP), an animation (animated WebP or [Lottie](https://lottiefiles.com)), an MP4 video (H.264) or a whole **collection** (a small JSON file, see [docs/coleccion.md](docs/coleccion.md)). Recommended sources: GitHub/jsDelivr, Internet Archive and Cloudflare R2, but any direct `https` link works; Google Drive and Dropbox share links are converted by the app (Drive fails with big files).
- **Safe and cancellable**: a progress bar per file and in total, *Cancel*, and the file is checked by its real contents before it is saved: never HTML or code, size, free space on the TV (it doesn't start if it doesn't fit) and that the TV can play the video. Your addresses are remembered, and everything downloaded can be deleted from the menu.
- **Each thing goes where it belongs**: photos to *Art → My photos*, animations to *Animated backgrounds*, videos to *Ambiences → My videos*, with the author and licence on screen.
- **Favourite photos and albums**: in *My ambiences → Manage photos* mark favourites and create **albums** that mix photos from a USB drive and downloaded ones (the USB ones only show while the drive is plugged in). An album is an ambience like any other: full screen, framed or gallery wall, random order, change interval and the ◀ panel.
- **My teams**: pick up to 3 teams (football/soccer, NBA, NFL, MLB, NHL) in *Menu → My teams* and the screen shows a card with their next match (crests, opponent, competition, day and time in your TV's time zone), the live score while they play and the final result afterwards. Data from ESPN (unofficial public API, no key: it can change without notice, and the card hides itself if it fails).
- **Lighter downloaded photos**: downloaded photos are saved reduced to the screen size (a museum artwork of several MB ends up at a few hundred KB, with nothing visible lost), and those from collections show the museum in the credit (*Artist · Museum · via Source*, e.g. *Rembrandt · Rijksmuseum · via Wallside*).
- **The ◀ panel no longer shrinks the picture** on some TVs (thanks to @raby, [#11](https://github.com/dropdream/DeAmbient-Mode/pull/11)), and `tools/check-width.js` checks it ([#12](https://github.com/dropdream/DeAmbient-Mode/pull/12)).

### What's new in 1.9.0

- **◀ opens a panel on the right** for whatever is on screen: mat colour and width, frame, presentation, order and interval of your photos, and the work's information, with a live preview (Back undoes it, OK saves). Art galleries can now be shown **framed** with a mat, gallery by gallery.
- **8 languages** (it, fr, de, ja, ko, zh join es and en) and the app starts in the TV's language.
- **A calmer menu**: thumbnails and background preview for ambiences, nothing is cut off, safe margins, *About* with credits.
- **Your own photos**: random order and change interval (15 s to 30 min). **Favourite radio stations.** A clearer brightness message at night.
- **New-version notice** (once a day, it never downloads anything). Also from 1.8.2: music no longer freezes video backgrounds, and Samsung's screensaver stays off.

### Features

- **8 languages**: Español, English, Italiano, Français, Deutsch, 日本語, 한국어 and 简体中文. The app starts in the TV's language (English if it isn't one of these) and you can change it in the menu. Japanese, Korean and Chinese use the TV's own fonts; if a TV has none for them, those languages are hidden from the list.
  The Italian translation is by [konqueror81](https://github.com/konqueror81); French, German, Japanese, Korean and Chinese were translated by Claude and **need review by native speakers**: if you speak one of them and something sounds odd, please open an issue or a pull request on `ambiente/js/i18n.js`.
- **Ambiences**: 16 looping videos (nature: jungle waterfall, misty waterfall, Iceland, cloudy forest, foggy trees, calm sea, cloudy sky, zen sunset, galaxy, stardust; motion backgrounds: hexagon bokeh, bokeh lights, golden bokeh, particle waves, colour flow; and Christmas), each credited on screen, an animated *Aurora* background and a *Minimal* black screen.
  The videos are not inside the app: the TV downloads them the first time it's online (meanwhile they play streaming), so the package is about 1 MB and fits older TVs. On a TV short of space, turn off **Ambiences → Save videos to the TV** in the menu: they always stream and the saved copies are deleted (about 170 MB). The list of ambiences is updated from this repository, so new ones appear without reinstalling.
- **Art and space galleries** (no API key, public domain), shown whole over a blurred backdrop, with title, artist, date and source on screen:
  - [National Gallery of Art](https://www.nga.gov/open-access-images.html) (Washington): Landscapes, Impressionism, Sea and rivers, Still lifes and flowers, Cities and architecture.
  - [Cleveland Museum of Art](https://www.clevelandart.org/open-access): Hokusai woodblock prints, Highlighted paintings.
  - [NASA Image Library](https://images.nasa.gov): Nebulae, Galaxies, Earth from space.
  - Press ◀ to see each work **entire** (over a blurred backdrop) or **framed** with a mat (colour, width and frame of your choice), and its title, artist, date, source and licence in large type.
- **Your own photos and videos**: create an ambience from any folder on a USB drive, choosing which photos and videos to show and how:
  - *Full screen*: a slideshow (slow zoom on photos, one per minute; each video plays to the end).
  - *Framed*: one piece at a time, fixed in the centre as the background, with a mat in six colours and, if you like, a wall and frame; the widgets go in front.
  - *Gallery wall*: up to three framed pieces that change one at a time (at most one video playing, so slower TVs stay smooth).
  In *Gallery wall* the frames sit in the free area of the screen, away from the clock. Presentation, mat, **order** (in order or random: reshuffled every time the app starts and after every round) and **how often it changes** (15 s, 30 s, 1, 2, 5, 10 or 30 min; videos play to the end) can be changed later from *Ambiences → My ambiences* (▶ on your ambience).
- **Download content** (**Ambiences → Download content**): photos (JPG, PNG, WebP), animated WebP, [Lottie](https://lottiefiles.com) animations (canvas renderer, no external images), MP4 videos (H.264, up to 1920×1080) and collections (`docs/coleccion.md`) from any direct `https` link, with a progress bar and *Cancel*. A collection **index** lists many collections to pick from, and an online collection can be kept as a **rotating cache** of a few works renewed daily. It converts Google Drive and Dropbox share links, remembers your addresses, checks the real type, size, free space and that the TV can play the video, and never saves code. Photos go to *Art → My photos*, animations to *Animated backgrounds* and videos to *My videos*, with author and licence on screen; delete them from *Download content → Downloaded*.
- **Favourite photos and albums**: *My ambiences → Manage photos* lists the downloaded photos and the ones on your USB drive; OK marks a favourite, ▶ opens its options. *Create album* mixes both kinds (your favourites come ticked) and shows them like any of your ambiences; ▶ on it edits it.
- **My teams** (*Menu → My teams*): a card with the next match of up to 3 teams (football/soccer, NBA, NFL, MLB, NHL): crests, opponent, competition, day and time in your TV's time zone; the live score while they play and the final result afterwards. It sits in the corner opposite the clock, avoids the weather, the frames and the artwork credit, fades with the dimmer and drifts like the clock. Data from ESPN (unofficial public API, no key; if it fails the card hides itself).
- **12 clock styles**: Digital 24 h, Digital 12 h and 10 analog designs: Porcelain, Forecast (12-hour weather ring), Ring, Chronograph, Sector, Orbital, Numerals, Outline, Soft light and Soft dark.
- **Clock customization**: 7 fonts, 3 sizes, 5 screen positions, 3 date formats (long, short, with week number), show or hide the date, the weather and the song that's playing. Styles preview live as you move through the menu.
- **Weather** from [Open-Meteo](https://open-meteo.com) (no API key), in 4 layouts:
  - *Under the clock*: current conditions in one line.
  - *Card · 3 days*: a translucent card next to the clock.
  - *Bar · 5 days* and *Column · 5 days*: today (with sunrise and sunset) and the next 5 days with icons, max/min and chance of rain. They always sit on the side opposite the clock.
  Search any city with the on-screen keyboard. The forecast is kept, so it shows right away when the TV turns on.
- **Music**:
  - Internet radio: 12 built-in stations (SomaFM, Radio Paradise, Radio Swiss Jazz/Classic, lo-fi…) plus a worldwide station search powered by [Radio Browser](https://www.radio-browser.info).
  - **Favourite stations**: mark the one that's playing, or any station in the list or in the search results (press ▶ on it for its options), and they show up first under *Favourites*, in the order you choose. They're saved on the TV, no account needed.
  - Your MP3s: play any folder from a USB drive (MP3, M4A, AAC, OGG, WAV, FLAC).
  - The last choice resumes when the app opens.
  - Music no longer freezes video backgrounds: radio and USB music play through Web Audio, and stations that need the regular player show a still frame of the video (with a slow zoom) while they play. The app also keeps Samsung's screensaver from appearing.
- **Brightness and dimming**: adjust with ▲/▼, automatic night dimming (23:00–07:00 by default) and dimming after 30 minutes without using the remote. Both are configurable from the menu (**Dimming**: hours, level, delay and level when idle; 0 % = black screen). If the screen looks dark at 100 %, it's the night dimming: the message says so ("Brightness 100% · night 35%"), and pressing ▲ again at 100 % turns it off for the rest of the night.
- **A calmer menu**: ambiences come with a thumbnail and the background previews as you rest on each one (Back undoes it); every label fits in any language; long lists show there's more above or below.
- **New-version notice**: once a day the app reads the version published in this repository and, if there's a newer one, says so in *About* and with a discreet message (only once per version). It never downloads or runs anything: you update with Apps2Samsung or from your PC.
- **Burn-in care**: the clock shifts a few pixels every minute.

### Remote control

| Key | Action |
|---|---|
| ▶ (right) | Open the side menu |
| ◀ (left) | Open the panel on the right: settings and information of what's on screen |
| ▲ / ▼ | Brightness (▲ again at 100 % at night: turn off night dimming for tonight) |
| OK | Show / hide the widgets and the artwork credit |
| Play/Pause | Pause or resume music |
| CH+ / CH- (or ⏭ / ⏮) | Next / previous station or song |
| Stop | Turn music off |
| Return | Exit the app |

In the menu: ▲/▼ to move, OK or ▶ to enter or choose, ◀ or Return to go back (on a radio station, ▶ opens its options). The menu closes by itself after 30 seconds.

### Install on your TV

You need a Samsung Tizen TV on the same network as your PC, [Node.js](https://nodejs.org) 18+ and the [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download) CLI. A plain Tizen author certificate is enough (no Samsung certificate needed). [ffmpeg](https://ffmpeg.org) is optional.

1. **Get the code**
   ```bash
   git clone https://github.com/dropdream/DeAmbient-Mode.git
   cd DeAmbient-Mode
   ```
   The TV downloads the videos by itself. `node tools/download-videos.js` is only needed for the preview on your PC.
2. **Turn on developer mode on the TV**: open *Apps*, type `1 2 3 4 5` with the remote (on some models through the ⚙ settings icon in Apps), switch *Developer mode* **On**, enter your PC's IP address and restart the TV.
3. **Create a certificate and a security profile** (once):
   ```bash
   tizen certificate -a ambiente -p <password> -n DeAmbient -f ambiente -- <folder>
   tizen security-profiles add -n ambiente -a <folder>/ambiente.p12 -p <password>
   ```
   Keep the `.p12` file and its password: you need the same certificate to update the app later.
4. **Install** (Windows):
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
   ```
   You can also save the IP in `tools/.tv-ip`. On macOS/Linux run the same steps by hand: `sdb connect <ip>`, `tizen package -t wgt -s ambiente -- <copy of ambiente/>`, `tizen install -n DeAmbient.wgt -s <ip>:26101`, `tizen run -p AmbFrame01.Ambiente -s <ip>:26101`.

The app then appears in the TV's app list as **Ambiente**.

### Customize

- `ambiente/data/catalogo.js`: the video ambiences (Pixabay links, credits, names). TVs fetch the latest version from GitHub.
- `ambiente/js/settings.js`: default city, default night hours and inactivity timeout (changeable from the menu), galleries (add your own NASA or Cleveland searches), quick cities and radio stations.
- Everything chosen from the menu is saved on the TV.
- Preview on your PC: `node tools/serve.js` → http://localhost:5180 (arrow keys, Enter and Esc act as the remote).

### Project structure

| Path | What it is |
|---|---|
| `ambiente/` | The TV app (plain HTML, CSS and JavaScript, no build step) |
| `ambiente/js/relojes.js` | Analog clock designs (SVG) |
| `ambiente/js/musica.js` | Radio and USB music player |
| `ambiente/js/audio-web.js` | Streams radio and USB MP3/AAC through Web Audio, so the background video keeps playing on TVs that freeze it when an `<audio>` plays |
| `ambiente/js/fondo-quieto.js` | Fallback when a station needs the normal `<audio>`: the video is replaced by a still frame (slow zoom) while it plays |
| `ambiente/js/pantalla.js` | Turns off Samsung's screensaver while the app is in view (`webapis.appcommon.setScreenSaver`) |
| `ambiente/js/cuadros.js` | Framed pieces with a mat (framed and gallery wall modes) |
| `ambiente/js/capa.js` | Widget layer in front of a framed artwork (sides or bottom band) |
| `ambiente/js/clima.js` | Weather card, bar and column |
| `ambiente/js/videos.js` · `ambiente/data/catalogo.js` | Video downloads on the TV · list of video ambiences |
| `ambiente/js/descargas.js` · `ambiente/lib/` | Download content: address conversion, real-type checks, download and the downloaded list · [lottie-web](https://github.com/airbnb/lottie-web) *light canvas* build (MIT) |
| `ambiente/js/menu.js` | Side menu |
| `ambiente/js/i18n.js` | Texts in 8 languages |
| `ambiente/js/novedades.js` | New-version notice (reads the published version number) |
| `ambiente/thumbs/` | Menu thumbnails (`tools/make-thumbs.js`) |
| `tools/deploy.ps1` | Package, install and launch on the TV |
| `tools/download-videos.js` | Download the background videos for the PC preview |
| `ambiente/js/galerias.js` · `ambiente/data/nga.js` | Art and space galleries · curated National Gallery of Art list |
| `tools/build-galleries.js` | Rebuild `nga.js` from the National Gallery of Art open data |
| `tools/serve.js` | Local preview server |
| `tools/screenshots.js` | Regenerate the README screenshots |
| `tools/make-thumbs.js` | Regenerate the menu thumbnails |
| `ambiente/js/autoprueba.js` | Self-test for test packages only: `tools/deploy.ps1 -Autoprueba -LogUrl …` makes the app walk its menus by itself and report (off in the repository) |
| `tools/check-menu.js` | Check that the menu fits in every language |
| `tools/probar-descargas/` | Tests of *Download content* in a PC browser (Chromium 69): real files, a simulated TV and the menus |
| `docs/coleccion.md` · `docs/ejemplos/` | Collection file format · a small example collection |
| `tools/check-width.js` | Check that the page stays 1920 px wide as the ◀ panel and the menu open and close |

### Known limitations

- Photos stored in Art Mode ("My Photos") are not accessible to apps; use a USB drive.
- Spotify, YouTube Music and other streaming services can't be played inside the app.
- The TV browser is Chromium 85 (Tizen 6.5), 69 (Tizen 5.5) or 56 (Tizen 4.0): new CSS/JS features may not work (see [CONTRIBUTING](CONTRIBUTING.md)).
- Downloaded videos must be MP4 with H.264 up to 1920×1080; Google Drive links often fail with big files. Lottie animations are drawn on a canvas, so very complex ones can run below 30 fps.
- Japanese, Korean and Chinese use the fonts installed on the TV. If a TV has none, those languages don't appear in the language list.

### Contributing

Forks and pull requests are welcome: new clock styles, ambiences, translations (and corrections to them), and reports from other TV models. See [CONTRIBUTING.md](CONTRIBUTING.md).

### Thanks

- [PatrickSt1991](https://github.com/PatrickSt1991): added DeAmbient Mode to the Apps2Samsung community catalogue.
- [konqueror81](https://github.com/konqueror81): Italian translation.
- [raby](https://github.com/raby): code contributions.

---

## Español

DeAmbient Mode es una app normal de la TV (no usa el Modo Arte) que convierte la pantalla en un ambiente tranquilo: un video de naturaleza en bucle, reloj, fecha, clima y, si quieres, música de fondo. Todo se maneja con el control remoto.

**Versión actual: 1.12.1** · La versión 1.12.1 se probó en Samsung The Frame de 43" (QN43LS03TA, 2020, Tizen 5.5).

### Novedades de la 1.12.1

- **Álbumes editables**: en *Mis ambientes*, OK muestra un álbum y ▶ abre *Editar álbum*: *Fotos del álbum* (OK quita o devuelve una, y se ve en grande detrás del menú), *Agregar fotos*, *Cambiar nombre* con el teclado de la TV y *Eliminar álbum* (con un segundo OK). Los ambientes creados desde una carpeta del USB se editan igual.
- **Cada álbum con su miniatura**: su primera foto. Los álbumes que ya tenías la reciben de a poco, sin que hagas nada; sin la memoria USB la miniatura se ve apagada y la fila dice por qué.
- **Quitar una foto mientras la ves**: con un álbum en pantalla, el panel ◀ tiene *Quitar esta foto* (con un segundo OK) y *Editar álbum*. Nunca se borra ningún archivo.
- **Renovación más suave de las colecciones rotativas**: las fotos se reducen por pasos, con una pausa entre una y otra cuando se renueva en segundo plano, y el diagnóstico opcional ya no repite avisos.
- **Obras que no se abrían**: si un ambiente perdió sus obras porque la colección se volvió a descargar, la app las reencuentra al arrancar. Borrar lo descargado ahora conserva tus favoritas y las obras que usan tus ambientes, y dice cuántas son. Al eliminar una sola obra que está en un álbum, lo avisa antes y la quita del álbum.
- **Radio durante horas**: tras unas horas de radio, la TV podía ir quedándose sin memoria hasta trabarse. Ahora, si un trozo de audio no se puede decodificar, se salta y la radio sigue. Además, la radio ya no se reconecta sin motivo cuando la TV se atasca.
- **El modo Cuadro mantiene menos capas en memoria**.

### Novedades de la 1.12.0

- **Modo Cuadro como el de The Frame**: la obra pasa a ser el fondo y no se mueve. El reloj, el clima, Mis equipos y el crédito van por delante, a los lados o en una banda abajo según la forma de la obra, con una tinta acorde al paspartú. Ocultarlos o abrir un menú nunca mueve el cuadro. Los cuadros que ya tenías toman este estilo.
- **Paredes**: en el panel ◀, *Pared* cuelga el cuadro sobre yeso liso, hormigón, ladrillo pintado, madera, lino, papel tapiz o una pared oscura lisa (con *Ninguna*, el paspartú llena la pantalla). La galería también puede usarlas.
- **OK oculta todo**: widgets y crédito, en todos los modos. También se ocultan solos a los 10 minutos sin usar el control (*Reloj y clima → Ocultar sin usar el mando*: de 5 a 60 minutos, o desactivado); cualquier tecla los devuelve.
- **Se lee mejor sobre fotos y video**: los widgets van sobre una tarjeta oscura translúcida.
- **Menús laterales nuevos**: una tarjeta flotante, el foco en una píldora clara y, arriba del panel ◀, el título y el autor de la obra.

### Novedades de la 1.11.0

- **Índices de colecciones**: un sitio con muchas colecciones puede publicar un *índice* (formato en [docs/coleccion.md](docs/coleccion.md)). Escribe su dirección en **Ambientes → Descargar contenido** y la TV muestra la lista (nombre, número de obras, horizontal o vertical); elige una y se importa. Hoy funciona con el índice de Wallside (28 colecciones de arte de museos en dominio público).
- **Caché rotativa para colecciones en línea**: en vez de guardar una colección entera (unos 24 MB), se guardan solo 12 obras (6, 12 o 24, a tu gusto) que se renuevan cada día: las nuevas sustituyen a las más antiguas. Las favoritas, las de tus álbumes y la que se ve en pantalla nunca se borran. 12 obras ocupan unos 8 MB (varias colecciones rotativas se reparten un cupo de 20 MB, así que cada una guarda menos), nunca se tocan los 50 MB que la TV deja libres y, sin red, no pasa nada visible (lo guardado se queda). En las opciones de la dirección: *Renovar ahora*, *Obras guardadas*, *Dejar de rotar*. En el panel ◀ la obra avisa de que se renovará y deja conservarla (★). Si ya tenías la colección entera guardada, elegir la caché rotativa pide confirmar y dice cuántas obras se borrarán.
- **Títulos largos**: títulos de hasta 120 caracteres (antes se cortaban a 80), acortados con «…» en pantalla. *Mis fotos* recibe las renovaciones sin reiniciar la presentación a pantalla completa (el enmarcado y la galería se rehacen una sola vez, al terminar la renovación).

### Novedades de la 1.10.0

- **Descargar contenido**: en **Ambientes → Descargar contenido** escribe una dirección web (con el teclado en pantalla, o uno USB/Bluetooth) y la TV descarga una foto (JPG, PNG, WebP), una animación (WebP animado o [Lottie](https://lottiefiles.com)), un video MP4 (H.264) o una **colección** completa (un archivo JSON pequeño, mira [docs/coleccion.md](docs/coleccion.md)). Fuentes recomendadas: GitHub/jsDelivr, Internet Archive y Cloudflare R2, pero sirve cualquier enlace `https` directo; los enlaces de compartir de Google Drive y Dropbox los convierte la app (Drive falla con archivos grandes).
- **Seguro y cancelable**: barra de avance por archivo y total, *Cancelar*, y el archivo se comprueba por su contenido real antes de guardarlo: nunca HTML ni código, tamaño, espacio libre en la TV (no empieza si no cabe) y que la TV pueda reproducir el video. Tus direcciones se recuerdan y todo lo descargado se puede borrar desde el menú.
- **Cada cosa va a su sitio**: las fotos a *Arte → Mis fotos*, las animaciones a *Fondos animados*, los videos a *Ambientes → Mis videos*, con el autor y la licencia en pantalla.
- **Fotos favoritas y álbumes**: en *Mis ambientes → Administrar fotos* marca favoritas y crea **álbumes** que mezclan fotos de un USB y descargadas (las del USB solo se ven con el USB puesto). Un álbum es un ambiente como cualquier otro: pantalla completa, enmarcado o pared de galería, orden aleatorio, intervalo de cambio y el panel ◀.
- **Mis equipos**: elige hasta 3 equipos (fútbol, NBA, NFL, MLB, NHL) en *Menú → Mis equipos* y la pantalla muestra una tarjeta con su próximo partido (escudos, rival, competición, día y hora de tu TV), el marcador en vivo mientras juegan y el resultado al terminar. Datos de ESPN (API pública no oficial, sin clave: puede cambiar sin aviso, y si falla la tarjeta se oculta).
- **Fotos descargadas más ligeras**: las fotos descargadas se guardan reducidas al tamaño de la pantalla (una obra de museo de varios MB queda en unos cientos de KB, sin perder nada visible) y las de colecciones muestran el museo en el crédito (*Artista · Museo · vía Fuente*, p. ej. *Rembrandt · Rijksmuseum · vía Wallside*).
- **El panel ◀ ya no achica la imagen** en algunas TV (gracias a @raby, [#11](https://github.com/dropdream/DeAmbient-Mode/pull/11)), y `tools/check-width.js` lo comprueba ([#12](https://github.com/dropdream/DeAmbient-Mode/pull/12)).

### Novedades de la 1.9.0

- **◀ abre un panel a la derecha** con lo que se ve: color y grosor del paspartú, marco, presentación, orden e intervalo de tus fotos, y la información de la obra, con vista previa en vivo (Atrás la deshace, OK guarda). Las galerías de arte ahora pueden verse **enmarcadas** con paspartú, galería por galería.
- **8 idiomas** (it, fr, de, ja, ko y zh se suman a es y en) y la app arranca en el idioma de la TV.
- **Un menú más tranquilo**: miniaturas y vista previa del fondo en los ambientes, nada se corta, márgenes seguros, *Acerca de* con los créditos.
- **Tus fotos**: orden aleatorio e intervalo de cambio (de 15 s a 30 min). **Radios favoritas.** Un aviso de brillo más claro de noche.
- **Aviso de versión nueva** (una vez al día, nunca descarga nada). Y desde la 1.8.2: la música ya no congela los fondos de video y el protector de pantalla de Samsung queda apagado.

### Funciones

- **8 idiomas**: Español, English, Italiano, Français, Deutsch, 日本語, 한국어 y 简体中文. La app arranca en el idioma de la TV (inglés si no es uno de estos) y se cambia desde el menú. Japonés, coreano y chino usan las fuentes de la propia TV; si una TV no las tiene, esos idiomas no aparecen en la lista.
  La traducción al italiano es de [konqueror81](https://github.com/konqueror81); el francés, alemán, japonés, coreano y chino los tradujo Claude y **necesitan la revisión de hablantes nativos**: si hablas alguno y algo suena raro, abre un issue o un pull request sobre `ambiente/js/i18n.js`.
- **Ambientes**: 16 videos en bucle (naturaleza: cascada en la selva, cascada en la niebla, Islandia, bosque nublado, árboles en la bruma, mar en calma, cielo con nubes, atardecer zen, galaxia, polvo de estrellas; fondos en movimiento: bokeh hexagonal, luces bokeh, bokeh dorado, ondas de partículas, fluido de color; y Navidad), cada uno con su crédito en pantalla, un fondo animado *Aurora* y una pantalla negra *Minimal*.
  Los videos no vienen dentro de la app: la TV los descarga la primera vez que tiene internet (mientras tanto se ven en línea), así el paquete pesa alrededor de 1 MB y entra en TV antiguas. En una TV con poco espacio, apaga **Ambientes → Guardar videos en la TV** en el menú: siempre se ven en línea y se borran las copias guardadas (unos 170 MB). La lista de ambientes se actualiza desde este repositorio: los nuevos aparecen sin reinstalar.
- **Galerías de arte y del espacio** (sin API key, dominio público): cada obra se muestra completa sobre un fondo difuminado, con título, autor, fecha y origen en pantalla:
  - [National Gallery of Art](https://www.nga.gov/open-access-images.html) (Washington): Paisajes, Impresionismo, Mar y ríos, Naturalezas muertas y flores, Ciudades y arquitectura.
  - [Cleveland Museum of Art](https://www.clevelandart.org/open-access): Grabados de Hokusai, Pinturas destacadas.
  - [Biblioteca de imágenes de la NASA](https://images.nasa.gov): Nebulosas, Galaxias, La Tierra desde el espacio.
  - Con ◀ ves cada obra **entera** (sobre un fondo difuminado) o **enmarcada** con paspartú (color, grosor y marco a tu gusto), y su título, autor, fecha, origen y licencia en letra grande.
- **Tus fotos y videos**: crea un ambiente con cualquier carpeta de una memoria USB, eligiendo qué fotos y videos mostrar y cómo:
  - *Pantalla completa*: presentación (zoom lento en las fotos, una por minuto; cada video se ve completo).
  - *Cuadro*: una obra a la vez, fija en el centro como fondo, con paspartú en seis colores y, si quieres, pared y marco; los widgets van por delante.
  - *Galería*: hasta tres cuadros en la pared que cambian de a uno (como mucho un video a la vez, para que las TV más lentas vayan fluidas).
  En *Galería* los cuadros se ubican en la zona libre de la pantalla, fuera del reloj. La presentación, el paspartú, el **orden** (en orden o aleatorio: se baraja cada vez que arranca la app y al completar cada vuelta) y **cada cuánto cambia** (15 s, 30 s, 1, 2, 5, 10 o 30 min; los videos siguen hasta el final) se cambian después en *Ambientes → Mis ambientes* (▶ sobre tu ambiente).
- **Descargar contenido** (**Ambientes → Descargar contenido**): fotos (JPG, PNG, WebP), WebP animado, animaciones [Lottie](https://lottiefiles.com) (render canvas, sin imágenes externas), videos MP4 (H.264, hasta 1920×1080) y colecciones (`docs/coleccion.md`) desde cualquier enlace `https` directo, con barra de avance y *Cancelar*. Un **índice** de colecciones permite elegir entre muchas, y una colección en línea puede quedar como **caché rotativa** de unas pocas obras que se renuevan cada día. Convierte los enlaces de compartir de Google Drive y Dropbox, recuerda tus direcciones, comprueba el tipo real, el tamaño, el espacio libre y que la TV pueda reproducir el video, y nunca guarda código. Las fotos van a *Arte → Mis fotos*, las animaciones a *Fondos animados* y los videos a *Mis videos*, con autor y licencia en pantalla; se borran desde *Descargar contenido → Lo descargado*.
- **Fotos favoritas y álbumes**: *Mis ambientes → Administrar fotos* lista las fotos descargadas y las de tu USB; OK marca una favorita, ▶ abre sus opciones. *Crear álbum* mezcla las dos clases (tus favoritas vienen marcadas) y se muestra como cualquiera de tus ambientes; con ▶ se edita.
- **Mis equipos** (*Menú → Mis equipos*): una tarjeta con el próximo partido de hasta 3 equipos (fútbol, NBA, NFL, MLB, NHL): escudos, rival, competición, día y hora de la zona horaria de tu TV; el marcador en vivo mientras juegan y el resultado al terminar. Va en el rincón opuesto al reloj, esquiva el clima, los cuadros y el crédito de la obra, se atenúa con el atenuador y se desplaza como el reloj. Datos de ESPN (API pública no oficial, sin clave; si falla, la tarjeta se oculta).
- **12 estilos de reloj**: Digital 24 h, Digital 12 h y 10 diseños analógicos: Porcelana, Pronóstico (anillo con el clima de las próximas 12 horas), Anillo, Cronógrafo, Sector, Orbital, Números, Contorno, Relieve claro y Relieve oscuro.
- **Personalización del reloj**: 7 fuentes, 3 tamaños, 5 posiciones, 3 formatos de fecha (larga, corta, con número de semana), mostrar u ocultar fecha, clima y la canción que suena. Los estilos se previsualizan al recorrer el menú.
- **Clima** de [Open-Meteo](https://open-meteo.com) (sin API key), en 4 diseños:
  - *Bajo el reloj*: el clima de ahora en una línea.
  - *Tarjeta · 3 días*: una tarjeta translúcida junto al reloj.
  - *Barra · 5 días* y *Columna · 5 días*: hoy (con salida y puesta del sol) y los próximos 5 días con íconos, máxima/mínima y probabilidad de lluvia. Siempre van al lado opuesto del reloj.
  Busca cualquier ciudad con el teclado de la TV. El pronóstico queda guardado y se ve apenas se enciende la TV.
- **Música**:
  - Radio por internet: 12 radios incluidas (SomaFM, Radio Paradise, Radio Swiss Jazz/Classic, lo-fi…) y un buscador de radios de todo el mundo con [Radio Browser](https://www.radio-browser.info).
  - **Radios favoritas**: marca la que suena, o cualquiera de la lista o de los resultados de la búsqueda (pulsa ▶ sobre ella para ver sus opciones), y aparecen primero en *Favoritas*, en el orden que elijas. Se guardan en la TV, sin cuenta.
  - Tus MP3: reproduce cualquier carpeta de una memoria USB (MP3, M4A, AAC, OGG, WAV, FLAC).
  - La última elección vuelve a sonar al abrir la app.
  - La música ya no congela los fondos de video: la radio y la música USB suenan por Web Audio, y las emisoras que necesitan el reproductor normal muestran un fotograma fijo del video (con un zoom lento) mientras suenan. La app también evita que aparezca el protector de pantalla de Samsung.
- **Brillo y atenuación**: se ajusta con ▲/▼, se atenúa solo de noche (23:00–07:00 por defecto) y tras 30 minutos sin usar el control. Ambos se configuran desde el menú (**Atenuación**: horario, nivel, tiempo y nivel sin uso; 0 % = pantalla negra). Si la pantalla se ve oscura al 100 %, es la atenuación nocturna: el aviso lo dice («Brillo 100 % · noche 35 %») y, con ▲ otra vez al 100 %, se quita por el resto de la noche.
- **Un menú más tranquilo**: los ambientes llevan miniatura y el fondo se previsualiza al detenerte en cada uno (Atrás lo deshace); todas las etiquetas caben en cualquier idioma; las listas largas indican que hay más arriba o abajo.
- **Aviso de versión nueva**: una vez al día la app lee la versión publicada en este repositorio y, si hay una más nueva, lo indica en *Acerca de* y con un aviso discreto (una sola vez por versión). Nunca descarga ni ejecuta nada: se actualiza con Apps2Samsung o desde el PC.
- **Cuidado de la pantalla**: el reloj se desplaza unos píxeles cada minuto.

### Control remoto

| Tecla | Acción |
|---|---|
| ▶ (derecha) | Abre el menú lateral |
| ◀ (izquierda) | Abre el panel de la derecha: ajustes e información de lo que se ve |
| ▲ / ▼ | Brillo (▲ otra vez al 100 % de noche: quita la atenuación nocturna de esta noche) |
| OK | Muestra u oculta los widgets y el crédito de la obra |
| Play/Pausa | Pausa o reanuda la música |
| CH+ / CH- (o ⏭ / ⏮) | Radio o canción siguiente / anterior |
| Stop | Apaga la música |
| Return | Sale de la app |

En el menú: ▲/▼ para moverse, OK o ▶ para entrar o elegir, ◀ o Return para volver (sobre una radio, ▶ abre sus opciones). El menú se cierra solo a los 30 segundos.

### Instalar en tu TV

Necesitas una TV Samsung con Tizen en la misma red que tu PC, [Node.js](https://nodejs.org) 18+ y la CLI de [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download). Basta un certificado de autor Tizen común (no hace falta el de Samsung). [ffmpeg](https://ffmpeg.org) es opcional.

1. **Descarga el código**
   ```bash
   git clone https://github.com/dropdream/DeAmbient-Mode.git
   cd DeAmbient-Mode
   ```
   La TV descarga los videos sola. `node tools/download-videos.js` solo hace falta para la vista previa en la PC.
2. **Activa el modo desarrollador en la TV**: abre *Apps*, escribe `1 2 3 4 5` con el control (en algunos modelos desde el ícono ⚙ de Apps), activa *Modo desarrollador*, ingresa la IP de tu PC y reinicia la TV.
3. **Crea un certificado y un perfil de seguridad** (una sola vez):
   ```bash
   tizen certificate -a ambiente -p <contraseña> -n DeAmbient -f ambiente -- <carpeta>
   tizen security-profiles add -n ambiente -a <carpeta>/ambiente.p12 -p <contraseña>
   ```
   Guarda el `.p12` y su contraseña: para actualizar la app se necesita el mismo certificado.
4. **Instala** (Windows):
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
   ```
   También puedes guardar la IP en `tools/.tv-ip`. En macOS/Linux haz los mismos pasos a mano: `sdb connect <ip>`, `tizen package -t wgt -s ambiente -- <copia de ambiente/>`, `tizen install -n DeAmbient.wgt -s <ip>:26101`, `tizen run -p AmbFrame01.Ambiente -s <ip>:26101`.

La app aparece en la lista de apps de la TV como **Ambiente**.

### Personalizar

- `ambiente/data/catalogo.js`: los ambientes de video (enlaces de Pixabay, créditos, nombres). Las TV buscan la última versión en GitHub.
- `ambiente/js/settings.js`: ciudad inicial, horario nocturno y tiempo de inactividad por defecto (se cambian desde el menú), galerías (puedes sumar tus propias búsquedas de la NASA o de Cleveland), ciudades rápidas y radios.
- Todo lo que eliges en el menú queda guardado en la TV.
- Vista previa en la PC: `node tools/serve.js` → http://localhost:5180 (las flechas, Enter y Esc hacen de control remoto).

### Estructura

| Ruta | Qué es |
|---|---|
| `ambiente/` | La app de la TV (HTML, CSS y JavaScript, sin compilación) |
| `ambiente/js/relojes.js` | Diseños de relojes analógicos (SVG) |
| `ambiente/js/musica.js` | Reproductor de radio y música USB |
| `ambiente/js/audio-web.js` | Reproduce radio y MP3/AAC de la USB por Web Audio, para que el video de fondo siga corriendo en las TV que lo congelan cuando suena un `<audio>` |
| `ambiente/js/fondo-quieto.js` | Respaldo cuando una emisora necesita el `<audio>` normal: el video se cambia por un fotograma fijo (con zoom lento) mientras suena |
| `ambiente/js/pantalla.js` | Apaga el protector de pantalla de Samsung mientras la app está a la vista (`webapis.appcommon.setScreenSaver`) |
| `ambiente/js/cuadros.js` | Cuadros con paspartú (modos cuadro y galería) |
| `ambiente/js/capa.js` | Capa de widgets por delante del cuadro (lados o banda) |
| `ambiente/js/clima.js` | Tarjeta, barra y columna del clima |
| `ambiente/js/videos.js` · `ambiente/data/catalogo.js` | Descarga de videos en la TV · lista de ambientes de video |
| `ambiente/js/descargas.js` · `ambiente/lib/` | Descargar contenido: conversión de direcciones, comprobación del tipo real, descarga y lista de lo descargado · compilación *light canvas* de [lottie-web](https://github.com/airbnb/lottie-web) (MIT) |
| `ambiente/js/menu.js` | Menú lateral |
| `ambiente/js/i18n.js` | Textos en 8 idiomas |
| `ambiente/js/novedades.js` | Aviso de versión nueva (lee el número de versión publicado) |
| `ambiente/thumbs/` | Miniaturas del menú (`tools/make-thumbs.js`) |
| `tools/deploy.ps1` | Empaqueta, instala y abre la app en la TV |
| `tools/download-videos.js` | Descarga los videos de fondo para la vista previa en la PC |
| `ambiente/js/galerias.js` · `ambiente/data/nga.js` | Galerías de arte y espacio · lista curada de la National Gallery of Art |
| `tools/build-galleries.js` | Regenera `nga.js` desde los datos abiertos de la National Gallery of Art |
| `tools/serve.js` | Servidor de vista previa |
| `tools/screenshots.js` | Vuelve a generar las capturas del README |
| `tools/make-thumbs.js` | Vuelve a generar las miniaturas del menú |
| `ambiente/js/autoprueba.js` | Autoprueba solo para paquetes de prueba: `tools/deploy.ps1 -Autoprueba -LogUrl …` hace que la app recorra sola sus menús e informe (apagada en el repositorio) |
| `tools/check-menu.js` | Comprueba que el menú cabe en todos los idiomas |
| `tools/probar-descargas/` | Pruebas de *Descargar contenido* en un navegador de la PC (Chromium 69): archivos reales, una TV simulada y los menús |
| `docs/coleccion.md` · `docs/ejemplos/` | Formato del archivo de colección · una colección de ejemplo pequeña |
| `tools/check-width.js` | Comprueba que la página sigue en 1920 px de ancho al abrir y cerrar el panel ◀ y el menú |

### Limitaciones conocidas

- Las fotos guardadas en el Modo Arte ("Mis fotos") no son accesibles para las apps; usa una memoria USB.
- Spotify, YouTube Music y otros servicios de streaming no se pueden reproducir dentro de la app.
- El navegador de la TV es Chromium 85 (Tizen 6.5), 69 (Tizen 5.5) o 56 (Tizen 4.0): funciones nuevas de CSS/JS pueden no funcionar (ver [CONTRIBUTING](CONTRIBUTING.md)).
- Los videos descargados deben ser MP4 con H.264 de hasta 1920×1080; los enlaces de Google Drive suelen fallar con archivos grandes. Las animaciones Lottie se dibujan en un canvas: las muy complejas pueden ir por debajo de 30 fps.
- Japonés, coreano y chino usan las fuentes instaladas en la TV. Si una TV no las tiene, esos idiomas no aparecen en la lista.

### Colaborar

Los forks y pull requests son bienvenidos: nuevos relojes, ambientes, traducciones (y correcciones de ellas) y pruebas en otros modelos de TV. Lee [CONTRIBUTING.md](CONTRIBUTING.md).

### Agradecimientos

- [PatrickSt1991](https://github.com/PatrickSt1991): añadió DeAmbient Mode al catálogo comunitario de Apps2Samsung.
- [konqueror81](https://github.com/konqueror81): traducción al italiano.
- [raby](https://github.com/raby): aportes de código.

---

## Credits / Créditos

- Created by / Creado por **ECEDO** · 2026
- Background videos / Videos de fondo: [Pixabay](https://pixabay.com/videos/) (Pixabay Content License, downloaded separately / se descargan aparte) by / de [favorisxp](https://pixabay.com/users/favorisxp-7789641/), [tommyvideo](https://pixabay.com/users/tommyvideo-3092371/), [mario_krimer](https://pixabay.com/users/mario_krimer-34815979/), [amit_artios](https://pixabay.com/users/amit_artios-34265881/), [olenchic](https://pixabay.com/users/olenchic-16658974/) and / y [motionvision](https://pixabay.com/users/motionvision-8194567/). Each video's page is listed in / La página de cada video está en `ambiente/data/catalogo.js`.
- Art / Arte: [National Gallery of Art](https://www.nga.gov/open-access-images.html) and [Cleveland Museum of Art](https://www.clevelandart.org/open-access) open access (CC0) · Space / Espacio: [NASA Image and Video Library](https://images.nasa.gov) (NASA does not endorse this project / la NASA no respalda este proyecto)
- Art collections / Colecciones de arte: [Wallside](https://github.com/wallsideapp) (collection index and public-domain museum art feeds / índice de colecciones y colecciones de arte de museos en dominio público)
- Weather / Clima: [Open-Meteo](https://open-meteo.com) · Radio directory / Directorio de radios: [Radio Browser](https://www.radio-browser.info) · Sports / Deportes: [ESPN](https://www.espn.com) (unofficial API / API no oficial)
- Fonts / Fuentes: Josefin Sans, Cormorant Garamond, Playfair Display, Quicksand, Bebas Neue, Space Mono — SIL Open Font License ([OFL.txt](ambiente/fonts/OFL.txt))

DeAmbient Mode is an independent project, not affiliated with or endorsed by Samsung. "Samsung", "The Frame" and "Tizen" are trademarks of their respective owners.
DeAmbient Mode es un proyecto independiente, sin relación ni respaldo de Samsung.

Code license / Licencia del código: [MIT](LICENSE).
