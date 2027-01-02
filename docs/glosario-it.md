# Glosario de italiano (it)

Para futuros traductores y revisores. Fuente de verdad: `ambiente/js/i18n.js` (bloque `it`). La traducción de la app es de konqueror81; las claves nuevas de 1.8.2 a 1.9.0 las tradujo Claude y las revisó un nativo independiente. Las claves marcadas `TODO revisión de konqueror81` esperan su confirmación.

## Términos fijados

| Concepto (es/en) | Término en italiano | Dónde se usa | Notas |
|---|---|---|---|
| ambiente / escena (ambience) | **ambiente** (pl. ambienti) | `ambientes`, `crearAmbiente`, `grupos.*`, README | No usar «scena» ni «tema». «I miei ambienti» = Mis ambientes. |
| paspartú (mat) | **passepartout** (invariable) | `paspartu`, `paspartus.*`, `grosorPaspartu`, README | Grafía italiana habitual; no «passe-partout» ni «paspartù». Masculino: «Spessore del passepartout». |
| marco (frame) | **cornice** (f.) | `marco`, `marcos.*`, README | «Senza cornice» = Sin marco. Los colores de marco van en femenino («Nera», «Bianca», «Dorata»). |
| modo Cuadro / Galería | **Quadro** / **Galleria** | `modos.*`, README | Modos de presentación de las fotos propias; ver colisiones. |
| pantalla completa | **Schermo intero** | `modos.pantalla` | |
| presentación | **Presentazione** | `presentacion` | Es el submenú de modo, no la pantalla del clima. |
| galería de pared vs galerías de arte | **Galleria** (modo) / **gallerie d'arte e dello spazio** | `modos.galeria` / `cargandoGaleria`, `sinGaleria` | Ver colisiones. |
| ubicación (ciudad) | **Località** | `ubicacion` | Reservado para la ciudad del clima. |
| posición (del reloj) | **Posizione** | `posicion`, `opciones.posicion.*` | Reservado para el reloj en pantalla. |
| atenuación (dimming) | **attenuazione** / «attenua» | `atenuacion`, `atenuarDeNoche`, `despuesDe`, `quitarAtenuacionNoche` | No «oscuramento» ni «dimmer». Para apagarla: «disattivare». |
| brillo | **luminosità** | `brillo`, `nivelNoche`, `nivelInactivo` | «Luminosità notturna», «Luminosità a riposo». |
| aviso (toast) | **avviso** | README, comentarios | Misma palabra en la app y en el README. |
| en línea / streaming | **in streaming** | `videoEnLinea`, `videoSoloEnLinea`, `detalleGuardarVideos` | No «online» ni «in linea». |
| guardar en la TV | **Salva … sulla TV** · **Download sulla TV…** | `guardarVideos`, `descargandoVideo` | |
| TV / televisor | **TV** | `origen.tv`, `soloEnTv`, mensajes | Siempre «TV», nunca «televisore». Artículo femenino: «la TV». |
| fuente (tipografía) | **carattere** | `fuente`, README | No «font» ni «fonte». |
| fuente (procedencia) | **fonte** | `infoProcedencia` | Solo procedencia de la obra. |
| clima | **meteo** | `relojClima`, `mostrarClima`, `disenoClima` | |
| tarjeta (de clima / de equipos) | **Card** | `opciones.diseno.tarjeta`, `mostrarTarjeta`, README | «Scheda» también significa pestaña o tarjeta SIM; se usa el anglicismo «card». La misma decisión para la card del clima y la de equipos. |
| radio / emisora | **stazione** (radio) | `radios`, `sinDecodificador` | No «emittente». |
| canción | **brano** (pl. brani) | `nCanciones` | No «canzone». |
| memoria USB | **chiavetta USB** («USB» sola si falta sitio) | `conectaUsbMusica`, `conectaUsb` | En `conectaUsb` se usa «una USB» por el límite de 34 caracteres. |
| mando a distancia | **telecomando** | `sinUsarMando` | |
| tecla Atrás | **Indietro** | README (tabla del mando) | No dejar «Return». |
| favoritas | **Preferite** / «ai preferiti» | `favoritas`, `anadirFavorita` | |
| eliminar / quitar | **Elimina** (borrar) / **Rimuovi** (sacar de una lista) | `eliminar*`, `quitarFavorita` | |
| activado / desactivado | **Disattivata**; en interruptores con poco sitio, **Off** | `desactivada`, `detalleGuardarVideos` | «No:» no se lee como estado de interruptor. |
| acerca de | **Informazioni** | `acercaDe` | Como Samsung. |
| descargar / descarga (download) | **scaricare** (verbo) · **download** (sustantivo, invariable) | `descargarContenido`, `seccionDescargas`, `cancelarDescarga`, `borrarTodoDescargado` | «I download» = los archivos descargados. «Scaricati/Scaricate» para listas (concuerdan con *elementi* o *foto*). |
| Descargar contenido | **Scarica contenuti** | `descargarContenido`, README | En plural. |
| elemento (item) | **elemento** (pl. elementi) | `nElementos`, `descargadoOk`, `algunosFallaron` | Número + «elementi» + participio: «3 elementi scaricati». |
| colección (collection) | **raccolta** | `errDescarga.coleccion`, `ayuda.listaFormatos`, README | No «collezione». |
| dirección web | **indirizzo (web)** | `direccionWeb`, `misFuentes`, `olvidarDireccion` | No «URL» en la interfaz. |
| enlace de compartir | **link di condivisione** | `ayuda.enlaces`, README | «Link» invariable. |
| reducir al guardar (resize) | **ridimensionare** / «Ridimensionamento…» | `reducidas`, `infoReducida`, `fases.reduciendo` | No «ridurre» suelto (se confunde con rebajar la calidad o el precio). |
| álbum | **album** (invariable, m.) | `crearAlbum`, `album`, README | Sin tilde. |
| Administrar fotos | **Gestisci foto** | `administrarFotos`, README | |
| museo / vía (crédito de la obra) | **Museo** · **tramite** X | `infoMuseo`, `via` | «Autore · Museo · tramite Wikimedia». |
| crédito de la obra en pantalla | **didascalia** | README | No «credito». |
| Mis equipos / equipo | **Le mie squadre** / **squadra** (f.) | `misEquipos`, `nEquipos`, `ninguno` | `ninguno` = «Nessuna» (concuerda con *squadra*). |
| EN VIVO / Final / Aplazado / Descanso / Prórroga | **LIVE** / **Finale** / **Rinviata** / **Intervallo** / **Suppl.** | `enVivo`, `finalPartido`, `aplazado`, `descanso`, `prorroga` | Como en Sky Sport y Diretta.it. «Rinviata» concuerda con *partita*. Cuartos «Q1…», tiempos de hockey «T1…». |
| espacio insuficiente | **Spazio insufficiente** | `errEspacio` | |
| índice (de colecciones) | **indice** | `indiceDetalle`, `nColecciones`, `indiceTitulo`, README | |
| caché rotativa | **cache a rotazione** | `rotativa*`, `guardarRotativa`, `dejarDeRotar`, README | Las obras nuevas sustituyen a las más antiguas |
| obras guardadas | **opere salvate** | `obrasGuardadas`, `nObrasGuardadas` | «opera» como en `nObras` |
| renovar / conservar (obra) | **rinnovare** / **conservare** | `renovarAhora`, `conservarObra`, `obraConservada` | «aggiornare» solo para la lista (`actualizarLista`) |
| pared / wall (1.12.0) | **Parete** | `pared`, `paredes.*`, README | El fondo detrás del cuadro; «Ninguna» = sin pared (el paspartú llena la pantalla). Por revisar |
| ocultar por inactividad / hide when idle (1.12.0) | **Nascondi se inattivo** | `ocultarSinUsar`, README | Oculta widgets y crédito; distinto de atenuar (`despuesDe`). Por revisar |
| sonando / playing (1.12.0) | **In riproduzione** | `sonando` | Delante del detalle de la emisora que suena. Por revisar |
| editar álbum / edit album (1.12.1) | **Modifica album** | `editarAlbum`, README | Opciones de un álbum (▶ en la lista, o panel ◀). Por revisar |
| quitar esta foto / remove this photo (1.12.1) | **Rimuovi questa foto** | `quitarEstaFoto`, README | Sacar del álbum, nunca borrar el archivo: no usar el mismo verbo que `eliminarAlbum`. Por revisar |
| cambiar nombre, eliminar álbum / rename, delete album (1.12.1) | **Rinomina** · **Elimina album** | `cambiarNombre`, `eliminarAlbum` | Por revisar |

