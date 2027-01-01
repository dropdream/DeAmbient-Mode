# Glosario coreano (ko) de DeAmbient Mode

Para futuros traductores del coreano. Revisiones nativas de 1.9.0 y 1.10.0 aplicadas a `ambiente/js/i18n.js` (bloque `ko`) y `README.ko.md`. Los términos de abajo están fijados: usar el mismo en la app y en el README.

Registro: 해요체. Peticiones con -세요, avisos con -어요, rótulos en sustantivo (sin verbo). Los símbolos ▶ ▲ ▼ ★ · … y las marcas (DeAmbient Mode, USB, OK, MP3, Samsung, Apps2Samsung) no se traducen.

## Términos fijados

| Concepto (es/en) | Término en coreano | Dónde se usa | Notas |
|---|---|---|---|
| ambiente / ambience | 앰비언트 | `ambientes`, `grupos.mios` (내 앰비언트), `crearAmbiente` (앰비언트 만들기), `creado` | Como «앰비언트 모드» de Samsung. En el README igual. |
| ubicación (ciudad) / location | 지역 | `ubicacion` | Samsung usa 지역 para la ciudad del tiempo. No usar 위치 (ver colisiones). |
| posición del reloj / position | 위치 | `posicion` | Solo para la posición del reloj en pantalla. |
| estilo de reloj / clock style | 시계 스타일 | `tipoReloj`, README | No 시계 종류. |
| paspartú / mat | 매트 | `paspartu`, `grosorPaspartu` (매트 두께), `modosDetalle.cuadro` (매트를 두른) | «Con paspartú» = 매트를 두른, igual en app y README. |
| modo Cuadro / framed | 액자 (작품) | `modos.cuadro`, `modosArte.enmarcada` | Una obra enmarcada. |
| marco / frame | 프레임 | `marco`, `marcos.*` | Solo el marco del cuadro. |
| modo Galería / gallery wall | 갤러리 월 | `modos.galeria` | Distinto de las galerías de arte. |
| galerías de arte / espacio | 아트 갤러리 / 우주 갤러리 | README, ambientes | Nunca solo «갤러리» para el modo de pared. |
| presentación / presentation | 표시 방식 | `presentacion` | No confundir con la pantalla del clima (ver colisiones). |
| atenuación / dimming | 어둡게 하기 | `atenuacion`, `quitarAtenuacionNoche`, `despuesDe` (어둡게 하기까지) | De noche: 야간. |
| brillo de noche / en reposo | 야간 밝기 / 대기 시 밝기 | `nivelNoche`, `nivelInactivo` | |
| barra / columna (clima) | 가로 / 세로 | `opciones.diseno.barra` (가로 · 5일), `columna` (세로 · 5일), README | No 바 (suena a «bar»). |
| en línea / streaming | 스트리밍 | `videoEnLinea`, `videoSoloEnLinea` | No 온라인. |
| guardar en la TV | TV에 저장 | `guardarVideos`, `descargandoVideo` (TV에 저장 중…) | No «TV로 다운로드». |
| TV / televisor | TV | Todo el texto | «이 TV» en avisos. Samsung dice TV, no 텔레비전. |
| emisora (radio) | 방송국 | `sinDecodificador`, README | Sección: 라디오. No 방송 a secas. |
| favoritas | 즐겨찾기 | `favoritas` y derivadas | |
| espacio al escribir | 띄어쓰기 | `pistaEspacio` | No 공백. |
| tipografía / font | 글꼴 | `fuente` | Opciones por estilo: 기하학체, 엘레강트, 클래식체, 둥근체, 좁은체, 타자기체. |
| mayúsculas | — | — | El coreano no tiene mayúsculas: no hay que cuidarlas. |
| colores | siempre -색: 흰색, 크림색, 검은색, 회색, 초록색, 파란색, 금색 | `paspartus.*`, `marcos.*` | Excepción: 나무 (madera). |
| encendido / apagado | 켜짐 / 꺼짐 | `si`, `no`, `musicaApagada` | Desactivado: 사용 안 함. En el README, el interruptor de la TV: 켜기 / 끄기. |
| fechas | «1월 5일 월요일» | `fecha`, `fechaCorta` («1월 5일 (월)»), `fechaSemana` («1월 5일 월요일 · 2주차») | Sin paréntesis cuando recibe el día completo. |
| am / pm | 오전 / 오후 | `am`, `pm` | Van **delante** de la hora («오후 11:30»). |
| plurales | sin plural | `nFotos` (사진 3장), `nVideos` (동영상 3개), `nSeleccionados` (3개 선택됨), `nCanciones` (3곡) | Contadores: 장 (fotos), 개 (videos/elementos), 곡 (canciones). 0 queda bien. |
| continuar (asistente) | 다음 | `continuar` | Como el botón de los asistentes de Samsung. |
| no se encontró | …을/를 찾지 못했어요 | `sinFotos`, `noHayMusica` | Resultado de una búsqueda, no «no hay». |
| con conexión | 인터넷 연결 | `sinConexion`, `sinGaleria`, `errDescarga.red` | Mismo término en todos. |
| descargar / download | 다운로드 | `descargarContenido`, `seccionDescargas`, `loDescargado` (다운로드한 항목) | Para traer contenido de internet. «Guardar videos de los ambientes» sigue siendo **TV에 저장**. |
| contenido | 콘텐츠 | `descargarContenido` | No 컨텐츠. |
| dirección web | 웹 주소 | `direccionWeb`, `misFuentes` (내 웹 주소) | Nunca «주소» a secas en rótulos (se lee como dirección postal). |
| borrar archivos / olvidar dirección | 삭제 / 지우기 | `borrarLoDescargado` / `olvidarDireccion` | 삭제 = archivos en la TV; 지우기 = quitar de la lista. |
| reducir (tamaño de foto) | 크기 조정 / 줄이다 | `fases.reduciendo` (크기 조정 중…), `reducidas`, `infoReducida` | `reducidas`: 화면 크기에 맞게 줄인 사진 N장. |
| álbum / administrar fotos | 앨범 / 사진 관리 | `album`, `crearAlbum`, `administrarFotos` | |
| museo (ficha de obra) | 소장처 | `infoMuseo` | No 박물관. |
| dónde se ve | 보는 곳 | `infoDestino` | No 위치 (reservado al reloj). |
| vía (fuente) | X 제공 | `via` | |
| animación / WebP animado | 애니메이션 / 움직이는 WebP | `destinoCorto`, `nombreFormato` | «Fondos animados» = 움직이는 배경. |
| mis equipos / equipo | 내 팀 / 팀 | `misEquipos`, `anadirEquipo` (팀 추가), `quitarEquipo` (팀 제거) | Contador: 팀 (3팀). Avisos en 해요체 (`equipoAnadido`: 팀을 추가했어요). |
| en vivo (marcador) | 경기 중 | `enVivo` | No 생중계 (eso es la retransmisión). |
| final / aplazado / descanso / prórroga | 경기 종료 / 경기 연기 / 하프타임 / 연장 | `finalPartido`, `aplazado`, `descanso`, `prorroga` | |
| cuarto / periodo (hockey) | N쿼터 / N피리어드 | `cuarto`, `tercio` | |
| escudo del equipo | 엠블럼 | README | |
| deportes | 축구, 농구, 미식축구, 야구, 아이스하키 | `deportes` | |
| índice (de colecciones) | **색인** | `indiceDetalle`, `nColecciones`, `indiceTitulo`, README | |
| caché rotativa | **순환 캐시** | `rotativa*`, `guardarRotativa`, `dejarDeRotar`, README | «순환»: las obras nuevas sustituyen a las más antiguas |
| obras guardadas | **저장할 작품 수** | `obrasGuardadas`, `nObrasGuardadas` | Contador de obras: 점 |
| renovar / conservar (obra) | **교체** / **유지** | `renovarAhora`, `conservarObra`, `obraConservada` | «새로 고침» solo para la lista (`actualizarLista`) |
| pared / wall (1.12.0) | **벽** | `pared`, `paredes.*`, README | El fondo detrás del cuadro; «Ninguna» = sin pared (el paspartú llena la pantalla). Por revisar |
| ocultar por inactividad / hide when idle (1.12.0) | **미사용 시 숨기기** | `ocultarSinUsar`, README | Oculta widgets y crédito; distinto de atenuar (`despuesDe`). Por revisar |
| sonando / playing (1.12.0) | **재생 중** | `sonando` | Delante del detalle de la emisora que suena. Por revisar |
| editar álbum / edit album (1.12.1) | **앨범 편집** | `editarAlbum`, README | Opciones de un álbum (▶ en la lista, o panel ◀). Por revisar |
| quitar esta foto / remove this photo (1.12.1) | **이 사진 빼기** | `quitarEstaFoto`, README | Sacar del álbum, nunca borrar el archivo: no usar el mismo verbo que `eliminarAlbum`. Por revisar |
| cambiar nombre, eliminar álbum / rename, delete album (1.12.1) | **이름 변경** · **앨범 삭제** | `cambiarNombre`, `eliminarAlbum` | Por revisar |

