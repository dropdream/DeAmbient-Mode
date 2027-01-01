# Glosario de francés (fr) · DeAmbient Mode 1.9.0

Para futuros traductores y revisores del idioma francés. Fuente: revisión nativa de 1.9.0. Interfaz con infinitivo en las etiquetas de menú («Supprimer l’ambiance», «Rechercher une ville…») y vouvoiement en las frases y avisos («Appuyez sur ▶…», «Branchez une clé USB…»). El README también usa «vous».

## Términos fijados

| Concepto (es/en) | Término en francés | Dónde se usa | Notas |
|---|---|---|---|
| ambiente / ambience (modo, escena) | **ambiance** (f.) | `ambientes`, `crearAmbiente`, `misAmbientes`, `eliminarAmbiente`, `grupos.mios`, README | «Mode Ambiance» es el nombre de Samsung. Siempre «ambiance(s)»; no combinar con «scène» ni «thème». Aurora → **Aurore** (`escenas.aurora`) |
| paspartú / mat | **passe-partout** (m., invariable) | `paspartu`, `grosorPaspartu`, `modosDetalle`, README | Siempre con guion |
| marco (moldura) / frame | **cadre** | `marco`, `marcos.*`, README | Solo para el marco físico; nunca como nombre de modo |
| modo cuadro / framed | **Tableau** | `modos.cuadro`, README («*Tableau*») | Modos: Plein écran · Tableau · Galerie |
| enmarcada / entera (galerías de arte) | **Encadrée** / **Entière** | `modosArte.*`, README | «Encadrée» = con passe-partout; no confundir con el modo «Tableau» |
| presentación | **Présentation** | `presentacion`, README | Es el submenú plein écran/tableau/galerie; para el clima se usa «Affichage» |
| diseño del clima | **Affichage météo** | `disenoClima`, README | «Affichage» queda reservado al clima; nunca «Présentation» |
| galería de pared (modo) | **Galerie** (modo) / **mur de cadres** (en prosa) | `modos.galeria`, README | Las galerías de arte y espacio son «Galeries d’art et de l’espace» (también «Galerie» en `cargandoGaleria`); el contexto las distingue. El alt de imagen usa «tableau ou galerie» |
| ubicación / location | **Lieu** | `ubicacion` | Posición del reloj en pantalla: **Position** |
| atenuación / dimming | **Atténuation** | `atenuacion`, `atenuarDeNoche`, `despuesDe` | «Atténuer la nuit», «Atténuer après» |
| brillo | **Luminosité** | `brillo`, `nivelNoche`, `nivelInactivo` | |
| en reposo / idle | **au repos** | `nivelInactivo`, README | «Luminosité au repos». Evitar «veille» (standby/salvapantallas, que la app desactiva) |
| sin usar el mando | **En cas d’inactivité** | `sinUsarMando` | «Sans télécommande» se leería «sin mando físico» |
| intervalo de cambio | **Intervalle** | `cambiarCada`, README | No «fréquence de changement» |
| en línea (video) / streaming | **en streaming** | `videoEnLinea`, `videoSoloEnLinea`, `detalleGuardarVideos`, README | Nunca «en ligne» para los videos (en TV el espectador entiende «streaming») |
| guardar / descargar | **Enregistrer** / **Télécharger** | `guardarVideos`, `descargandoVideo` | «Enregistrer les vidéos sur la TV» (ajuste); «Téléchargement sur la TV… 45 %» (progreso) |
| TV / televisor | **TV** | `soloEnTv`, `origen.tv`, `guardarVideos`, README | «sur la TV», «Cette TV»; no «téléviseur» ni «télé» |
| buscar | **Rechercher** | `buscarCiudad`, `buscarRadio`, `buscarDeNuevo`, `buscando` | Nunca «Chercher» en la interfaz |
| radio / emisora | **radio** (ajuste) / **station** (elemento) | `radios`, `buscarRadio`, `sinDecodificador` | En avisos largos, «vidéo et radio» |
| favoritas | **Favoris** (m.) | `favoritas`, `anadirFavorita`, `quitarFavorita`, `favorita*`, README | «Ajouter aux favoris», «Retirer des favoris»; avisos en masculino genérico: «Ajouté aux favoris : …» |
| ajustes | **réglages** | `sinAjustes` | Samsung usa «Paramètres»; aquí «réglages» como en Apple/Google TV |
| eliminar | **Supprimer** | `eliminarAmbiente`, `eliminado` | «Ambiance supprimée : …» (concuerda y dice qué se borró) |
| seleccionar / elegir | **Sélectionner** (lista) · **Choisir** (acciones) | `marcarTodo`, `quitarTodo`, `nSeleccionados` | Pareja «Tout sélectionner» / «Tout désélectionner» |
| información | **Informations** | `infoObra`, `sinInfo` | Nunca «infos» en la interfaz ni en el README |
| autor (obra) | **Artiste** | `infoAutor`, README | Coincide con «Artist» en en y con «titre, artiste, date» del README |
| mando | **télécommande** | `pistaMenu`, README | |
| tipografía / fuente | **Police** | `fuente`, README | Valores: Géométrique, Élégante, Classique, Arrondie, Condensée, Machine à écrire |
| reloj | **Horloge** | `relojClima`, `tipoReloj` | |
| clima | **Météo** | `mostrarClima`, `disenoClima` | |
| noche despejada | **Nuit claire** | `clima.nocheDespejada` | Pareja de «Dégagé» (día) |
| nevadas / chubascos | **Averses de neige** / **Averses** | `clima.nevadas`, `clima.chubascos` | «Neige» (`nieve`) = nieve en general |
| protección anti-quemado | **Protection contre la rémanence** | README | «Protection de l’écran» es vago |
| descargar contenido / download content | **Télécharger du contenu** | `descargarContenido`, README | «Télécharger» se reserva para descargar de la red; guardar en la TV sigue siendo «Enregistrer» |
| lo descargado / downloaded | **Contenu téléchargé** (entrada) · **Téléchargements** (sección, plural) · **Téléchargées** (fotos) | `loDescargado`, `seccionDescargas`, `borrarLoDescargado`, `fotosDescargadas` | |
| dirección web / web address | **adresse web** · «Mes adresses» | `direccionWeb`, `misFuentes`, `olvidarDireccion` | No «URL» ni «lien» en los menús; «lien» solo para enlaces de compartir («Liens de partage») |
| administrar fotos | **Gérer les photos** | `administrarFotos`, README | |
| álbum | **album** (m.) | `crearAlbum`, `album`, README | «Créer un album» |
| reducida al guardar / reduciendo | **réduite** (resultado) · **Redimensionnement…** (fase) | `reducidas`, `infoReducida`, `fases.reduciendo` | «Réduction» sola = descuento |
| museo / vía | **Musée** · **via** | `infoMuseo`, `via` | «via» en minúscula, sin cursiva |
| Mis equipos | **Mes équipes** (f.) · carte (tarjeta) | `misEquipos`, `mostrarTarjeta`, `ninguno` («Aucune») | «carte» va con «Afficher la carte» dentro de *Mes équipes*: el contexto evita leerla como «mapa» |
| en vivo / final / aplazado / descanso / prórroga | **EN DIRECT** · **Terminé** · **Reporté** · **Mi-temps** · **Prolong.** | marcador de la tarjeta | Periodos: **QT1–QT4** (quart-temps, baloncesto/NFL), **P1–P3** (hockey) |
| unidades de tamaño | **Ko**, **Mo** (con NBSP y coma decimal) | `errEspacio`, `errGrande`, `tam()` | Nunca KB/MB en francés |
| índice (de colecciones) | **index** | `indiceDetalle`, `nColecciones`, `indiceTitulo`, README | |
| caché rotativa | **cache tournant** | `rotativa*`, `guardarRotativa`, `dejarDeRotar`, README | «tournant»: las obras nuevas sustituyen a las más antiguas |
| obras guardadas | **œuvres gardées** | `obrasGuardadas`, `nObrasGuardadas` | «œuvre» como en `nObras` |
| renovar / conservar (obra) | **renouveler** / **garder** | `renovarAhora`, `conservarObra`, `obraConservada` | «actualiser» solo para la lista (`actualizarLista`) |
| pared / wall (1.12.0) | **Mur** | `pared`, `paredes.*`, README | El fondo detrás del cuadro; «Ninguna» = sin pared (el paspartú llena la pantalla). Por revisar |
| ocultar por inactividad / hide when idle (1.12.0) | **Masquer si inactif** | `ocultarSinUsar`, README | Oculta widgets y crédito; distinto de atenuar (`despuesDe`). Por revisar |
| sonando / playing (1.12.0) | **En lecture** | `sonando` | Delante del detalle de la emisora que suena. Por revisar |
| editar álbum / edit album (1.12.1) | **Modifier l’album** | `editarAlbum`, README | Opciones de un álbum (▶ en la lista, o panel ◀). Por revisar |
| quitar esta foto / remove this photo (1.12.1) | **Retirer cette photo** | `quitarEstaFoto`, README | Sacar del álbum, nunca borrar el archivo: no usar el mismo verbo que `eliminarAlbum`. Por revisar |
| cambiar nombre, eliminar álbum / rename, delete album (1.12.1) | **Renommer** · **Supprimer l’album** | `cambiarNombre`, `eliminarAlbum` | Por revisar |

