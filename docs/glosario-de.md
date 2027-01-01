# Glosario de alemán (de) · DeAmbient Mode 1.9.0

Para futuros traductores y revisores del idioma alemán. Fuente: revisión nativa de 1.9.0. Los términos de la interfaz usan infinitivo o forma impersonal («USB-Stick anschließen», «OK drücken»); solo el README usa «du».

## Términos fijados

| Concepto (es/en) | Término en alemán | Dónde se usa | Notas |
|---|---|---|---|
| ambiente / ambience, escena | **Szene** (pl. Szenen) | `ambientes`, `crearAmbiente`, `misAmbientes`, `eliminarAmbiente`, `grupos.mios`, README | Corto y conocido de Philips Hue y domótica. No usar «Ambiente» (suena a decoración o restaurante) ni «Stimmung» |
| paspartú / mat | **Passepartout** | `paspartu`, `grosorPaspartu`, README | Grafía alemana: -ss- y -out |
| marco / frame | **Rahmen** | `marco`, `marcos.*`, README | Solo para el marco físico; nunca como nombre de modo |
| modo cuadro / framed | **Gerahmt** | `modos.cuadro`, README («*Gerahmt*») | Modos: Vollbild · Gerahmt · Galerie |
| enmarcada / entera (galerías de arte) | **Gerahmt** / **Vollständig** | `modosArte.*`, README | «Vollständig» = obra entera sin recortar; evita «Ganz» (vago) y la confusión con `Vollbild` |
| presentación | **Darstellung** | `presentacion`, README | No «Anzeige» |
| diseño del clima | **Wetteranzeige** | `disenoClima`, README | «Anzeige» queda reservado a esto |
| galería de pared (modo) | **Galerie** (modo) / **Galeriewand** (en prosa) | `modos.galeria`, README | Las galerías de arte son «Kunst- und Weltraumgalerien» (también «Galerie» en `cargandoGaleria`); el contexto las distingue |
| ubicación / location | **Standort** | `ubicacion` | Posición del reloj en pantalla: **Position** |
| atenuación / dimming | **Dimmen** | `atenuacion`, `atenuarDeNoche`, `despuesDe` | «Nachts dimmen», «Dimmen nach» |
| brillo | **Helligkeit** | `brillo`, `nivelNoche`, `nivelInactivo` | |
| reposo / inactividad | **Inaktivität** | `nivelInactivo`, README | «Helligkeit bei Inaktivität». No «Leerlauf» (jerga de informática) |
| pantalla negra | **Schwarzer Bildschirm** | `pantallaNegra`, README | No «Schwarzbild» |
| en pantalla | **Auf dem Bildschirm** | `enPantalla`, `mostrarMusica` | No «Im Bild» (puede leerse como «im Bilde sein») |
| en línea / streaming | **Streaming** | `videoEnLinea`, `videoSoloEnLinea`, `detalleGuardarVideos`, README | No «Online» para este concepto |
| TV / televisor | **TV** en la interfaz · **Fernseher** en el README (texto corrido) | `origen.tv`, `soloEnTv`, `guardarVideos`, `sinDecodificador` | La ruta del README «Szenen → Videos auf dem TV speichern» debe coincidir letra por letra con `guardarVideos` |
| guardar videos | **speichern** | `guardarVideos`, `descargandoVideo` («Wird gespeichert… 45 %») | No «auf den TV laden» (suena a subir) |
| emisora / radio | **Sender** en contexto de radio · **Radiosender** en listas · **Radio** donde «Sender» sería ambiguo | `radios`, `sinDecodificador`, README | En un TV «Sender» a secas puede ser un canal de TV |
| favoritas | **Favoriten** | `favoritas`, `anadirFavorita`… | Singular/plural coherentes en el README |
| mover arriba/abajo | **Nach oben/unten verschieben** | `subir`, `bajar` | Con verbo, para que no parezca un salto de scroll |
| tecla Atrás / Return | **Zurück** | README (tabla del mando) | Nombre de la tecla en los mandos Samsung alemanes |
| tipografía / fuente | **Schriftart** (pl. Schriftarten) | `fuente`, README | «Schrift» solo para el texto en general («in großer Schrift») |
| números (reloj) | **Ziffern** | `opciones.tipo.numeros`, README | En relojes se dice «Ziffern», no «Zahlen» |
| cambiar cada | **Wechselintervall** | `cambiarCada`, README | |
| selección | **auswählen / ausgewählt / abwählen** | `elegirArchivos`, `nadaElegido`, `marcarTodo`, `quitarTodo` | Un solo verbo para elegir |
| chubascos / nevadas | **Regenschauer** / **Schneeschauer** | `clima.*` | «Schneefall» duplicaría `nieve` («Schnee») |
| fondos animados | **Animierte Hintergründe** | `grupos.animados`, README | |
| mayúsculas | Sustantivos con mayúscula | todo | Aviso de brillo: «Helligkeit 100 % · Nacht 35 %» |
| semana (fecha) | **KW** (Kalenderwoche) | `fechaSemana`, `formatoFecha.semana` | «Montag, 5. Jan · KW 2» |
| fechas y hora | «Montag, 5. Januar» · corta «Mo, 5. Jan» | `fecha*`, `am/pm` | 24 h por defecto; AM/PM en 12 h; porcentaje «45 %» con espacio |
| plurales | `Foto/Fotos`, `Video/Videos`; «Titel» y «ausgewählt» invariables | `nFotos`, `nVideos`, `nCanciones`, `nSeleccionados` | Probar 0, 1 y varios |
| comillas | „…“ | `eliminar`, README | |
| descargar / descargado / descargas | **herunterladen** · **Heruntergeladen(es)** · **Downloads** (sección) | `descargarContenido`, `loDescargado`, `fotosDescargadas`, README | «Inhalte herunterladen» es el nombre del menú; «Download» solo como sustantivo («Download abbrechen») |
| dirección web | **Webadresse** / **Adresse** | `direccionWeb`, `misFuentes` («Meine Adressen») | No usar «URL» en la interfaz |
| colección (archivo) | **Sammlung** | `errDescarga.coleccion`, `ayuda`, README | |
| elemento (de una descarga) | **Element/Elemente** | `nElementos`, `descargadoOk` | |
| reducida al guardar | **verkleinert** | `reducidas`, `infoReducida`, `fases.reduciendo` | No «skaliert» ni «komprimiert» |
| álbum | **Album** (pl. Alben) | `album`, `crearAlbum`, README | |
| administrar fotos | **Fotos verwalten** | `administrarFotos`, README | |
| enlaces de compartir | **Freigabelinks** | `ayuda.enlaces`, README | |
| dominio público | **gemeinfrei** | `ayuda`, `licencias` | |
| vía (procedencia) | **via** | `via` | No «über» |
| museo | **Museum** | `infoMuseo` | |
| equipo (deportes) | **Team** (pl. Teams) | `misEquipos`, `nEquipos`, README | «Meine Teams»; no «Mannschaft» (larga) |
| tarjeta (Mis equipos) | **Karte** | `mostrarTarjeta`, README | Igual que en la Wetteranzeige («Karte · 3 Tage») |
| en vivo / marcador | **LIVE** · **Live-Ergebnis** | `enVivo`, `pistaEquipos` | |
| final / aplazado / descanso / prórroga | **Endstand** · **Verschoben** · **Halbzeit** · **Verl.** | `finalPartido`, `aplazado`, `descanso`, `prorroga` | |
| cuarto / tercio | **n. Viertel** · **n. Drittel** | `cuarto`, `tercio` | Formas cortas si no caben: Q1 · 1. Dr. |
| deporte | **Sportart** | `deporte` | Fútbol americano = «American Football»; hockey = «Eishockey» |
| índice (de colecciones) | **Index** | `indiceDetalle`, `nColecciones`, `indiceTitulo`, README | No «Verzeichnis» |
| caché rotativa | **rotierender Cache** | `rotativa*`, `guardarRotativa`, `dejarDeRotar`, README | «rotierend»: las obras nuevas sustituyen a las más antiguas |
| obras guardadas | **Gespeicherte Werke** | `obrasGuardadas`, `nObrasGuardadas` | «Werk» = obra (como en `nObras`) |
| renovar / conservar (obra) | **erneuern** / **behalten** | `renovarAhora`, `conservarObra`, `obraConservada` | No «aktualisieren» para las obras (sí para la lista: `actualizarLista`) |
| pared / wall (1.12.0) | **Wand** | `pared`, `paredes.*`, README | El fondo detrás del cuadro; «Ninguna» = sin pared (el paspartú llena la pantalla). Por revisar |
| ocultar por inactividad / hide when idle (1.12.0) | **Bei Inaktivität ausblenden** | `ocultarSinUsar`, README | Oculta widgets y crédito; distinto de atenuar (`despuesDe`). Por revisar |
| sonando / playing (1.12.0) | **Läuft** | `sonando` | Delante del detalle de la emisora que suena. Por revisar |
| editar álbum / edit album (1.12.1) | **Album bearbeiten** | `editarAlbum`, README | Opciones de un álbum (▶ en la lista, o panel ◀). Por revisar |
| quitar esta foto / remove this photo (1.12.1) | **Dieses Foto entfernen** | `quitarEstaFoto`, README | Sacar del álbum, nunca borrar el archivo: no usar el mismo verbo que `eliminarAlbum`. Por revisar |
| cambiar nombre, eliminar álbum / rename, delete album (1.12.1) | **Umbenennen** · **Album löschen** | `cambiarNombre`, `eliminarAlbum` | Por revisar |