## Formato

- **Tono**: imperativo en «tu» («Premi», «Scegli»), frases breves, sin primera persona de la app (nada de «mostro», «riproverò»).
- **Mayúsculas**: solo la inicial en menús y avisos; `diasAbrev` en MAYÚSCULAS; la app pone en mayúscula la primera letra de la fecha larga.
- **Fechas**: orden «giorno + n + mese»; el día 1 va con ordinal: «1°» («Lunedì 1° gennaio», «lun 1° gen», «… · sett. 2»). Semana ISO con «sett.». `set` = settembre. AM/PM en mayúsculas (en Italia domina el 24 h).
- **Porcentajes**: sin espacio, «45%» (no «45 %»). Vale para `porcentaje`, `descargandoVideo` y el README.
- **Plurales**: `nFotos` y `nVideos` invariables («0 foto», «1 foto», «3 foto»); `nSeleccionados` («selezionato/i») y `nCanciones` («brano/brani») con singular en 1. Duraciones: «15 s», «2 min», «1 h».
- **Comillas**: «…» en textos de usuario; en JS, escapar el apóstrofo (`l\'aurora`) o usar comillas dobles.

## Colisiones y cómo se resolvieron

| Colisión | Resolución |
|---|---|
| **Posizione** (reloj) vs ubicación (ciudad) | Había dos filas «Posizione» (raíz y «Orologio e meteo»). `ubicacion` pasó a **Località**; `posicion` sigue **Posizione**. |
| **Quadro** (modo) vs **cornice** (marco) | «Quadro» es solo el modo de presentación con una obra; el marco físico es «cornice» (`marco`, `marcos.*`). Las descripciones dicen «incorniciata con passepartout». |
| **Presentazione** vs pantalla del clima | «Presentazione» es solo el submenú de modo (Schermo intero / Quadro / Galleria). El clima nunca se llama así: «meteo», «layout del meteo», «Card/Barra/Colonna». |
| **Galleria** (modo de pared) vs gallerie d'arte | El modo es «Galleria» (varias obras enmarcadas en la pared). Las gallerie d'arte y dello spazio (NGA, Cleveland, NASA) se citan siempre con el complemento «d'arte» o «dello spazio»; el panel ◀ distingue «Intera» / «Incorniciata». |
| **TV** vs televisor | Siempre «TV» (`origen.tv`, `soloEnTv`, README); nunca «televisore». |
| **in streaming** vs en línea | «In streaming» en app y README; el README no usa «online» para los videos. |
| **Scheda** vs card | `opciones.diseno.tarjeta` = «Card · 3 giorni» (README y alt de la captura igual); «scheda» queda fuera de la UI. |
| **Fonte** vs **carattere** | «Carattere» = tipografía; «Fonte» = procedencia de la obra. |
| **Indietro** vs Return | Una sola palabra para la tecla en README y app. |
| **Elimina** vs **Rimuovi** | Elimina = borrar un ambiente; Rimuovi = sacar una radio de preferiti. |
| **Luminosità** vs livello | El README usa «luminosità a riposo» (nombre de la opción), no «livello a riposo». |
| **Le mie foto** (`misFotos`, `destino.foto`) vs carpeta «Le mie foto» del modo Art de Samsung | El README ya distingue las dos con «nella modalità Art» en «Limitazioni note». No hace falta cambiar nada, pero mantener esa precisión siempre que se nombren las dos. |
