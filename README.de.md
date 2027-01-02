# DeAmbient Mode

**Ein Open-Source-Ersatz für den eingestellten Ambient-Modus von Samsung, für The Frame und andere Tizen-Fernseher.**

[English](README.md#english) · [Español](README.md#español) · [Italiano](README.it.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md)

<sub>Übersetzung von Claude. Korrekturen durch die Community sind willkommen (Pull Request oder Issue).</sub>

![Version](https://img.shields.io/badge/version-1.12.1-blue) ![Tizen](https://img.shields.io/badge/Tizen-5.5%20%7C%206.5-1428a0) ![License: MIT](https://img.shields.io/badge/license-MIT-green)

![DeAmbient Mode auf einem Samsung The Frame](docs/screenshots/home.jpg)

| | |
|---|---|
| ![Galeriewand: eigene Fotos mit weißem Passepartout gerahmt](docs/screenshots/frames-gallery.jpg) | ![Einzelnes gerahmtes Werk mit cremefarbenem Passepartout](docs/screenshots/frames-single.jpg) |
| ![Gerahmt an einer verputzten Wand: Uhr und Wetter auf der einen Seite, Meine Teams auf der anderen](docs/screenshots/frames-wall.jpg) | ![◀ Panel: Wand auswählen mit Live-Vorschau](docs/screenshots/panel-wall.jpg) |
| ![Eigenes Video mit schwarzem Passepartout gerahmt](docs/screenshots/frames-video.jpg) | ![Kunstgalerie: National Gallery of Art](docs/screenshots/gallery-art.jpg) |
| ![Weltraumgalerie: NASA](docs/screenshots/gallery-space.jpg) | ![Porzellan-Uhr](docs/screenshots/clock-porcelain.jpg) |
| ![Vorhersage-Uhr](docs/screenshots/clock-forecast.jpg) | ![Ring-Uhr](docs/screenshots/clock-ring.jpg) |
| ![Uhr „Relief dunkel“](docs/screenshots/clock-soft-dark.jpg) | ![Chronograph-Uhr](docs/screenshots/clock-chronograph.jpg) |
| ![Seitenmenü](docs/screenshots/menu.jpg) | ![Szenen nach Gruppen: Landschaften, Animierte Hintergründe, Kunst, Weltraum und Meine Szenen](docs/screenshots/menu-ambiences.jpg) |
| ![Wetterkarte mit 3-Tage-Vorhersage](docs/screenshots/weather-card.jpg) | ![Wetterleiste mit 5-Tage-Vorhersage](docs/screenshots/weather-bar.jpg) |
| ![Wetterspalte mit 5-Tage-Vorhersage](docs/screenshots/weather-column.jpg) | ![Menü für die Wetteranzeige mit Live-Vorschau](docs/screenshots/menu-weather-layout.jpg) |
| ![Gruppe Kunst](docs/screenshots/menu-art.jpg) | ![Szene erstellen: Fotos und Videos von einem USB-Stick auswählen](docs/screenshots/menu-create.jpg) |
| ![Szene erstellen: Vollbild, gerahmt oder Galeriewand](docs/screenshots/menu-frame-style.jpg) | ![Menü für den Uhrenstil mit Live-Vorschau](docs/screenshots/menu-clock-styles.jpg) |
| ![Musikmenü: Radiosuche und Sender](docs/screenshots/menu-music.jpg) | ![Menü „Dimmen“: Nachtzeitraum und Stufe sowie Dimmen bei Inaktivität](docs/screenshots/menu-dimming.jpg) |
| ![Sprachmenü: acht Sprachen, jede in ihrer eigenen Sprache](docs/screenshots/menu-language.jpg) | ![Szenen mit je einem Vorschaubild; der Hintergrund wird beim Navigieren in der Vorschau gezeigt](docs/screenshots/menu-ambience-thumbs.jpg) |
| ![◀ Panel für eine Kunstgalerie: gerahmt, Passepartout, Wand, Rahmen, Intervall und Infos zum Werk](docs/screenshots/panel-art.jpg) | ![◀ Panel: Rahmen auswählen mit Live-Vorschau](docs/screenshots/panel-frame.jpg) |
| ![◀ Panel für eigene Fotos: Passepartout, Wand, Rahmen, Reihenfolge und Intervall](docs/screenshots/panel-photos.jpg) | ![Info: Version, Danksagung und Hinweis auf neue Versionen](docs/screenshots/menu-about.jpg) |
| ![Menü „Meine Teams“: bis zu drei Teams](docs/screenshots/menu-teams.jpg) | ![Inhalte herunterladen: die Sammlungen eines Index](docs/screenshots/menu-download.jpg) |

---

DeAmbient Mode ist eine ganz normale TV-App (sie nutzt nicht den Art Mode) und verwandelt den Bildschirm in eine ruhige Ambient-Anzeige: ein Naturvideo in Endlosschleife, Uhr, Datum, Wetter und auf Wunsch Hintergrundmusik. Alles lässt sich mit der Fernbedienung steuern.

**Aktuelle Version: 1.12.1** · Version 1.12.1 wurde auf dem Samsung The Frame 43" (QN43LS03TA, 2020, Tizen 5.5) getestet.

## Neu in 1.12.1

- **Alben lassen sich bearbeiten**: Unter *Meine Szenen* zeigt OK ein Album und ▶ öffnet *Album bearbeiten*: *Fotos im Album* (OK entfernt eines oder holt es zurück, groß hinter dem Menü zu sehen), *Fotos hinzufügen*, *Umbenennen* mit der TV-Tastatur und *Album löschen* (mit einem zweiten OK). Szenen aus einem USB-Ordner lassen sich genauso bearbeiten.
- **Jedes Album mit Vorschaubild**: sein erstes Foto. Vorhandene Alben bekommen es nach und nach von selbst; ohne USB-Stick ist das Bild blass, und die Zeile sagt, warum.
- **Ein Foto entfernen, während du es siehst**: Läuft ein Album, bietet das ◀-Panel *Dieses Foto entfernen* (mit einem zweiten OK) und *Album bearbeiten*. Es wird nie eine Datei gelöscht.
- **Sanftere rotierende Sammlungen**: Fotos werden schrittweise verkleinert, bei der Erneuerung im Hintergrund mit einer Pause dazwischen, und die optionale Diagnose wiederholt keine Warnungen mehr.
- **Werke, die sich nicht öffnen ließen**: Hat eine Szene ihre Werke verloren, weil die Sammlung neu heruntergeladen wurde, findet die App sie beim Start wieder. Beim Löschen der Downloads bleiben deine Favoriten und die Werke deiner Szenen erhalten, und die App sagt, wie viele. Wird ein einzelnes Werk gelöscht, das in einem Album ist, sagt die App das vorher und nimmt es aus dem Album.
- **Stundenlang Radio**: Nach einigen Stunden Radio konnte dem TV nach und nach der Speicher ausgehen, bis er hängen blieb. Lässt sich jetzt ein Stück Audio nicht dekodieren, wird es übersprungen und das Radio spielt weiter. Außerdem verbindet sich das Radio nach einem Hänger des TV nicht mehr grundlos neu.
- **Der Modus „Gerahmt“ hält weniger Ebenen im Speicher**.

## Neu in 1.12.0

- **Modus „Gerahmt“ wie beim The Frame**: Das Werk ist jetzt der Hintergrund und bleibt an seinem Platz. Uhr, Wetter, Meine Teams und der Werknachweis liegen davor, je nach Format seitlich oder in einem Band unten, in einer zum Passepartout passenden Schriftfarbe. Ausblenden oder ein Menü öffnen verschiebt das Bild nie. Bereits angelegte gerahmte Szenen übernehmen diesen Stil.
- **Wände**: Im ◀-Panel hängt *Wand* das Bild an Glattputz, Beton, gestrichenen Ziegel, Holz, Leinen, Tapete oder eine glatte dunkle Wand (bei *Keine* füllt das Passepartout den Bildschirm). Auch die Galerie kann sie nutzen.
- **OK blendet alles aus**: Widgets und Werknachweis, in jedem Modus. Nach 10 Minuten ohne Fernbedienung verschwinden sie auch von selbst (*Uhr & Wetter → Bei Inaktivität ausblenden*: 5 bis 60 Minuten oder aus); jede Taste holt sie zurück.
- **Besser lesbar über Fotos und Videos**: Die Widgets liegen auf einer halbtransparenten dunklen Karte.
- **Neue Seitenmenüs**: eine schwebende Karte, die ausgewählte Zeile hell hinterlegt und oben im ◀-Panel Titel und Künstler des Werks.

## Neu in 1.11.0

- **Sammlungs-Indizes**: Eine Website mit vielen Sammlungen kann einen *Index* veröffentlichen (Format in [docs/coleccion.md](docs/coleccion.md)). Gib seine Adresse unter **Ambiente → Inhalte herunterladen** ein, und der TV zeigt die Liste (Name, Anzahl der Werke, Quer- oder Hochformat); wähle eine aus, und sie wird importiert. Das funktioniert heute mit dem Index von Wallside (28 Sammlungen gemeinfreier Museumskunst).
- **Rotierender Cache für Online-Sammlungen**: Statt eine ganze Sammlung zu speichern (etwa 24 MB), bleiben nur 12 Werke (6, 12 oder 24, nach Wahl), die täglich erneuert werden: Neue Werke ersetzen die ältesten. Favoriten, Werke aus Alben und das gerade angezeigte werden nie gelöscht. 12 Werke belegen etwa 8 MB, die 50 MB, die der TV frei hält, bleiben unangetastet, und ohne Netz passiert nichts Sichtbares (Gespeichertes bleibt). In den Optionen der Adresse: *Jetzt erneuern*, *Gespeicherte Werke*, *Rotation beenden*. Im ◀-Panel sagt das Werk, dass es erneuert wird, und lässt sich behalten (★). Hast du die ganze Sammlung gespeichert, fragt die Auswahl des rotierenden Caches nach einer Bestätigung und nennt, wie viele Werke gelöscht werden.
- **Lange Titel**: Titel bis 120 Zeichen (vorher bei 80 abgeschnitten), auf dem Bildschirm mit „…“ gekürzt. *Meine Fotos* übernimmt Erneuerungen, ohne eine Vollbild-Diashow neu zu starten (gerahmt und Galerie werden nach der Erneuerung einmal neu aufgebaut).

## Neu in 1.10.0

- **Inhalte herunterladen**: Gib unter **Szenen → Inhalte herunterladen** eine Webadresse ein (mit der Bildschirmtastatur oder einer USB-/Bluetooth-Tastatur), und der Fernseher lädt ein Foto (JPG, PNG, WebP), eine Animation (animiertes WebP oder [Lottie](https://lottiefiles.com)), ein MP4-Video (H.264) oder eine ganze **Sammlung** herunter (eine kleine JSON-Datei, siehe [docs/coleccion.md](docs/coleccion.md)). Empfohlene Quellen: GitHub/jsDelivr, Internet Archive und Cloudflare R2, aber jeder direkte `https`-Link funktioniert; Freigabelinks von Google Drive und Dropbox wandelt die App um (Drive scheitert bei großen Dateien).
- **Sicher und abbrechbar**: ein Fortschrittsbalken pro Datei und insgesamt, *Abbrechen*, und die Datei wird vor dem Speichern anhand ihres tatsächlichen Inhalts geprüft: nie HTML oder Code, Größe, freier Speicher auf dem Fernseher (ohne genug Platz startet nichts) und ob der Fernseher das Video abspielen kann. Deine Adressen werden gemerkt, und alles Heruntergeladene lässt sich im Menü löschen.
- **Alles landet am richtigen Ort**: Fotos unter *Kunst → Meine Fotos*, Animationen unter *Animierte Hintergründe*, Videos unter *Szenen → Meine Videos*, jeweils mit Urheber und Lizenz auf dem Bildschirm.
- **Lieblingsfotos und Alben**: Unter *Meine Szenen → Fotos verwalten* markierst du Favoriten und erstellst **Alben**, die Fotos von einem USB-Stick mit heruntergeladenen kombinieren (die vom USB-Stick erscheinen nur, solange er steckt). Ein Album ist eine Szene wie jede andere: Vollbild, gerahmt oder Galeriewand, zufällige Reihenfolge, Wechselintervall und das ◀-Panel.
- **Meine Teams**: Wähle bis zu 3 Teams (Fußball, NBA, NFL, MLB, NHL) unter *Menü → Meine Teams*, und der Bildschirm zeigt eine Karte mit dem nächsten Spiel (Wappen, Gegner, Wettbewerb, Tag und Uhrzeit in der Zeitzone deines Fernsehers), während des Spiels das Live-Ergebnis und danach den Endstand. Daten von ESPN (inoffizielle öffentliche API, ohne Schlüssel: sie kann sich ohne Vorankündigung ändern, und bei einem Fehler blendet sich die Karte aus).
- **Schlankere heruntergeladene Fotos**: Heruntergeladene Fotos werden auf Bildschirmgröße verkleinert gespeichert (ein Museumswerk mit mehreren MB wird zu einigen hundert KB, ohne sichtbaren Verlust), und die aus Sammlungen zeigen das Museum im Werknachweis (*Künstler · Museum · via Quelle*, z. B. *Rembrandt · Rijksmuseum · via Wallside*).
- **Das ◀-Panel verkleinert das Bild auf manchen Fernsehern nicht mehr** (Dank an @raby, [#11](https://github.com/dropdream/DeAmbient-Mode/pull/11)), und `tools/check-width.js` prüft das ([#12](https://github.com/dropdream/DeAmbient-Mode/pull/12)).

## Neu in 1.9.0

- **◀ öffnet rechts ein Panel** zu dem, was gerade auf dem Bildschirm zu sehen ist: Farbe und Breite des Passepartouts, Rahmen, Darstellung, Reihenfolge und Intervall deiner Fotos sowie die Infos zum Werk, jeweils mit Live-Vorschau (Zurück macht die Änderung rückgängig, OK speichert sie). Kunstgalerien lassen sich jetzt, Galerie für Galerie, auch **gerahmt** mit Passepartout anzeigen.
- **8 Sprachen** (Italienisch, Französisch, Deutsch, Japanisch, Koreanisch und Chinesisch kommen zu Spanisch und Englisch hinzu); die App startet in der Sprache des Fernsehers.
- **Ein ruhigeres Menü**: Vorschaubilder und Hintergrundvorschau für die Szenen, nichts wird abgeschnitten, Sicherheitsränder, *Info* mit Danksagung.
- **Deine eigenen Fotos**: zufällige Reihenfolge und Wechselintervall (15 s bis 30 min). **Lieblingssender im Radio.** Ein verständlicherer Helligkeitshinweis bei Nacht.
- **Hinweis auf neue Versionen** (einmal am Tag, lädt nie etwas herunter). Außerdem seit 1.8.2: Musik friert Videohintergründe nicht mehr ein, und der Samsung-Bildschirmschoner bleibt aus.

## Funktionen

- **8 Sprachen**: Español, English, Italiano, Français, Deutsch, 日本語, 한국어 und 简体中文. Die App startet in der Sprache des Fernsehers (Englisch, falls diese nicht dabei ist); im Menü lässt sie sich ändern. Japanisch, Koreanisch und Chinesisch nutzen die Schriften des Fernsehers selbst; hat ein Gerät keine dafür, werden diese Sprachen in der Liste ausgeblendet.
  Die italienische Übersetzung stammt von [konqueror81](https://github.com/konqueror81); Französisch, Deutsch, Japanisch, Koreanisch und Chinesisch hat Claude übersetzt, sie **müssen von Muttersprachlern überprüft werden**: Wenn du eine dieser Sprachen sprichst und dir etwas komisch vorkommt, öffne bitte ein Issue oder einen Pull Request für `ambiente/js/i18n.js`.
- **Szenen**: 16 Videos in Endlosschleife (Natur: Wasserfall im Dschungel, Wasserfall im Nebel, Island, Nebelwald, Bäume im Dunst, Ruhiges Meer, Wolkenhimmel, Zen-Sonnenuntergang, Galaxie, Sternenstaub; animierte Hintergründe: Sechseck-Bokeh, Bokeh-Lichter, Goldenes Bokeh, Partikelwellen, Farbfluss; und Weihnachten), jeweils mit Quellenangabe auf dem Bildschirm, dazu ein animierter Hintergrund *Aurora* und ein schwarzer Bildschirm *Minimal*.
  Die Videos sind nicht in der App enthalten: Der Fernseher lädt sie herunter, sobald er zum ersten Mal online ist (bis dahin werden sie gestreamt). So ist das Paket nur etwa 1 MB groß und läuft auch auf älteren Geräten. Die Liste der Szenen wird aus diesem Repository aktualisiert, neue erscheinen also ohne Neuinstallation. Hat ein Fernseher wenig Speicher, schalte im Menü **Szenen → Videos auf dem TV speichern** aus: Die Videos werden dann immer gestreamt und die gespeicherten Kopien gelöscht (etwa 170 MB).
- **Kunst- und Weltraumgalerien** (kein API-Schlüssel, gemeinfrei): Jedes Werk wird vollständig vor einem unscharfen Hintergrund gezeigt, mit Titel, Künstler, Datum und Quelle auf dem Bildschirm:
  - [National Gallery of Art](https://www.nga.gov/open-access-images.html) (Washington): Landschaften, Impressionismus, Meer und Flüsse, Stillleben und Blumen, Städte und Architektur.
  - [Cleveland Museum of Art](https://www.clevelandart.org/open-access): Hokusai-Holzschnitte, Ausgewählte Gemälde.
  - [NASA Image Library](https://images.nasa.gov): Nebel, Galaxien, Die Erde aus dem All.
  - Mit ◀ siehst du jedes Werk **vollständig** (vor einem unscharfen Hintergrund) oder **gerahmt** mit Passepartout (Farbe, Breite und Rahmen nach deinem Geschmack) sowie Titel, Künstler, Datum, Quelle und Lizenz in großer Schrift.
- **Eigene Fotos und Videos**: Erstelle eine Szene aus einem beliebigen Ordner auf einem USB-Stick und wähle aus, welche Fotos und Videos gezeigt werden und wie:
  - *Vollbild*: eine Diashow (langsamer Zoom bei Fotos, eines pro Minute; jedes Video läuft bis zum Ende).
  - *Gerahmt*: jeweils ein Werk, fest in der Mitte als Hintergrund, mit Passepartout in sechs Farben und auf Wunsch Wand und Rahmen; die Widgets liegen davor.
  - *Galerie*: bis zu drei gerahmte Werke, die jeweils einzeln wechseln (höchstens ein Video gleichzeitig, damit auch langsamere Fernseher flüssig bleiben).
  In der *Galerie* sitzen die Rahmen im freien Bereich des Bildschirms, abseits der Uhr. Darstellung, Passepartout, **Reihenfolge** (nacheinander oder zufällig: bei jedem Start der App und nach jedem Durchlauf neu gemischt) und **Wechselintervall** (15 s, 30 s, 1, 2, 5, 10 oder 30 min; Videos laufen bis zum Ende) lassen sich später ändern unter *Szenen → Meine Szenen* (▶ auf deiner Szene).
- **Inhalte herunterladen** (**Szenen → Inhalte herunterladen**): Fotos (JPG, PNG, WebP), animiertes WebP, [Lottie](https://lottiefiles.com)-Animationen (Canvas-Renderer, keine externen Bilder), MP4-Videos (H.264, bis 1920×1080) und Sammlungen (`docs/coleccion.md`) von jedem direkten `https`-Link, mit Fortschrittsbalken und *Abbrechen*. Die App wandelt Freigabelinks von Google Drive und Dropbox um, merkt sich deine Adressen, prüft den tatsächlichen Typ, die Größe, den freien Speicher und ob der Fernseher das Video abspielen kann, und speichert niemals Code. Fotos landen unter *Kunst → Meine Fotos*, Animationen unter *Animierte Hintergründe* und Videos unter *Meine Videos*, mit Urheber und Lizenz auf dem Bildschirm; gelöscht wird unter *Inhalte herunterladen → Heruntergeladen*.
- **Lieblingsfotos und Alben**: *Meine Szenen → Fotos verwalten* listet die heruntergeladenen Fotos und die auf deinem USB-Stick; mit OK markierst du einen Favoriten, ▶ öffnet seine Optionen. *Album erstellen* mischt beide Arten (deine Favoriten sind schon ausgewählt) und zeigt sie wie jede deiner Szenen; mit ▶ bearbeitest du es.
- **Meine Teams** (*Menü → Meine Teams*): eine Karte mit dem nächsten Spiel von bis zu 3 Teams (Fußball, NBA, NFL, MLB, NHL): Wappen, Gegner, Wettbewerb, Tag und Uhrzeit in der Zeitzone deines Fernsehers; das Live-Ergebnis während des Spiels und danach der Endstand. Sie sitzt in der Ecke gegenüber der Uhr, weicht dem Wetter, den gerahmten Bildern und dem Werknachweis aus, wird beim Dimmen mit abgedunkelt und wandert wie die Uhr. Daten von ESPN (inoffizielle öffentliche API, ohne Schlüssel; bei einem Fehler blendet sich die Karte aus).
- **12 Uhrenstile**: Digital 24 h, Digital 12 h und 10 analoge Designs: Porzellan, Vorhersage (Ring mit dem Wetter der nächsten 12 Stunden), Ring, Chronograph, Sektor, Orbital, Ziffern, Kontur, Relief hell und Relief dunkel.
- **Uhr anpassen**: 7 Schriftarten, 3 Größen, 5 Positionen auf dem Bildschirm, 3 Datumsformate (lang, kurz, mit Kalenderwoche); Datum, Wetter und den laufenden Titel kannst du ein- oder ausblenden. Die Stile zeigen beim Durchblättern im Menü eine Live-Vorschau.
- **Wetter** von [Open-Meteo](https://open-meteo.com) (kein API-Schlüssel), in 4 Anzeigen:
  - *Unter der Uhr*: das aktuelle Wetter in einer Zeile.
  - *Karte · 3 Tage*: eine durchscheinende Karte neben der Uhr.
  - *Leiste · 5 Tage* und *Spalte · 5 Tage*: heute (mit Sonnenauf- und -untergang) und die nächsten 5 Tage mit Symbolen, Höchst- und Tiefstwerten und Regenwahrscheinlichkeit. Sie erscheinen immer auf der Seite gegenüber der Uhr.
  Suche eine beliebige Stadt mit der Bildschirmtastatur. Die Vorhersage wird gespeichert und erscheint sofort, wenn der Fernseher eingeschaltet wird.
- **Musik**:
  - Internetradio: 12 integrierte Sender (SomaFM, Radio Paradise, Radio Swiss Jazz/Classic, Lo-Fi …) sowie eine weltweite Sendersuche mit [Radio Browser](https://www.radio-browser.info).
  - **Lieblingssender**: Markiere den laufenden Sender oder beliebige Sender aus der Liste oder den Suchergebnissen (drücke dafür ▶ darauf, um die Optionen zu öffnen); sie erscheinen dann ganz oben unter *Favoriten*, in der von dir gewählten Reihenfolge. Sie werden auf dem Fernseher gespeichert, ein Konto ist nicht nötig.
  - Deine MP3-Dateien: Spiele einen beliebigen Ordner von einem USB-Stick ab (MP3, M4A, AAC, OGG, WAV, FLAC).
  - Die zuletzt gewählte Musik läuft beim Öffnen der App weiter.
  - Musik friert Videohintergründe nicht mehr ein: Radio und USB-Musik laufen über Web Audio, und Sender, die den normalen Player brauchen, zeigen währenddessen ein Standbild des Videos (mit langsamem Zoom). Außerdem verhindert die App, dass der Samsung-Bildschirmschoner erscheint.
- **Helligkeit und Dimmen**: Einstellen mit ▲/▼, automatisches Dimmen bei Nacht (standardmäßig 23:00–07:00 Uhr) und Dimmen nach 30 Minuten ohne Nutzung der Fernbedienung. Beides lässt sich im Menü einstellen (**Dimmen**: Zeitraum, Stufe, Verzögerung und Helligkeit bei Inaktivität; 0 % = schwarzer Bildschirm). Wirkt der Bildschirm bei 100 % dunkel, liegt das am nächtlichen Dimmen: Der Hinweis sagt es („Helligkeit 100 % · Nacht 35 %“), und ein erneutes Drücken von ▲ bei 100 % schaltet es für den Rest der Nacht aus.
- **Ein ruhigeres Menü**: Szenen haben ein Vorschaubild, und der Hintergrund wird in der Vorschau gezeigt, sobald du auf einer Szene verweilst (Zurück macht es rückgängig); jede Beschriftung passt in jeder Sprache; bei langen Listen wird angezeigt, dass es oben oder unten weitergeht.
- **Hinweis auf neue Versionen**: Einmal am Tag liest die App die in diesem Repository veröffentlichte Version und weist, falls es eine neuere gibt, unter *Info* und mit einer dezenten Meldung darauf hin (nur einmal pro Version). Sie lädt nie etwas herunter und führt nichts aus: Aktualisiert wird über Apps2Samsung oder vom PC aus.
- **Einbrennschutz**: Die Uhr verschiebt sich jede Minute um ein paar Pixel.

## Fernbedienung

| Taste | Aktion |
|---|---|
| ▶ (rechts) | Seitenmenü öffnen |
| ◀ (links) | Panel rechts öffnen: Einstellungen und Infos zu dem, was auf dem Bildschirm zu sehen ist |
| ▲ / ▼ | Helligkeit (nachts ▲ bei 100 % erneut drücken: nächtliches Dimmen für heute Nacht ausschalten) |
| OK | Widgets und Werknachweis ein- oder ausblenden |
| Play/Pause | Musik pausieren oder fortsetzen |
| CH+ / CH- (oder ⏭ / ⏮) | Nächster / vorheriger Sender oder Titel |
| Stop | Musik ausschalten |
| Zurück | App beenden |

Im Menü: ▲/▼ zum Navigieren, OK oder ▶ zum Öffnen oder Auswählen, ◀ oder Zurück zum Zurückgehen (bei einem Radiosender öffnet ▶ dessen Optionen). Das Menü schließt sich nach 30 Sekunden von selbst.

## Auf dem Fernseher installieren

Du brauchst einen Samsung-Fernseher mit Tizen im selben Netzwerk wie dein PC, [Node.js](https://nodejs.org) 18+ und die CLI von [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download). Ein gewöhnliches Tizen-Autorenzertifikat genügt (ein Samsung-Zertifikat ist nicht nötig). [ffmpeg](https://ffmpeg.org) ist optional.

1. **Code herunterladen**
   ```bash
   git clone https://github.com/dropdream/DeAmbient-Mode.git
   cd DeAmbient-Mode
   ```
   Der Fernseher lädt die Videos selbst herunter. `node tools/download-videos.js` brauchst du nur für die Vorschau auf dem PC.
2. **Entwicklermodus am Fernseher aktivieren**: Öffne *Apps*, gib mit der Fernbedienung `1 2 3 4 5` ein (bei manchen Modellen über das ⚙-Symbol in Apps), stelle *Entwicklermodus* auf **Ein**, gib die IP-Adresse deines PCs ein und starte den Fernseher neu.
3. **Zertifikat und Sicherheitsprofil erstellen** (einmalig):
   ```bash
   tizen certificate -a ambiente -p <password> -n DeAmbient -f ambiente -- <folder>
   tizen security-profiles add -n ambiente -a <folder>/ambiente.p12 -p <password>
   ```
   Bewahre die `.p12`-Datei und ihr Passwort gut auf: Für spätere Updates der App brauchst du dasselbe Zertifikat.
4. **Installieren** (Windows):
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
   ```
   Du kannst die IP-Adresse auch in `tools/.tv-ip` speichern. Unter macOS/Linux führst du dieselben Schritte von Hand aus: `sdb connect <ip>`, `tizen package -t wgt -s ambiente -- <copy of ambiente/>`, `tizen install -n DeAmbient.wgt -s <ip>:26101`, `tizen run -p AmbFrame01.Ambiente -s <ip>:26101`.

Die App erscheint anschließend in der App-Liste des Fernsehers als **Ambiente**.

## Anpassen

- `ambiente/data/catalogo.js`: die Video-Szenen (Pixabay-Links, Quellenangaben, Namen). Die Fernseher holen sich die neueste Version von GitHub.
- `ambiente/js/settings.js`: Standardstadt, standardmäßige Nachtzeiten und Inaktivitäts-Timeout (im Menü änderbar), Galerien (hier kannst du eigene NASA- oder Cleveland-Suchen hinzufügen), Schnellauswahl-Städte und Radiosender.
- Alles, was du im Menü wählst, wird auf dem Fernseher gespeichert.
- Vorschau auf dem PC: `node tools/serve.js` → http://localhost:5180 (Pfeiltasten, Enter und Esc ersetzen die Fernbedienung).

## Projektstruktur

| Pfad | Was es ist |
|---|---|
| `ambiente/` | Die TV-App (reines HTML, CSS und JavaScript, ohne Build-Schritt) |
| `ambiente/js/relojes.js` | Designs der analogen Uhren (SVG) |
| `ambiente/js/musica.js` | Player für Radio und USB-Musik |
| `ambiente/js/audio-web.js` | Spielt Radio und USB-MP3/AAC über Web Audio ab, damit das Hintergrundvideo auf Fernsehern weiterläuft, die es beim Abspielen eines `<audio>` einfrieren |
| `ambiente/js/fondo-quieto.js` | Ausweichlösung, wenn ein Sender das normale `<audio>` braucht: Das Video wird währenddessen durch ein Standbild (mit langsamem Zoom) ersetzt |
| `ambiente/js/pantalla.js` | Schaltet den Samsung-Bildschirmschoner aus, solange die App im Vordergrund ist (`webapis.appcommon.setScreenSaver`) |
| `ambiente/js/cuadros.js` | Gerahmte Werke mit Passepartout (Modi Gerahmt und Galerie) |
| `ambiente/js/capa.js` | Widget-Ebene vor dem gerahmten Werk (seitlich oder als Band) |
| `ambiente/js/clima.js` | Wetterkarte, -leiste und -spalte |
| `ambiente/js/videos.js` · `ambiente/data/catalogo.js` | Video-Downloads auf dem Fernseher · Liste der Video-Szenen |
| `ambiente/js/descargas.js` · `ambiente/lib/` | Inhalte herunterladen: Adressumwandlung, Prüfung des tatsächlichen Typs, Download und Liste des Heruntergeladenen · [lottie-web](https://github.com/airbnb/lottie-web) *light canvas*-Build (MIT) |
| `ambiente/js/menu.js` | Seitenmenü |
| `ambiente/js/i18n.js` | Texte in 8 Sprachen |
| `ambiente/js/novedades.js` | Hinweis auf neue Versionen (liest die veröffentlichte Versionsnummer) |
| `ambiente/thumbs/` | Vorschaubilder für das Menü (`tools/make-thumbs.js`) |
| `tools/deploy.ps1` | Paketieren, Installieren und Starten auf dem Fernseher |
| `tools/download-videos.js` | Lädt die Hintergrundvideos für die Vorschau auf dem PC herunter |
| `ambiente/js/galerias.js` · `ambiente/data/nga.js` | Kunst- und Weltraumgalerien · kuratierte Liste der National Gallery of Art |
| `tools/build-galleries.js` | Erzeugt `nga.js` aus den offenen Daten der National Gallery of Art neu |
| `tools/serve.js` | Lokaler Vorschau-Server |
| `tools/screenshots.js` | Erzeugt die Screenshots im README neu |
| `tools/make-thumbs.js` | Erzeugt die Menü-Vorschaubilder neu |
| `tools/check-menu.js` | Prüft, ob das Menü in jeder Sprache passt |
| `tools/probar-descargas/` | Tests von *Inhalte herunterladen* in einem PC-Browser (Chromium 69): echte Dateien, ein simulierter Fernseher und die Menüs |
| `docs/coleccion.md` · `docs/ejemplos/` | Format der Sammlungsdatei · eine kleine Beispielsammlung |
| `tools/check-width.js` | Prüft, ob die Seite beim Öffnen und Schließen des ◀-Panels und des Menüs 1920 px breit bleibt |

## Bekannte Einschränkungen

- Im Art Mode gespeicherte Fotos („Meine Fotos“) sind für Apps nicht zugänglich; nutze einen USB-Stick.
- Spotify, YouTube Music und andere Streaming-Dienste lassen sich nicht in der App abspielen.
- Der Browser des Fernsehers ist Chromium 85 (Tizen 6.5), 69 (Tizen 5.5) oder 56 (Tizen 4.0): Neue CSS-/JS-Funktionen laufen möglicherweise nicht (siehe [CONTRIBUTING](CONTRIBUTING.md)).
- Heruntergeladene Videos müssen MP4 mit H.264 bis 1920×1080 sein; Google-Drive-Links scheitern oft bei großen Dateien. Lottie-Animationen werden auf einem Canvas gezeichnet, sehr komplexe können daher unter 30 fps laufen.
- Japanisch, Koreanisch und Chinesisch nutzen die auf dem Fernseher installierten Schriften. Hat ein Gerät keine, erscheinen diese Sprachen nicht in der Sprachliste.

## Mitmachen

Forks und Pull Requests sind willkommen: neue Uhrenstile, Szenen, Übersetzungen (und Korrekturen daran) sowie Rückmeldungen von anderen Fernsehmodellen. Siehe [CONTRIBUTING.md](CONTRIBUTING.md).

## Danksagung

- [PatrickSt1991](https://github.com/PatrickSt1991): hat DeAmbient Mode zum Community-Katalog von Apps2Samsung hinzugefügt.
- [konqueror81](https://github.com/konqueror81): italienische Übersetzung.
- [raby](https://github.com/raby): Beiträge zum Code.

---

## Credits

- Entwickelt von **ECEDO** · 2026
- Hintergrundvideos: [Pixabay](https://pixabay.com/videos/) (Pixabay Content License, werden separat heruntergeladen) von [favorisxp](https://pixabay.com/users/favorisxp-7789641/), [tommyvideo](https://pixabay.com/users/tommyvideo-3092371/), [mario_krimer](https://pixabay.com/users/mario_krimer-34815979/), [amit_artios](https://pixabay.com/users/amit_artios-34265881/), [olenchic](https://pixabay.com/users/olenchic-16658974/) und [motionvision](https://pixabay.com/users/motionvision-8194567/). Die Seite jedes Videos steht in `ambiente/data/catalogo.js`.
- Kunst: Open Access (CC0) der [National Gallery of Art](https://www.nga.gov/open-access-images.html) und des [Cleveland Museum of Art](https://www.clevelandart.org/open-access) · Weltraum: [NASA Image and Video Library](https://images.nasa.gov) (die NASA unterstützt dieses Projekt nicht)
- Kunstsammlungen: [Wallside](https://github.com/wallsideapp) (Sammlungsindex und gemeinfreie Museumskunst)
- Wetter: [Open-Meteo](https://open-meteo.com) · Radioverzeichnis: [Radio Browser](https://www.radio-browser.info) · Sport: [ESPN](https://www.espn.com) (inoffizielle API)
- Schriften: Josefin Sans, Cormorant Garamond, Playfair Display, Quicksand, Bebas Neue, Space Mono — SIL Open Font License ([OFL.txt](ambiente/fonts/OFL.txt))

DeAmbient Mode ist ein unabhängiges Projekt, weder mit Samsung verbunden noch von Samsung unterstützt. „Samsung“, „The Frame“ und „Tizen“ sind Marken ihrer jeweiligen Inhaber.

Lizenz des Codes: [MIT](LICENSE).