## Colisiones señaladas por el revisor y cómo se resolvieron

| Colisión | Resolución |
|---|---|
| **위치 doble**: ubicación (ciudad) y posición (reloj) usaban 위치 | Ciudad = **지역**; posición del reloj = **위치**. |
| **바 / 세로**: «barra» sonaba a «bar» y no formaba pareja con «columna» | **가로 · 5일** / **세로 · 5일** (también en el README, en la tabla de capturas y en `clima.js`). |
| **갤러리 modo vs galerías de arte**: el modo de pared y las galerías de arte eran ambos «갤러리» | Modo = **갤러리 월** (como el README); galerías = **아트 갤러리 / 우주 갤러리**. |
| **Cuadro vs Marco**: 액자 / 프레임 | **액자** = la obra enmarcada con mat (modo Cuadro); **프레임** = solo el marco (panel ◀). `modosDetalle.cuadro` usa 매트를 두른 (igual que el README). |
| **Presentación vs pantalla del clima**: ambas hablan de cómo se muestra algo | Presentación (modo de mostrar fotos) = **표시 방식**; la sección «En pantalla» = **화면 표시**; el clima = **날씨 레이아웃**. Por eso `mostrarMusica` pasa a **음악 정보** (ya está bajo 화면 표시, no repetir «화면에 … 표시»). |
| **TV / televisor y «descargar»**: «TV로 다운로드» indica dirección | **TV에 저장**, la misma palabra (저장) que `videoEnLinea` y `guardarVideos`. |
| **En línea / streaming**: | **스트리밍** en todo; nunca 온라인. |
| **Emisora**: 방송 / 방송국 | **방송국** siempre (también en `sinDecodificador`). |
| **우아한체** («hacerse el elegante») | Error de sentido: ahora **엘레강트** (préstamo habitual en diseño). |
| **Colores** sin -색 (크림, 검정, 초록, 파랑) | Todos con -색; `marcos.negro` también (검은색). |
| **위치 vs «dónde se ve»** (1.10.0): `infoDestino` usaba 표시 위치 | **보는 곳** (el valor es una ruta de menú); 위치 queda reservado a la posición del reloj. |
| **"내 사진" doble** (1.10.0): el de la app (*아트 → 내 사진*) vs el de Samsung Art Mode | En el README, el de Samsung se escribe «아트 모드의 "내 사진"». |
| **am/pm detrás de la hora** (`menu.js` `textoHora`) | Fallo de código, no de traducción: en ko/ja/zh va delante, como ya hace el reloj con `AMPM_ANTES` (`main.js`). Aviso aparte para quien toque `menu.js`. |
