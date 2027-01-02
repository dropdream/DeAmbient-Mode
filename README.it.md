# DeAmbient Mode

**Un sostituto open source della modalità Ambient che Samsung ha smesso di offrire, per The Frame e altre TV Tizen.**

[English](README.md#english) · [Español](README.md#español) · [Italiano](README.it.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md)

*Traduzione a cura di Claude, in attesa di revisione da parte di madrelingua: correzioni e suggerimenti della community sono i benvenuti (con una pull request o aprendo una issue).*

![Version](https://img.shields.io/badge/version-1.12.1-blue) ![Tizen](https://img.shields.io/badge/Tizen-5.5%20%7C%206.5-1428a0) ![License: MIT](https://img.shields.io/badge/license-MIT-green)

![DeAmbient Mode su un Samsung The Frame](docs/screenshots/home.jpg)

| | |
|---|---|
| ![Parete di quadri: le tue foto incorniciate con passepartout bianco](docs/screenshots/frames-gallery.jpg) | ![Singola opera incorniciata con passepartout crema](docs/screenshots/frames-single.jpg) |
| ![Modalità Quadro su una parete di intonaco: orologio e meteo da un lato, Le mie squadre dall'altro](docs/screenshots/frames-wall.jpg) | ![Pannello ◀: scelta della parete con anteprima in tempo reale](docs/screenshots/panel-wall.jpg) |
| ![Il tuo video incorniciato con passepartout nero](docs/screenshots/frames-video.jpg) | ![Galleria d'arte: National Gallery of Art](docs/screenshots/gallery-art.jpg) |
| ![Galleria dello spazio: NASA](docs/screenshots/gallery-space.jpg) | ![Orologio Porcellana](docs/screenshots/clock-porcelain.jpg) |
| ![Orologio Previsioni](docs/screenshots/clock-forecast.jpg) | ![Orologio Anello](docs/screenshots/clock-ring.jpg) |
| ![Orologio Rilievo scuro](docs/screenshots/clock-soft-dark.jpg) | ![Orologio Cronografo](docs/screenshots/clock-chronograph.jpg) |
| ![Menu laterale](docs/screenshots/menu.jpg) | ![Ambienti raggruppati: paesaggi, sfondi animati, arte, spazio e i tuoi](docs/screenshots/menu-ambiences.jpg) |
| ![Card meteo con previsioni a 3 giorni](docs/screenshots/weather-card.jpg) | ![Barra meteo con previsioni a 5 giorni](docs/screenshots/weather-bar.jpg) |
| ![Colonna meteo con previsioni a 5 giorni](docs/screenshots/weather-column.jpg) | ![Menu del layout del meteo con anteprima in tempo reale](docs/screenshots/menu-weather-layout.jpg) |
| ![Gruppo Arte](docs/screenshots/menu-art.jpg) | ![Crea un ambiente: scegli foto e video da una chiavetta USB](docs/screenshots/menu-create.jpg) |
| ![Crea un ambiente: schermo intero, quadro o parete di quadri](docs/screenshots/menu-frame-style.jpg) | ![Menu dello stile dell'orologio con anteprima in tempo reale](docs/screenshots/menu-clock-styles.jpg) |
| ![Menu Musica: ricerca ed elenco delle radio](docs/screenshots/menu-music.jpg) | ![Menu Attenuazione: orario e livello notturni, attenuazione a riposo](docs/screenshots/menu-dimming.jpg) |
| ![Menu Lingua: otto lingue, ciascuna nella propria](docs/screenshots/menu-language.jpg) | ![Ambienti con una miniatura ciascuno; lo sfondo si vede in anteprima mentre ci si sposta](docs/screenshots/menu-ambience-thumbs.jpg) |
| ![Pannello ◀ di una galleria d'arte: incorniciata, passepartout, parete, cornice, intervallo e informazioni sull'opera](docs/screenshots/panel-art.jpg) | ![Pannello ◀: scelta della cornice con anteprima in tempo reale](docs/screenshots/panel-frame.jpg) |
| ![Pannello ◀ per le tue foto: passepartout, parete, cornice, ordine e intervallo](docs/screenshots/panel-photos.jpg) | ![Informazioni: versione, ringraziamenti e avviso di nuova versione](docs/screenshots/menu-about.jpg) |
| ![Menu Le mie squadre: fino a tre squadre](docs/screenshots/menu-teams.jpg) | ![Scarica contenuti: le raccolte di un indice](docs/screenshots/menu-download.jpg) |

---

DeAmbient Mode è una normale app per la TV (non usa la modalità Art) che trasforma lo schermo in un ambiente rilassante: un video di natura in loop, l'orologio, la data, il meteo e, se vuoi, musica di sottofondo. Tutto si controlla con il telecomando della TV.

**Versione attuale: 1.12.1** · La versione 1.12.1 è stata testata su Samsung The Frame da 43" (QN43LS03TA, 2020, Tizen 5.5).

### Novità della versione 1.12.1

- **Album modificabili**: in *I miei ambienti*, OK mostra un album e ▶ apre *Modifica album*: *Foto dell’album* (OK ne rimuove o ripristina una, e la vedi grande dietro il menu), *Aggiungi foto*, *Rinomina* con la tastiera della TV ed *Elimina album* (con un secondo OK). Gli ambienti creati da una cartella USB si modificano allo stesso modo.
- **Ogni album con la sua miniatura**: la prima foto. Gli album che avevi già la ricevono poco a poco, senza fare nulla; senza la chiavetta USB la miniatura è attenuata e la riga spiega perché.
- **Rimuovi una foto mentre la guardi**: con un album sullo schermo, il pannello ◀ offre *Rimuovi questa foto* (con un secondo OK) e *Modifica album*. Nessun file viene mai cancellato.
- **Raccolte rotanti più leggere**: le foto vengono ridotte a passi, con una pausa tra l’una e l’altra quando il rinnovo avviene in background, e la diagnostica facoltativa non ripete più gli avvisi.
- **Opere che non si aprivano**: se un ambiente ha perso le sue opere perché la raccolta è stata scaricata di nuovo, l’app le ritrova all’avvio. Eliminando i download restano le preferite e le opere usate dai tuoi ambienti, e l’app dice quante sono. Prima di eliminare un’opera che è in un album, l’app lo segnala e poi la toglie dall’album.
- **Radio per ore**: dopo qualche ora di radio, la TV poteva restare a poco a poco senza memoria fino a bloccarsi. Ora, se un frammento audio non si riesce a decodificare, viene saltato e la radio continua. Inoltre la radio non si ricollega più senza motivo quando la TV si blocca.
- **La modalità Quadro tiene meno livelli in memoria**.

### Novità della versione 1.12.0

- **Modalità Quadro come su The Frame**: l'opera diventa lo sfondo e non si muove più. Orologio, meteo, Le mie squadre e il credito dell'opera stanno davanti, ai lati o in una fascia in basso a seconda della forma dell'opera, con un inchiostro adatto al passepartout. Nasconderli o aprire un menu non sposta mai l'immagine. Gli ambienti incorniciati che avevi adottano questo stile.
- **Pareti**: nel pannello ◀, *Parete* appende il quadro su intonaco liscio, cemento, mattoni dipinti, legno, lino, carta da parati o una parete scura liscia (con *Nessuna* il passepartout riempie lo schermo). Anche la galleria può usarle.
- **OK nasconde tutto**: widget e credito, in ogni modalità. Si nascondono anche da soli dopo 10 minuti senza telecomando (*Orologio e meteo → Nascondi se inattivo*: da 5 a 60 minuti, oppure mai); qualsiasi tasto li riporta.
- **Più leggibile su foto e video**: i widget stanno su una scheda scura traslucida.
- **Nuovi menu laterali**: una scheda sospesa, la riga selezionata in una pillola chiara e, in cima al pannello ◀, titolo e autore dell'opera.

### Novità della versione 1.11.0

- **Indici di raccolte**: un sito con molte raccolte può pubblicare un *indice* (formato in [docs/coleccion.md](docs/coleccion.md)). Digita il suo indirizzo in **Ambienti → Scarica contenuti** e la TV mostra l’elenco (nome, numero di opere, orizzontale o verticale); sceglierne una la importa. Funziona già oggi con l’indice di Wallside (28 raccolte di arte dei musei di pubblico dominio).
- **Cache a rotazione per le raccolte online**: invece di salvare un’intera raccolta (circa 24 MB), si tengono solo 12 opere (6, 12 o 24, a scelta) che si rinnovano ogni giorno: le nuove sostituiscono le più vecchie. I preferiti, le opere dei tuoi album e quella mostrata non vengono mai eliminati. 12 opere occupano circa 8 MB, i 50 MB che la TV tiene liberi non vengono mai toccati e, senza rete, non succede nulla di visibile (ciò che è salvato resta). Nelle opzioni dell’indirizzo: *Rinnova ora*, *Opere salvate*, *Smetti di ruotare*. Nel pannello ◀ l’opera indica che verrà rinnovata e si può conservare (★). Se avevi salvato l’intera raccolta, scegliere la cache a rotazione chiede conferma e dice quante opere verranno eliminate.
- **Titoli lunghi**: titoli fino a 120 caratteri (prima venivano tagliati a 80), abbreviati con «…» sullo schermo. *Le mie foto* riceve i rinnovi senza riavviare una presentazione a schermo intero (incorniciata e galleria si rifanno una sola volta, dopo il rinnovo).

### Novità della versione 1.10.0

- **Scarica contenuti**: in **Ambienti → Scarica contenuti** scrivi un indirizzo web (con la tastiera sullo schermo, o una tastiera USB/Bluetooth) e la TV scarica una foto (JPG, PNG, WebP), un'animazione (WebP animato o [Lottie](https://lottiefiles.com)), un video MP4 (H.264) o un'intera **raccolta** (un piccolo file JSON, vedi [docs/coleccion.md](docs/coleccion.md)). Fonti consigliate: GitHub/jsDelivr, Internet Archive e Cloudflare R2, ma va bene qualsiasi link `https` diretto; i link di condivisione di Google Drive e Dropbox vengono convertiti dall'app (Drive non funziona con i file grandi).
- **Sicuro e annullabile**: una barra di avanzamento per ogni file e una totale, *Annulla download*, e il file viene controllato in base al suo contenuto reale prima di essere salvato: mai HTML né codice, dimensione, spazio libero sulla TV (non inizia se non c'è spazio) e che la TV sia in grado di riprodurre il video. I tuoi indirizzi vengono ricordati e tutto ciò che hai scaricato si può eliminare dal menu.
- **Ogni cosa va al suo posto**: le foto in *Arte → Le mie foto*, le animazioni in *Sfondi animati*, i video in *Ambienti → I miei video*, con autore e licenza sullo schermo.
- **Foto preferite e album**: in *I miei ambienti → Gestisci foto* segna le preferite e crea **album** che uniscono foto di una chiavetta USB e foto scaricate (quelle della USB si vedono solo con la chiavetta inserita). Un album è un ambiente come gli altri: schermo intero, *Quadro* o *Galleria*, ordine casuale, intervallo di cambio e il pannello ◀.
- **Le mie squadre**: scegli fino a 3 squadre (calcio, NBA, NFL, MLB, NHL) in *Menu → Le mie squadre* e lo schermo mostra una card con la prossima partita (stemmi, avversario, competizione, giorno e ora nel fuso orario della tua TV), il risultato in diretta mentre giocano e il risultato finale. Dati ESPN (API pubblica non ufficiale, senza chiave: può cambiare senza preavviso e, se non funziona, la card si nasconde).
- **Foto scaricate più leggere**: le foto scaricate vengono salvate ridimensionate alle dimensioni dello schermo (un'opera di museo da diversi MB scende a qualche centinaio di KB, senza perdere nulla di visibile) e quelle delle raccolte mostrano il museo nella didascalia (*Autore · Museo · tramite Fonte*, ad es. *Rembrandt · Rijksmuseum · tramite Wallside*).
- **Il pannello ◀ non rimpicciolisce più l'immagine** su alcune TV (grazie a @raby, [#11](https://github.com/dropdream/DeAmbient-Mode/pull/11)), e `tools/check-width.js` lo verifica ([#12](https://github.com/dropdream/DeAmbient-Mode/pull/12)).

### Novità della versione 1.9.0

- **◀ apre un pannello a destra** con le impostazioni di ciò che è sullo schermo: colore e spessore del passepartout, cornice, presentazione, ordine e intervallo delle tue foto e le informazioni sull'opera, con anteprima in tempo reale (Indietro annulla, OK salva). Le gallerie d'arte ora possono essere mostrate **incorniciate** con passepartout, galleria per galleria.
- **8 lingue** (italiano, francese, tedesco, giapponese, coreano e cinese si aggiungono a spagnolo e inglese) e l'app si avvia nella lingua della TV.
- **Un menu più sereno**: miniature e anteprima dello sfondo per gli ambienti, niente più testo tagliato, margini di sicurezza, *Informazioni* con i ringraziamenti.
- **Le tue foto**: ordine casuale e intervallo di cambio (da 15 s a 30 min). **Radio preferite.** Un avviso sulla luminosità più chiaro di notte.
- **Avviso di nuova versione** (una volta al giorno, non scarica mai nulla). E dalla 1.8.2: la musica non blocca più gli sfondi video e lo screensaver di Samsung resta disattivato.

### Funzioni

- **8 lingue**: Español, English, Italiano, Français, Deutsch, 日本語, 한국어 e 简体中文. L'app si avvia nella lingua della TV (in inglese se non è tra queste) e si può cambiare dal menu. Giapponese, coreano e cinese usano i caratteri della TV; se una TV non li ha, queste lingue non compaiono nell'elenco.
  La traduzione italiana è di [konqueror81](https://github.com/konqueror81); francese, tedesco, giapponese, coreano e cinese sono stati tradotti da Claude e **hanno bisogno della revisione di madrelingua**: se parli una di queste lingue e qualcosa suona strano, apri una issue o una pull request su `ambiente/js/i18n.js`.
- **Ambienti**: 16 video in loop (natura: cascata nella giungla, cascata nella nebbia, Islanda, foresta tra le nuvole, alberi nella foschia, mare calmo, cielo nuvoloso, tramonto zen, galassia, polvere di stelle; sfondi in movimento: bokeh esagonale, luci bokeh, bokeh dorato, onde di particelle, flusso di colore; e Natale), ciascuno con i crediti sullo schermo, uno sfondo animato *Aurora* e uno schermo nero *Minimal*.
  I video non sono inclusi nell'app: la TV li scarica la prima volta che è online (nel frattempo li riproduce in streaming), così il pacchetto pesa circa 1 MB ed è adatto anche alle TV più vecchie. L'elenco degli ambienti si aggiorna da questo repository, quindi i nuovi compaiono senza reinstallare. Su una TV con poco spazio, disattiva **Ambienti → Salva i video sulla TV** nel menu: i video verranno sempre riprodotti in streaming e le copie salvate vengono eliminate (circa 170 MB).
- **Gallerie d'arte e dello spazio** (senza chiave API, di pubblico dominio), mostrate per intero su uno sfondo sfocato, con titolo, artista, data e fonte sullo schermo:
  - [National Gallery of Art](https://www.nga.gov/open-access-images.html) (Washington): Paesaggi, Impressionismo, Mare e fiumi, Nature morte e fiori, Città e architettura.
  - [Cleveland Museum of Art](https://www.clevelandart.org/open-access): Xilografie di Hokusai, Dipinti in evidenza.
  - [NASA Image Library](https://images.nasa.gov): Nebulose, Galassie, La Terra dallo spazio.
  - Premi ◀ per vedere ogni opera **intera** (su uno sfondo sfocato) oppure **incorniciata** con passepartout (colore, spessore e cornice a tua scelta), con titolo, artista, data, fonte e licenza a caratteri grandi.
- **Le tue foto e i tuoi video**: crea un ambiente a partire da una qualsiasi cartella di una chiavetta USB, scegliendo quali foto e video mostrare e come:
  - *Schermo intero*: una presentazione (zoom lento sulle foto, una al minuto; ogni video viene riprodotto fino alla fine).
  - *Quadro*: un'opera alla volta, fissa al centro come sfondo, con passepartout in sei colori e, se vuoi, parete e cornice; i widget stanno davanti.
  - *Galleria*: fino a tre quadri alla parete che cambiano uno alla volta (al massimo un video in riproduzione, così le TV meno potenti restano fluide).
  In *Galleria* i quadri si dispongono nell'area libera dello schermo, lontano dall'orologio. Presentazione, passepartout, **ordine** (in ordine o casuale: rimescolato a ogni avvio dell'app e al termine di ogni giro) e **intervallo di cambio** (*Cambia ogni*: 15 s, 30 s, 1, 2, 5, 10 o 30 min; i video vengono riprodotti fino alla fine) si possono modificare in seguito da *Ambienti → I miei ambienti* (▶ sul tuo ambiente).
- **Scarica contenuti** (**Ambienti → Scarica contenuti**): foto (JPG, PNG, WebP), WebP animato, animazioni [Lottie](https://lottiefiles.com) (renderer canvas, senza immagini esterne), video MP4 (H.264, fino a 1920×1080) e raccolte (`docs/coleccion.md`) da qualsiasi link `https` diretto, con barra di avanzamento e *Annulla download*. Converte i link di condivisione di Google Drive e Dropbox, ricorda i tuoi indirizzi, verifica il tipo reale, la dimensione, lo spazio libero e che la TV possa riprodurre il video, e non salva mai codice. Le foto vanno in *Arte → Le mie foto*, le animazioni in *Sfondi animati* e i video in *I miei video*, con autore e licenza sullo schermo; si eliminano da *Scarica contenuti → Scaricati*.
- **Foto preferite e album**: *I miei ambienti → Gestisci foto* elenca le foto scaricate e quelle della tua chiavetta USB; OK segna una preferita, ▶ apre le sue opzioni. *Crea album* unisce i due tipi (le preferite sono già selezionate) e si mostra come uno qualsiasi dei tuoi ambienti; con ▶ lo modifichi.
- **Le mie squadre** (*Menu → Le mie squadre*): una card con la prossima partita di fino a 3 squadre (calcio, NBA, NFL, MLB, NHL): stemmi, avversario, competizione, giorno e ora nel fuso orario della tua TV; il risultato in diretta durante la partita e quello finale al termine. Sta nell'angolo opposto all'orologio, evita il meteo, i quadri e la didascalia dell'opera, segue l'attenuazione e si sposta come l'orologio. Dati ESPN (API pubblica non ufficiale, senza chiave; se non funziona, la card si nasconde).
- **12 stili di orologio**: Digitale 24 h, Digitale 12 h e 10 modelli analogici: Porcellana, Previsioni (anello con il meteo delle prossime 12 ore), Anello, Cronografo, Settore, Orbitale, Numeri, Contorno, Rilievo chiaro e Rilievo scuro.
- **Personalizzazione dell'orologio**: 7 caratteri, 3 dimensioni, 5 posizioni sullo schermo, 3 formati di data (estesa, breve, con numero della settimana), con la possibilità di mostrare o nascondere la data, il meteo e il brano in riproduzione. Gli stili si vedono in anteprima in tempo reale mentre scorri il menu.
- **Meteo** da [Open-Meteo](https://open-meteo.com) (senza chiave API), in 4 layout:
  - *Sotto l'orologio*: le condizioni attuali su una riga.
  - *Card · 3 giorni*: una card traslucida accanto all'orologio.
  - *Barra · 5 giorni* e *Colonna · 5 giorni*: oggi (con alba e tramonto) e i 5 giorni successivi con icone, massima/minima e probabilità di pioggia. Si trovano sempre sul lato opposto all'orologio.
  Cerca qualsiasi città con la tastiera su schermo. La previsione viene salvata, quindi compare subito all'accensione della TV.
- **Musica**:
  - Radio via internet: 12 stazioni integrate (SomaFM, Radio Paradise, Radio Swiss Jazz/Classic, lo-fi…) più una ricerca di stazioni da tutto il mondo basata su [Radio Browser](https://www.radio-browser.info).
  - **Stazioni preferite**: segna quella in ascolto, oppure una qualsiasi dell'elenco o dei risultati di ricerca (premi ▶ sulla stazione per vederne le opzioni); compariranno per prime in *Preferite*, nell'ordine che scegli. Vengono salvate sulla TV, senza bisogno di un account.
  - I tuoi MP3: riproduci qualsiasi cartella di una chiavetta USB (MP3, M4A, AAC, OGG, WAV, FLAC).
  - All'apertura dell'app riparte l'ultima scelta.
  - La musica non blocca più gli sfondi video: radio e musica da USB passano per Web Audio, e le stazioni che richiedono il lettore normale mostrano un fotogramma fisso del video (con uno zoom lento) finché suonano. L'app impedisce inoltre che compaia lo screensaver di Samsung.
- **Luminosità e attenuazione**: la luminosità si regola con ▲/▼; l'attenuazione notturna è automatica (dalle 23:00 alle 07:00 per impostazione predefinita) e scatta anche dopo 30 minuti senza usare il telecomando. Entrambe si configurano dal menu (**Attenuazione**: orario, livello, tempo di attesa e luminosità a riposo; 0% = schermo nero). Se lo schermo appare scuro al 100%, è l'attenuazione notturna: l'avviso lo dice («Luminosità 100% · notte 35%») e, premendo ancora ▲ al 100%, viene disattivata per il resto della notte.
- **Un menu più sereno**: gli ambienti hanno una miniatura e lo sfondo si vede in anteprima quando ti fermi su ciascuno (Indietro annulla); ogni voce entra nello spazio disponibile in qualsiasi lingua; le liste lunghe indicano che c'è altro sopra o sotto.
- **Avviso di nuova versione**: una volta al giorno l'app legge la versione pubblicata in questo repository e, se ce n'è una più recente, lo segnala in *Informazioni* e con un messaggio discreto (una sola volta per versione). Non scarica né esegue mai nulla: si aggiorna con Apps2Samsung o dal PC.
- **Protezione dello schermo**: l'orologio si sposta di qualche pixel ogni minuto per evitare il burn-in.

### Telecomando

| Tasto | Azione |
|---|---|
| ▶ (destra) | Apre il menu laterale |
| ◀ (sinistra) | Apre il pannello a destra: impostazioni e informazioni su ciò che è sullo schermo |
| ▲ / ▼ | Luminosità (▲ ancora al 100% di notte: disattiva l'attenuazione notturna per questa notte) |
| OK | Mostra / nasconde i widget e il credito dell'opera |
| Play/Pausa | Mette in pausa o riprende la musica |
| CH+ / CH- (o ⏭ / ⏮) | Stazione o brano successivo / precedente |
| Stop | Spegne la musica |
| Indietro | Esce dall'app |

Nel menu: ▲/▼ per spostarsi, OK o ▶ per entrare o scegliere, ◀ o il tasto Indietro per tornare indietro (su una stazione radio, ▶ ne apre le opzioni). Il menu si chiude da solo dopo 30 secondi.

### Installazione sulla TV

Ti servono una TV Samsung con Tizen sulla stessa rete del tuo PC, [Node.js](https://nodejs.org) 18+ e la CLI di [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download). Basta un normale certificato d'autore Tizen (non serve quello di Samsung). [ffmpeg](https://ffmpeg.org) è facoltativo.

1. **Scarica il codice**
   ```bash
   git clone https://github.com/dropdream/DeAmbient-Mode.git
   cd DeAmbient-Mode
   ```
   La TV scarica i video da sola. `node tools/download-videos.js` serve solo per l'anteprima sul PC.
2. **Attiva la modalità sviluppatore sulla TV**: apri *Apps*, digita `1 2 3 4 5` con il telecomando (su alcuni modelli tramite l'icona ⚙ delle impostazioni in Apps), imposta *Modalità sviluppatore* su **On**, inserisci l'indirizzo IP del tuo PC e riavvia la TV.
3. **Crea un certificato e un profilo di sicurezza** (una sola volta):
   ```bash
   tizen certificate -a ambiente -p <password> -n DeAmbient -f ambiente -- <cartella>
   tizen security-profiles add -n ambiente -a <cartella>/ambiente.p12 -p <password>
   ```
   Conserva il file `.p12` e la sua password: per aggiornare l'app in seguito serve lo stesso certificato.
4. **Installa** (Windows):
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
   ```
   Puoi anche salvare l'IP in `tools/.tv-ip`. Su macOS/Linux esegui gli stessi passaggi a mano: `sdb connect <ip>`, `tizen package -t wgt -s ambiente -- <copia di ambiente/>`, `tizen install -n DeAmbient.wgt -s <ip>:26101`, `tizen run -p AmbFrame01.Ambiente -s <ip>:26101`.

L'app compare poi nell'elenco delle app della TV con il nome **Ambiente**.

### Personalizzazione

- `ambiente/data/catalogo.js`: gli ambienti video (link di Pixabay, crediti, nomi). Le TV scaricano l'ultima versione da GitHub.
- `ambiente/js/settings.js`: città predefinita, orario notturno e tempo di inattività predefiniti (modificabili dal menu), gallerie (puoi aggiungere le tue ricerche su NASA o Cleveland), città rapide e stazioni radio.
- Tutto ciò che scegli dal menu viene salvato sulla TV.
- Anteprima sul PC: `node tools/serve.js` → http://localhost:5180 (i tasti freccia, Invio ed Esc fanno da telecomando).

### Struttura del progetto

| Percorso | Cos'è |
|---|---|
| `ambiente/` | L'app per la TV (HTML, CSS e JavaScript semplici, senza build) |
| `ambiente/js/relojes.js` | Modelli di orologio analogico (SVG) |
| `ambiente/js/musica.js` | Lettore di radio e musica da USB |
| `ambiente/js/audio-web.js` | Riproduce radio e MP3/AAC da USB tramite Web Audio, così il video di sfondo continua a girare sulle TV che lo bloccano quando suona un `<audio>` |
| `ambiente/js/fondo-quieto.js` | Soluzione di riserva quando una stazione richiede il normale `<audio>`: il video viene sostituito da un fotogramma fisso (con zoom lento) finché suona |
| `ambiente/js/pantalla.js` | Disattiva lo screensaver di Samsung mentre l'app è in primo piano (`webapis.appcommon.setScreenSaver`) |
| `ambiente/js/cuadros.js` | Quadri con passepartout (modalità quadro e galleria) |
| `ambiente/js/capa.js` | Livello dei widget davanti al quadro (ai lati o in fascia) |
| `ambiente/js/clima.js` | Card, barra e colonna del meteo |
| `ambiente/js/videos.js` · `ambiente/data/catalogo.js` | Download dei video sulla TV · elenco degli ambienti video |
| `ambiente/js/descargas.js` · `ambiente/lib/` | Scarica contenuti: conversione degli indirizzi, verifica del tipo reale, download ed elenco dei contenuti scaricati · build *light canvas* di [lottie-web](https://github.com/airbnb/lottie-web) (MIT) |
| `ambiente/js/menu.js` | Menu laterale |
| `ambiente/js/i18n.js` | Testi in 8 lingue |
| `ambiente/js/novedades.js` | Avviso di nuova versione (legge il numero di versione pubblicato) |
| `ambiente/thumbs/` | Miniature del menu (`tools/make-thumbs.js`) |
| `tools/deploy.ps1` | Crea il pacchetto, installa e avvia l'app sulla TV |
| `tools/download-videos.js` | Scarica i video di sfondo per l'anteprima sul PC |
| `ambiente/js/galerias.js` · `ambiente/data/nga.js` | Gallerie d'arte e dello spazio · elenco curato della National Gallery of Art |
| `tools/build-galleries.js` | Rigenera `nga.js` dai dati aperti della National Gallery of Art |
| `tools/serve.js` | Server per l'anteprima locale |
| `tools/screenshots.js` | Rigenera le schermate del README |
| `tools/make-thumbs.js` | Rigenera le miniature del menu |
| `tools/check-menu.js` | Verifica che il menu stia nello spazio disponibile in ogni lingua |
| `tools/probar-descargas/` | Test di *Scarica contenuti* in un browser del PC (Chromium 69): file reali, una TV simulata e i menu |
| `docs/coleccion.md` · `docs/ejemplos/` | Formato del file di raccolta · una piccola raccolta di esempio |
| `tools/check-width.js` | Verifica che la pagina resti larga 1920 px quando il pannello ◀ e il menu si aprono e si chiudono |

### Limitazioni note

- Le foto salvate nella modalità Art («Le mie foto») non sono accessibili alle app: usa una chiavetta USB.
- Spotify, YouTube Music e altri servizi di streaming non si possono riprodurre all'interno dell'app.
- Il browser della TV è Chromium 85 (Tizen 6.5), 69 (Tizen 5.5) o 56 (Tizen 4.0): le funzioni CSS/JS più recenti potrebbero non funzionare (vedi [CONTRIBUTING](CONTRIBUTING.md)).
- I video scaricati devono essere MP4 con H.264 fino a 1920×1080; i link di Google Drive spesso falliscono con i file grandi. Le animazioni Lottie vengono disegnate su un canvas, quindi quelle molto complesse possono andare sotto i 30 fps.
- Giapponese, coreano e cinese usano i caratteri installati sulla TV. Se una TV non li ha, queste lingue non compaiono nell'elenco delle lingue.

### Come contribuire

Fork e pull request sono i benvenuti: nuovi stili di orologio, ambienti, traduzioni (e correzioni alle traduzioni) e segnalazioni da altri modelli di TV. Leggi [CONTRIBUTING.md](CONTRIBUTING.md).

### Ringraziamenti

- [PatrickSt1991](https://github.com/PatrickSt1991): ha aggiunto DeAmbient Mode al catalogo della community di Apps2Samsung.
- [konqueror81](https://github.com/konqueror81): traduzione in italiano.
- [raby](https://github.com/raby): contributi al codice.

---

## Crediti

- Creato da **ECEDO** · 2026
- Video di sfondo: [Pixabay](https://pixabay.com/videos/) (Pixabay Content License, da scaricare separatamente) di [favorisxp](https://pixabay.com/users/favorisxp-7789641/), [tommyvideo](https://pixabay.com/users/tommyvideo-3092371/), [mario_krimer](https://pixabay.com/users/mario_krimer-34815979/), [amit_artios](https://pixabay.com/users/amit_artios-34265881/), [olenchic](https://pixabay.com/users/olenchic-16658974/) e [motionvision](https://pixabay.com/users/motionvision-8194567/). La pagina di ogni video è indicata in `ambiente/data/catalogo.js`.
- Arte: contenuti open access (CC0) della [National Gallery of Art](https://www.nga.gov/open-access-images.html) e del [Cleveland Museum of Art](https://www.clevelandart.org/open-access) · Spazio: [NASA Image and Video Library](https://images.nasa.gov) (la NASA non sostiene questo progetto)
- Collezioni d’arte: [Wallside](https://github.com/wallsideapp) (indice di collezioni e arte di musei di pubblico dominio)
- Meteo: [Open-Meteo](https://open-meteo.com) · Elenco delle radio: [Radio Browser](https://www.radio-browser.info) · Sport: [ESPN](https://www.espn.com) (API non ufficiale)
- Caratteri: Josefin Sans, Cormorant Garamond, Playfair Display, Quicksand, Bebas Neue, Space Mono — SIL Open Font License ([OFL.txt](ambiente/fonts/OFL.txt))

DeAmbient Mode è un progetto indipendente, non affiliato né approvato da Samsung. «Samsung», «The Frame» e «Tizen» sono marchi dei rispettivi proprietari.

Licenza del codice: [MIT](LICENSE).