## Colisiones detectadas y cómo se resolvieron

1. **«Rahmen» = modo cuadro y marco.** En el panel ◀ habría una fila «Rahmen» (marco) y un valor «Rahmen» (modo). Solución: el modo pasa a **Gerahmt** (paralelo a `modosArte.enmarcada`, `Vollbild`, `Galerie`); **Rahmen** queda solo para el marco. Aplicado en la app y en el README (descripción del modo y tabla de estructura).
2. **«Anzeige» = presentación y «Wetteranzeige».** Solución: presentación = **Darstellung**; **Anzeige** solo en «Wetteranzeige» (diseño del clima).
3. **Modo Galerie vs galerías de arte.** «Galerie» nombra el modo (varias obras en la pared) y también las galerías de arte y espacio. Se mantiene la misma palabra y el contexto decide; en el README las galerías de arte son «Kunst- und Weltraumgalerien».
4. **TV / Fernseher.** Antes se mezclaban en la interfaz. Ahora: **TV** en la interfaz; **Fernseher** solo en el texto corrido del README.
5. **Online / Streaming.** `videoEnLinea` decía «Online» mientras el resto decía «Streaming». Ahora siempre **Streaming**.
6. **«Sender» en un TV.** «Sender» a secas puede ser un canal de TV; en `sinDecodificador` se usa «Radio» para aclarar.
7. **Nombres de ambientes.** El README decía «Wolkenwald», pero la app dice **Nebelwald** (`catalogo.js`); el README usa ahora los mismos nombres que la app.