## Colisiones señaladas por el revisor y cómo se resolvieron

1. **Cuadro vs Marco.** La versión anterior traducía ambos «Cadre». Ahora el modo es **Tableau** (obra enmarcada en la pared) y el marco físico es **Cadre**. Si se quisiera conservar «cadre photo», habría que cambiar `marco` a «Bordure» (peor).
2. **Presentación vs pantalla del clima.** «Présentation» solo para plein écran/tableau/galerie; el diseño del clima es «Affichage météo».
3. **Galería (modo) vs galerías de arte.** El modo se llama «Galerie»; las colecciones, «Galeries d’art et de l’espace». No hay término distinto en la interfaz: el contexto del menú las separa; en prosa, «mur de cadres» para el modo.
4. **En línea vs streaming.** «En streaming» en las tres claves y en el README; «en ligne» queda para «connecté a Internet» (p. ej. «la première fois qu’elle est en ligne»).
5. **Buscar.** `Chercher` y `Rechercher` convivían: ahora solo **Rechercher**.
6. **Favoritas.** «Favorites» (rótulo) frente a «favoris» (filas) leía como dos conceptos: ahora **Favoris** en todo.
7. **Reposo vs veille.** «Veille» = standby o salvapantallas (que la app desactiva): se usa «au repos».
8. **TV / televisor.** Siempre «TV» (la marca Samsung y el menú de la TV usan «TV»).
9. **Aurora.** El ambiente se llama «Aurore» (también en `sinDecodificador`: «l’aurore»).

## Tipografía, mayúsculas, fechas y plurales

- **Espacio insecable (U+00A0)** antes de `:` `;` `?` `!` `%` `»` y después de `«`; también en «24 h», «1 h», «10 min», «15 s» para que no se partan en dos líneas.
- **Apóstrofo tipográfico ’** en todos los textos (no `'`); en el código JS no necesita escape.
- **Mayúsculas:** etiquetas de menú con mayúscula inicial solo en la primera palabra («Luminosité au repos»). La fecha larga se muestra «Lundi 5 janvier» (la app pone la mayúscula; en prosa iría en minúscula).
- **Fechas:** «1er» solo en la fecha larga y con semana; la corta es «lun. 5 janv.». Meses cortos con punto salvo mars, mai, juin, août. Días abreviados: dim., lun., mar., mer., jeu., ven., sam.
- **Plurales:** 0 y 1 en singular («0 photo», «1 photo», «2 photos»); lo mismo en `nVideos`, `nSeleccionados`, `nCanciones`.
- **Formato horario:** 24 h; AM/PM solo en el modo 12 h.
- **Comillas:** « » con espacio insecable (`eliminar`).
