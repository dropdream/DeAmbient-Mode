# DeAmbient Mode

**Une alternative open source au mode Ambiance de Samsung, abandonné par la marque, pour The Frame et d’autres TV Tizen.**

[English](README.md#english) · [Español](README.md#español) · [Italiano](README.it.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md)

<sub>Cette traduction a été réalisée par Claude. Une relecture par la communauté est la bienvenue : n’hésitez pas à proposer vos corrections par pull request ou par issue.</sub>

![Version](https://img.shields.io/badge/version-1.12.1-blue) ![Tizen](https://img.shields.io/badge/Tizen-5.5%20%7C%206.5-1428a0) ![License: MIT](https://img.shields.io/badge/license-MIT-green)

![DeAmbient Mode sur un Samsung The Frame](docs/screenshots/home.jpg)

| | |
|---|---|
| ![Mur de galerie : vos propres photos encadrées avec un passe-partout blanc](docs/screenshots/frames-gallery.jpg) | ![Une seule œuvre encadrée avec un passe-partout crème](docs/screenshots/frames-single.jpg) |
| ![Mode Tableau sur un mur en plâtre : horloge et météo d’un côté, Mes équipes de l’autre](docs/screenshots/frames-wall.jpg) | ![Panneau ◀ : choix du mur avec aperçu en direct](docs/screenshots/panel-wall.jpg) |
| ![Votre propre vidéo encadrée avec un passe-partout noir](docs/screenshots/frames-video.jpg) | ![Galerie d’art : National Gallery of Art](docs/screenshots/gallery-art.jpg) |
| ![Galerie de l’espace : NASA](docs/screenshots/gallery-space.jpg) | ![Horloge Porcelaine](docs/screenshots/clock-porcelain.jpg) |
| ![Horloge Prévisions](docs/screenshots/clock-forecast.jpg) | ![Horloge Anneau](docs/screenshots/clock-ring.jpg) |
| ![Horloge Relief sombre](docs/screenshots/clock-soft-dark.jpg) | ![Horloge Chronographe](docs/screenshots/clock-chronograph.jpg) |
| ![Menu latéral](docs/screenshots/menu.jpg) | ![Ambiances regroupées : paysages, fonds animés, art, espace et les vôtres](docs/screenshots/menu-ambiences.jpg) |
| ![Carte météo avec prévisions sur 3 jours](docs/screenshots/weather-card.jpg) | ![Barre météo avec prévisions sur 5 jours](docs/screenshots/weather-bar.jpg) |
| ![Colonne météo avec prévisions sur 5 jours](docs/screenshots/weather-column.jpg) | ![Menu de l’affichage météo avec aperçu en direct](docs/screenshots/menu-weather-layout.jpg) |
| ![Groupe Art](docs/screenshots/menu-art.jpg) | ![Créer une ambiance : choisir des photos et des vidéos sur une clé USB](docs/screenshots/menu-create.jpg) |
| ![Créer une ambiance : plein écran, tableau ou galerie](docs/screenshots/menu-frame-style.jpg) | ![Menu du type d’horloge avec aperçu en direct](docs/screenshots/menu-clock-styles.jpg) |
| ![Menu Musique : recherche de radios et stations](docs/screenshots/menu-music.jpg) | ![Menu Atténuation : horaire et niveau de nuit, atténuation au repos](docs/screenshots/menu-dimming.jpg) |
| ![Menu Langue : huit langues, chacune dans sa propre langue](docs/screenshots/menu-language.jpg) | ![Ambiances avec une miniature chacune ; le fond s’affiche en aperçu au fil de la sélection](docs/screenshots/menu-ambience-thumbs.jpg) |
| ![Panneau ◀ d’une galerie d’art : encadrement, passe-partout, mur, cadre, intervalle et informations sur l’œuvre](docs/screenshots/panel-art.jpg) | ![Panneau ◀ : choix du cadre avec aperçu en direct](docs/screenshots/panel-frame.jpg) |
| ![Panneau ◀ pour vos propres photos : passe-partout, mur, cadre, ordre et intervalle](docs/screenshots/panel-photos.jpg) | ![À propos : version, crédits et avis de nouvelle version](docs/screenshots/menu-about.jpg) |
| ![Menu Mes équipes : jusqu’à trois équipes](docs/screenshots/menu-teams.jpg) | ![Télécharger du contenu : les collections d’un index](docs/screenshots/menu-download.jpg) |

---

DeAmbient Mode est une application TV classique (elle n’utilise pas le mode Art) qui transforme l’écran en un décor apaisant : une vidéo de nature en boucle, l’heure, la date, la météo et, si vous le souhaitez, de la musique en fond sonore. Tout se commande avec la télécommande de la TV.

**Version actuelle : 1.12.1** · La version 1.12.1 a été testée sur Samsung The Frame 43" (QN43LS03TA, 2020, Tizen 5.5).

### Nouveautés de la version 1.12.1

- **Albums modifiables** : dans *Mes ambiances*, OK affiche un album et ▶ ouvre *Modifier l’album* : *Photos de l’album* (OK en retire ou en remet une, affichée en grand derrière le menu), *Ajouter des photos*, *Renommer* avec le clavier de la TV et *Supprimer l’album* (avec un second OK). Les ambiances créées depuis un dossier USB se modifient de la même façon.
- **Chaque album a sa vignette** : sa première photo. Les albums existants la reçoivent petit à petit, sans rien faire ; sans la clé USB, la vignette est estompée et la ligne explique pourquoi.
- **Retirer une photo pendant que vous la regardez** : avec un album à l’écran, le panneau ◀ propose *Retirer cette photo* (avec un second OK) et *Modifier l’album*. Aucun fichier n’est jamais supprimé.
- **Collections tournantes plus douces** : les photos sont réduites par étapes, avec une pause entre deux quand le renouvellement se fait en arrière-plan, et le diagnostic facultatif ne répète plus les avertissements.
- **Œuvres qui ne s’ouvraient plus** : si une ambiance a perdu ses œuvres parce que la collection a été retéléchargée, l’application les retrouve au démarrage. La suppression des téléchargements garde désormais vos favoris et les œuvres de vos ambiances, et en indique le nombre. Avant de supprimer une œuvre qui est dans un album, l’application le signale, puis la retire de l’album.
- **La radio pendant des heures** : après quelques heures de radio, la TV pouvait manquer peu à peu de mémoire jusqu’à se bloquer. Désormais, si un fragment audio ne peut pas être décodé, il est sauté et la radio continue. La radio ne se reconnecte plus non plus sans raison quand la TV se bloque.
- **Le mode Tableau garde moins de couches en mémoire**.

### Nouveautés de la version 1.12.0

- **Mode Tableau comme sur The Frame** : l’œuvre devient le fond et ne bouge plus. L’horloge, la météo, Mes équipes et le crédit de l’œuvre s’affichent par-dessus, sur les côtés ou dans un bandeau en bas selon le format de l’œuvre, avec une encre adaptée au passe-partout. Les masquer ou ouvrir un menu ne déplace jamais l’image. Vos ambiances encadrées existantes adoptent ce style.
- **Murs** : dans le panneau ◀, *Mur* accroche le tableau sur du plâtre lisse, du béton, de la brique peinte, du bois, du lin, du papier peint ou un mur sombre uni (avec *Aucun*, le passe-partout remplit l’écran). La galerie peut aussi les utiliser.
- **OK masque tout** : widgets et crédit, dans tous les modes. Ils se masquent aussi seuls après 10 minutes sans télécommande (*Horloge et météo → Masquer si inactif* : de 5 à 60 minutes, ou désactivé) ; n’importe quelle touche les fait revenir.
- **Plus lisible sur les photos et les vidéos** : les widgets reposent sur une carte sombre translucide.
- **Nouveaux menus latéraux** : une carte flottante, la ligne sélectionnée sur une pastille claire et, en haut du panneau ◀, le titre et l’auteur de l’œuvre.

### Nouveautés de la version 1.11.0

- **Index de collections** : un site qui propose beaucoup de collections peut publier un *index* (format dans [docs/coleccion.md](docs/coleccion.md)). Saisissez son adresse dans **Ambiances → Télécharger du contenu** et la TV affiche la liste (nom, nombre d’œuvres, horizontal ou vertical) ; choisissez-en une et elle est importée. Cela fonctionne dès aujourd’hui avec l’index de Wallside (28 collections d’art de musées du domaine public).
- **Cache tournant pour les collections en ligne** : au lieu de garder une collection entière (environ 24 Mo), on ne garde que 12 œuvres (6, 12 ou 24, au choix) renouvelées chaque jour : les nouvelles remplacent les plus anciennes. Les favorites, celles de vos albums et celle qui s’affiche ne sont jamais supprimées. 12 œuvres occupent environ 8 Mo, les 50 Mo que la TV garde libres ne sont jamais touchés et, sans réseau, rien de visible ne se passe (ce qui est gardé reste). Dans les options de l’adresse : *Renouveler maintenant*, *Œuvres gardées*, *Arrêter la rotation*. Dans le panneau ◀, l’œuvre indique qu’elle sera renouvelée et permet de la garder (★). Si vous aviez gardé toute la collection, choisir le cache tournant demande une confirmation et indique combien d’œuvres seront supprimées.
- **Titres longs** : titres jusqu’à 120 caractères (ils étaient coupés à 80), abrégés par « … » à l’écran. *Mes photos* reçoit les renouvellements sans relancer un diaporama plein écran (l’encadré et la galerie sont refaits une seule fois, après le renouvellement).

### Nouveautés de la version 1.10.0

- **Télécharger du contenu** : dans **Ambiances → Télécharger du contenu**, saisissez une adresse web (avec le clavier à l’écran, ou un clavier USB/Bluetooth) et la TV télécharge une photo (JPG, PNG, WebP), une animation (WebP animé ou [Lottie](https://lottiefiles.com)), une vidéo MP4 (H.264) ou toute une **collection** (un petit fichier JSON, voir [docs/coleccion.md](docs/coleccion.md)). Sources recommandées : GitHub/jsDelivr, Internet Archive et Cloudflare R2, mais n’importe quel lien `https` direct convient ; les liens de partage de Google Drive et de Dropbox sont convertis par l’application (Drive échoue avec les gros fichiers).
- **Sûr et annulable** : une barre de progression par fichier et une pour le total, *Annuler le téléchargement*, et le fichier est vérifié d’après son contenu réel avant d’être enregistré : jamais de HTML ni de code, taille, espace libre sur la TV (le téléchargement ne démarre pas s’il ne tient pas) et capacité de la TV à lire la vidéo. Vos adresses sont mémorisées et tout ce qui a été téléchargé peut être supprimé depuis le menu.
- **Chaque chose à sa place** : les photos dans *Art → Mes photos*, les animations dans *Fonds animés*, les vidéos dans *Ambiances → Mes vidéos*, avec l’auteur et la licence à l’écran.
- **Favoris et albums** : dans *Mes ambiances → Gérer les photos*, ajoutez des photos à vos favoris et créez des **albums** qui mêlent des photos d’une clé USB et des photos téléchargées (celles de la clé USB ne s’affichent que lorsqu’elle est branchée). Un album est une ambiance comme les autres : *Plein écran*, *Tableau* ou *Galerie*, ordre aléatoire, intervalle de changement et panneau ◀.
- **Mes équipes** : choisissez jusqu’à 3 équipes (football, NBA, NFL, MLB, NHL) dans *Menu → Mes équipes* et l’écran affiche une carte avec leur prochain match (écussons, adversaire, compétition, jour et heure du fuseau horaire de votre TV), le score en direct pendant le match et le résultat final ensuite. Données ESPN (API publique non officielle, sans clé : elle peut changer sans préavis, et la carte se masque en cas d’échec).
- **Photos téléchargées plus légères** : les photos téléchargées sont enregistrées redimensionnées à la taille de l’écran (une œuvre de musée de plusieurs Mo tient dans quelques centaines de Ko, sans rien perdre de visible), et celles des collections affichent le musée dans le crédit (*Artiste · Musée · via Source*, p. ex. *Rembrandt · Rijksmuseum · via Wallside*).
- **Le panneau ◀ ne réduit plus l’image** sur certaines TV (merci à @raby, [#11](https://github.com/dropdream/DeAmbient-Mode/pull/11)), et `tools/check-width.js` le vérifie ([#12](https://github.com/dropdream/DeAmbient-Mode/pull/12)).

### Nouveautés de la version 1.9.0

- **◀ ouvre un panneau sur la droite** pour ce qui est à l’écran : couleur et largeur du passe-partout, cadre, présentation, ordre et intervalle de vos photos, et informations sur l’œuvre, avec aperçu en direct (Retour annule, OK enregistre). Les galeries d’art peuvent désormais s’afficher **encadrées** avec un passe-partout, galerie par galerie.
- **8 langues** (it, fr, de, ja, ko et zh rejoignent es et en), et l’application démarre dans la langue de la TV.
- **Un menu plus calme** : miniatures et aperçu du fond pour les ambiances, plus rien n’est coupé, marges de sécurité, *À propos* avec les crédits.
- **Vos propres photos** : ordre aléatoire et intervalle de changement (de 15 s à 30 min). **Radios favorites.** Un message de luminosité plus clair la nuit.
- **Avis de nouvelle version** (une fois par jour, sans rien télécharger). Et depuis la 1.8.2 : la musique ne fige plus les fonds vidéo, et l’économiseur d’écran de Samsung reste désactivé.

### Fonctionnalités

- **8 langues** : Español, English, Italiano, Français, Deutsch, 日本語, 한국어 et 简体中文. L’application démarre dans la langue de la TV (en anglais si elle ne figure pas parmi celles-ci) et vous pouvez la changer depuis le menu. Le japonais, le coréen et le chinois utilisent les polices de la TV elle-même ; si une TV n’en a pas, ces langues sont masquées dans la liste.
  La traduction italienne est de [konqueror81](https://github.com/konqueror81) ; le français, l’allemand, le japonais, le coréen et le chinois ont été traduits par Claude et **ont besoin d’être relus par des locuteurs natifs** : si vous parlez l’une de ces langues et que quelque chose sonne faux, ouvrez une issue ou une pull request sur `ambiente/js/i18n.js`.
- **Ambiances** : 16 vidéos en boucle (nature : cascade dans la jungle, cascade dans la brume, Islande, forêt nuageuse, arbres dans la brume, mer calme, ciel nuageux, coucher de soleil zen, galaxie, poussière d’étoiles ; fonds en mouvement : bokeh hexagonal, lumières bokeh, bokeh doré, vagues de particules, flux de couleurs ; et Noël), chacune créditée à l’écran, un fond animé *Aurore* et un écran noir *Minimal*.
  Les vidéos ne sont pas incluses dans l’application : la TV les télécharge la première fois qu’elle est en ligne (en attendant, elles sont lues en streaming), si bien que le paquet pèse environ 1 Mo et tient sur les TV plus anciennes. La liste des ambiances est mise à jour depuis ce dépôt, les nouvelles apparaissent donc sans réinstallation. Sur une TV à court d’espace, désactivez **Ambiances → Enregistrer les vidéos sur la TV** dans le menu : les vidéos sont alors toujours lues en streaming et les copies enregistrées sont supprimées (environ 170 Mo).
- **Galeries d’art et de l’espace** (sans clé d’API, domaine public), affichées en entier sur un fond flouté, avec titre, artiste, date et source à l’écran :
  - [National Gallery of Art](https://www.nga.gov/open-access-images.html) (Washington) : Paysages, Impressionnisme, Mers et rivières, Natures mortes et fleurs, Villes et architecture.
  - [Cleveland Museum of Art](https://www.clevelandart.org/open-access) : Estampes d’Hokusai, Peintures à l’honneur.
  - [NASA Image Library](https://images.nasa.gov) : Nébuleuses, Galaxies, La Terre vue de l’espace.
  - Appuyez sur ◀ pour voir chaque œuvre **en entier** (sur un fond flouté) ou **encadrée** avec un passe-partout (couleur, largeur et cadre à votre goût), avec son titre, son artiste, sa date, sa source et sa licence en grands caractères.
- **Vos photos et vidéos** : créez une ambiance à partir de n’importe quel dossier d’une clé USB, en choisissant les photos et vidéos à afficher et la manière de les présenter :
  - *Plein écran* : un diaporama (zoom lent sur les photos, une par minute ; chaque vidéo est lue jusqu’au bout).
  - *Tableau* : une œuvre à la fois, fixe au centre en guise de fond, avec un passe-partout en six couleurs et, au choix, un mur et un cadre ; les widgets passent devant.
  - *Galerie* : jusqu’à trois œuvres encadrées qui changent une par une (au plus une vidéo en lecture à la fois, pour que les TV les plus lentes restent fluides).
  En *Galerie*, les œuvres encadrées se placent dans la zone libre de l’écran, à l’écart de l’horloge. La présentation, le passe-partout, l’**ordre** (dans l’ordre ou aléatoire : mélangé à chaque démarrage de l’application et après chaque tour) et l’**intervalle** de changement (15 s, 30 s, 1, 2, 5, 10 ou 30 min ; les vidéos sont lues jusqu’au bout) peuvent être modifiés par la suite dans *Ambiances → Mes ambiances* (▶ sur votre ambiance).
- **Télécharger du contenu** (**Ambiances → Télécharger du contenu**) : photos (JPG, PNG, WebP), WebP animé, animations [Lottie](https://lottiefiles.com) (rendu canvas, sans images externes), vidéos MP4 (H.264, jusqu’à 1920×1080) et collections (`docs/coleccion.md`) depuis n’importe quel lien `https` direct, avec une barre de progression et *Annuler le téléchargement*. L’application convertit les liens de partage de Google Drive et de Dropbox, mémorise vos adresses, vérifie le type réel, la taille, l’espace libre et que la TV peut lire la vidéo, et n’enregistre jamais de code. Les photos vont dans *Art → Mes photos*, les animations dans *Fonds animés* et les vidéos dans *Mes vidéos*, avec l’auteur et la licence à l’écran ; elles se suppriment depuis *Télécharger du contenu → Contenu téléchargé*.
- **Favoris et albums** : *Mes ambiances → Gérer les photos* liste les photos téléchargées et celles de votre clé USB ; OK ajoute une photo aux favoris, ▶ ouvre ses options. *Créer un album* mêle les deux (vos favoris sont déjà cochés) et s’affiche comme n’importe laquelle de vos ambiances ; ▶ permet de le modifier.
- **Mes équipes** (*Menu → Mes équipes*) : une carte avec le prochain match de jusqu’à 3 équipes (football, NBA, NFL, MLB, NHL) : écussons, adversaire, compétition, jour et heure du fuseau horaire de votre TV ; le score en direct pendant le match et le résultat final ensuite. Elle se place dans le coin opposé à l’horloge, évite la météo, les œuvres encadrées et le crédit de l’œuvre, s’atténue comme le reste de l’écran et se déplace comme l’horloge. Données ESPN (API publique non officielle, sans clé ; en cas d’échec, la carte se masque).
- **12 styles d’horloge** : Numérique 24 h, Numérique 12 h et 10 modèles analogiques : Porcelaine, Prévisions (anneau météo sur 12 heures), Anneau, Chronographe, Secteur, Orbital, Chiffres, Contour, Relief clair et Relief sombre.
- **Personnalisation de l’horloge** : 7 polices, 3 tailles, 5 positions à l’écran, 3 formats de date (longue, courte, avec numéro de semaine), possibilité d’afficher ou de masquer la date, la météo et le morceau en cours de lecture. Les styles s’affichent en aperçu en direct pendant que vous parcourez le menu.
- **Météo** fournie par [Open-Meteo](https://open-meteo.com) (sans clé d’API), en 4 affichages :
  - *Sous l’horloge* : les conditions actuelles sur une ligne.
  - *Carte · 3 jours* : une carte translucide à côté de l’horloge.
  - *Barre · 5 jours* et *Colonne · 5 jours* : aujourd’hui (avec lever et coucher du soleil) et les 5 jours suivants, avec icônes, températures maximales et minimales et risque de pluie. Elles se placent toujours du côté opposé à l’horloge.
  Cherchez n’importe quelle ville avec le clavier à l’écran. Les prévisions sont conservées, elles s’affichent donc dès l’allumage de la TV.
- **Musique** :
  - Radio sur Internet : 12 stations intégrées (SomaFM, Radio Paradise, Radio Swiss Jazz/Classic, lo-fi…) et une recherche de stations dans le monde entier grâce à [Radio Browser](https://www.radio-browser.info).
  - **Stations favorites** : marquez celle qui joue, ou n’importe quelle station de la liste ou des résultats de recherche (appuyez sur ▶ dessus pour afficher ses options) ; elles apparaissent en premier sous *Favoris*, dans l’ordre de votre choix. Elles sont enregistrées sur la TV, sans compte.
  - Vos MP3 : lisez n’importe quel dossier d’une clé USB (MP3, M4A, AAC, OGG, WAV, FLAC).
  - Votre dernier choix reprend à l’ouverture de l’application.
  - La musique ne fige plus les fonds vidéo : la radio et la musique USB passent par Web Audio, et les stations qui exigent le lecteur classique affichent une image fixe de la vidéo (avec un zoom lent) pendant la lecture. L’application empêche aussi l’économiseur d’écran de Samsung de se déclencher.
- **Luminosité et atténuation** : réglage avec ▲/▼, atténuation automatique la nuit (de 23:00 à 07:00 par défaut) et après 30 minutes sans utiliser la télécommande. Les deux se configurent depuis le menu (**Atténuation** : horaire, niveau, délai et niveau au repos ; 0 % = écran noir). Si l’écran paraît sombre à 100 %, c’est l’atténuation nocturne : le message l’indique (« Luminosité 100 % · nuit 35 % ») et, en appuyant de nouveau sur ▲ à 100 %, elle est désactivée pour le reste de la nuit.
- **Un menu plus calme** : les ambiances s’accompagnent d’une miniature et le fond s’affiche en aperçu lorsque vous vous arrêtez sur chacune (Retour annule) ; chaque libellé tient dans n’importe quelle langue ; les longues listes indiquent qu’il y a une suite au-dessus ou en dessous.
- **Avis de nouvelle version** : une fois par jour, l’application lit la version publiée dans ce dépôt et, s’il en existe une plus récente, l’indique dans *À propos* et par un message discret (une seule fois par version). Elle ne télécharge ni n’exécute jamais rien : vous mettez à jour avec Apps2Samsung ou depuis votre PC.
- **Protection contre la rémanence** : l’horloge se décale de quelques pixels chaque minute.

### Télécommande

| Touche | Action |
|---|---|
| ▶ (droite) | Ouvre le menu latéral |
| ◀ (gauche) | Ouvre le panneau de droite : réglages et informations sur ce qui est à l’écran |
| ▲ / ▼ | Luminosité (▲ de nouveau à 100 % la nuit : désactive l’atténuation nocturne pour ce soir) |
| OK | Affiche / masque les widgets et le crédit de l’œuvre |
| Lecture/Pause | Met en pause ou reprend la musique |
| CH+ / CH- (ou ⏭ / ⏮) | Station ou morceau suivant / précédent |
| Stop | Arrête la musique |
| Retour (Return) | Quitte l’application |

Dans le menu : ▲/▼ pour se déplacer, OK ou ▶ pour entrer ou choisir, ◀ ou Retour pour revenir en arrière (sur une station de radio, ▶ ouvre ses options). Le menu se ferme tout seul au bout de 30 secondes.

### Installation sur votre TV

Il vous faut une TV Samsung Tizen sur le même réseau que votre PC, [Node.js](https://nodejs.org) 18+ et la CLI de [Tizen Studio](https://developer.tizen.org/development/tizen-studio/download). Un simple certificat d’auteur Tizen suffit (pas besoin de certificat Samsung). [ffmpeg](https://ffmpeg.org) est facultatif.

1. **Récupérer le code**
   ```bash
   git clone https://github.com/dropdream/DeAmbient-Mode.git
   cd DeAmbient-Mode
   ```
   La TV télécharge les vidéos toute seule. `node tools/download-videos.js` n’est nécessaire que pour l’aperçu sur votre PC.
2. **Activer le mode développeur sur la TV** : ouvrez *Apps*, saisissez `1 2 3 4 5` avec la télécommande (sur certains modèles, via l’icône ⚙ des paramètres dans Apps), activez *Mode développeur*, saisissez l’adresse IP de votre PC et redémarrez la TV.
3. **Créer un certificat et un profil de sécurité** (une seule fois) :
   ```bash
   tizen certificate -a ambiente -p <password> -n DeAmbient -f ambiente -- <folder>
   tizen security-profiles add -n ambiente -a <folder>/ambiente.p12 -p <password>
   ```
   Conservez le fichier `.p12` et son mot de passe : il faudra le même certificat pour mettre l’application à jour plus tard.
4. **Installer** (Windows) :
   ```powershell
   powershell -ExecutionPolicy Bypass -File tools\deploy.ps1 -TvIp 192.168.1.50
   ```
   Vous pouvez aussi enregistrer l’adresse IP dans `tools/.tv-ip`. Sur macOS/Linux, effectuez les mêmes étapes à la main : `sdb connect <ip>`, `tizen package -t wgt -s ambiente -- <copy of ambiente/>`, `tizen install -n DeAmbient.wgt -s <ip>:26101`, `tizen run -p AmbFrame01.Ambiente -s <ip>:26101`.

L’application apparaît ensuite dans la liste des applications de la TV sous le nom **Ambiente**.

### Personnalisation

- `ambiente/data/catalogo.js` : les ambiances vidéo (liens Pixabay, crédits, noms). Les TV récupèrent la dernière version sur GitHub.
- `ambiente/js/settings.js` : ville par défaut, horaires de nuit par défaut et délai d’inactivité (modifiables depuis le menu), galeries (ajoutez vos propres recherches NASA ou Cleveland), villes rapides et stations de radio.
- Tout ce que vous choisissez dans le menu est enregistré sur la TV.
- Aperçu sur votre PC : `node tools/serve.js` → http://localhost:5180 (les touches fléchées, Entrée et Échap font office de télécommande).

### Structure du projet

| Chemin | Rôle |
|---|---|
| `ambiente/` | L’application de la TV (HTML, CSS et JavaScript purs, sans étape de compilation) |
| `ambiente/js/relojes.js` | Modèles d’horloges analogiques (SVG) |
| `ambiente/js/musica.js` | Lecteur de radio et de musique USB |
| `ambiente/js/audio-web.js` | Diffuse la radio et les MP3/AAC de la clé USB via Web Audio, pour que la vidéo de fond continue de tourner sur les TV qui la figent quand un `<audio>` est en lecture |
| `ambiente/js/fondo-quieto.js` | Solution de repli quand une station a besoin du `<audio>` classique : la vidéo est remplacée par une image fixe (zoom lent) pendant la lecture |
| `ambiente/js/pantalla.js` | Désactive l’économiseur d’écran de Samsung tant que l’application est affichée (`webapis.appcommon.setScreenSaver`) |
| `ambiente/js/cuadros.js` | Œuvres encadrées avec passe-partout (modes tableau et galerie) |
| `ambiente/js/capa.js` | Calque des widgets devant le tableau (côtés ou bandeau) |
| `ambiente/js/clima.js` | Carte, barre et colonne météo |
| `ambiente/js/videos.js` · `ambiente/data/catalogo.js` | Téléchargement des vidéos sur la TV · liste des ambiances vidéo |
| `ambiente/js/descargas.js` · `ambiente/lib/` | Télécharger du contenu : conversion des adresses, vérification du type réel, téléchargement et liste de ce qui a été téléchargé · version *light canvas* de [lottie-web](https://github.com/airbnb/lottie-web) (MIT) |
| `ambiente/js/menu.js` | Menu latéral |
| `ambiente/js/i18n.js` | Textes en 8 langues |
| `ambiente/js/novedades.js` | Avis de nouvelle version (lit le numéro de version publié) |
| `ambiente/thumbs/` | Miniatures du menu (`tools/make-thumbs.js`) |
| `tools/deploy.ps1` | Empaquette, installe et lance l’application sur la TV |
| `tools/download-videos.js` | Télécharge les vidéos de fond pour l’aperçu sur PC |
| `ambiente/js/galerias.js` · `ambiente/data/nga.js` | Galeries d’art et de l’espace · liste sélectionnée de la National Gallery of Art |
| `tools/build-galleries.js` | Régénère `nga.js` à partir des données ouvertes de la National Gallery of Art |
| `tools/serve.js` | Serveur d’aperçu local |
| `tools/screenshots.js` | Régénère les captures d’écran du README |
| `tools/make-thumbs.js` | Régénère les miniatures du menu |
| `tools/check-menu.js` | Vérifie que le menu tient dans toutes les langues |
| `tools/probar-descargas/` | Tests de *Télécharger du contenu* dans un navigateur sur PC (Chromium 69) : fichiers réels, une TV simulée et les menus |
| `docs/coleccion.md` · `docs/ejemplos/` | Format du fichier de collection · une petite collection d’exemple |
| `tools/check-width.js` | Vérifie que la page garde sa largeur de 1920 px quand le panneau ◀ et le menu s’ouvrent et se ferment |

### Limitations connues

- Les photos stockées dans le mode Art (« Mes photos ») ne sont pas accessibles aux applications ; utilisez une clé USB.
- Spotify, YouTube Music et les autres services de streaming ne peuvent pas être lus dans l’application.
- Le navigateur de la TV est Chromium 85 (Tizen 6.5), 69 (Tizen 5.5) ou 56 (Tizen 4.0) : les fonctionnalités récentes de CSS/JS peuvent ne pas fonctionner (voir [CONTRIBUTING](CONTRIBUTING.md)).
- Les vidéos téléchargées doivent être des MP4 en H.264 jusqu’à 1920×1080 ; les liens Google Drive échouent souvent avec les gros fichiers. Les animations Lottie sont dessinées sur un canvas : les plus complexes peuvent descendre sous 30 images/s.
- Le japonais, le coréen et le chinois utilisent les polices installées sur la TV. Si une TV n’en a pas, ces langues n’apparaissent pas dans la liste des langues.

### Contribuer

Les forks et les pull requests sont les bienvenus : nouveaux styles d’horloge, ambiances, traductions (et corrections de celles-ci), et retours d’utilisateurs d’autres modèles de TV. Consultez [CONTRIBUTING.md](CONTRIBUTING.md).

### Remerciements

- [PatrickSt1991](https://github.com/PatrickSt1991) : a ajouté DeAmbient Mode au catalogue communautaire d’Apps2Samsung.
- [konqueror81](https://github.com/konqueror81) : traduction italienne.
- [raby](https://github.com/raby) : contributions au code.

---

## Crédits

- Créé par **ECEDO** · 2026
- Vidéos de fond : [Pixabay](https://pixabay.com/videos/) (licence de contenu Pixabay, téléchargées séparément) réalisées par [favorisxp](https://pixabay.com/users/favorisxp-7789641/), [tommyvideo](https://pixabay.com/users/tommyvideo-3092371/), [mario_krimer](https://pixabay.com/users/mario_krimer-34815979/), [amit_artios](https://pixabay.com/users/amit_artios-34265881/), [olenchic](https://pixabay.com/users/olenchic-16658974/) et [motionvision](https://pixabay.com/users/motionvision-8194567/). La page de chaque vidéo est indiquée dans `ambiente/data/catalogo.js`.
- Art : [National Gallery of Art](https://www.nga.gov/open-access-images.html) et [Cleveland Museum of Art](https://www.clevelandart.org/open-access), accès libre (CC0) · Espace : [NASA Image and Video Library](https://images.nasa.gov) (la NASA ne cautionne pas ce projet)
- Collections d’art : [Wallside](https://github.com/wallsideapp) (index de collections et art de musées du domaine public)
- Météo : [Open-Meteo](https://open-meteo.com) · Annuaire de radios : [Radio Browser](https://www.radio-browser.info) · Sport : [ESPN](https://www.espn.com) (API non officielle)
- Polices : Josefin Sans, Cormorant Garamond, Playfair Display, Quicksand, Bebas Neue, Space Mono — SIL Open Font License ([OFL.txt](ambiente/fonts/OFL.txt))

DeAmbient Mode est un projet indépendant, qui n’est ni affilié à Samsung ni approuvé par Samsung. « Samsung », « The Frame » et « Tizen » sont des marques déposées de leurs propriétaires respectifs.

Licence du code : [MIT](LICENSE).
