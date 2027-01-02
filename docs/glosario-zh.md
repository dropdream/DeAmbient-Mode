# Glosario chino simplificado (zh-CN) de DeAmbient Mode

Para futuros traductores o revisores del idioma `zh` (bloque `zh` de `ambiente/js/i18n.js`, `README.zh-CN.md`, y los campos `zh` de `ambiente/data/catalogo.js` y `ambiente/js/settings.js`). Fijado en la revisión nativa de 1.9.0. Las columnas de límite de caracteres están en `.pane/prompts/i18n-claves.md` (un carácter CJK ocupa unos 2 latinos).

## Términos fijados

| Concepto (es/en) | Término zh-CN | Dónde se usa | Notas |
|---|---|---|---|
| Ambiente / Ambient Mode (ambience) | 氛围 / 氛围模式 | Raíz del menú, `ambientes`, `crearAmbiente`, `eliminarAmbiente`, README | Como Samsung CN. «Escena» no se usa como término de usuario. |
| Mis ambientes / My ambiences | 我的氛围 | `misAmbientes`, `grupos.mios` | Una sola clave `misAmbientes` en el bloque. |
| Paspartú / Mat | 卡纸 | `paspartu`, `modosDetalle.cuadro`, README | Grosor = 卡纸宽度 (窄 / 中 / 宽). Colores: 白色, 米白 (crema), 黑色, 灰色, 绿色, 蓝色. |
| Marco / Frame (el marco físico) | 画框 | `marco`, panel ◀, README | SOLO para el marco. Ver colisión 1. |
| Modo Cuadro / Framed (una obra) | 单幅装框 | `modos.cuadro`, README (*单幅装框*) | Coherente con `modosArte.enmarcada` = 装框. |
| Modo Galería / Gallery wall | 画廊墙 | `modos.galeria`, README | Ver colisión 2. |
| Pantalla completa / Full screen | 全屏 | `modos.pantalla` | |
| Presentación | 展示方式 | `presentacion` | Es el submenú de modo de visualización; no es la pantalla del clima. Ver colisión 3. |
| Galería de arte/espacio / art gallery | 画廊 (艺术画廊 / 太空画廊) | `cargandoGaleria`, `sinGaleria`, README, nombres en `settings.js` | No usar 图库 (suena a fototeca del sistema). |
| Ubicación (ciudad del clima) | 位置 | `ubicacion` | Ver colisión 4. |
| Posición del reloj en pantalla | 屏幕位置 | `posicion` | Las opciones siguen siendo 左下, 右下, 左上, 右上, 居中. |
| Atenuación / atenuar | 调暗 | `atenuacion`, `atenuarDeNoche` (夜间调暗), `despuesDe` | Brillo = 亮度; brillo en reposo = 闲置亮度; noche = 夜间. |
| Pantalla negra | 黑屏 | `pantallaNegra` | |
| En línea / Streaming | 在线播放 | `videoEnLinea`, `videoSoloEnLinea`, `detalleGuardarVideos` | Ver colisión 5. |
| TV / televisor | 电视 | `origen.tv`, `soloEnTv`, `descargandoVideo`, README | Siempre 电视 (no 电视机, no TV). Samsung/The Frame se dejan en latino. |
| Memoria USB | U盘 | `conectaUsb`, `conectaUsbMusica`, README | Sin espacio alrededor de «U盘». «USB» suelto se conserva en `origen.usb` y en `miMusica` (我的音乐（USB）). Evitar «USB 闪存盘». |
| Mando a distancia | 遥控器 | `sinUsarMando`, README | |
| Emisora / radio | 电台 | `radios`, `buscarRadio`, `errorRadio` | Favoritas = 收藏 (añadir: 添加到收藏; quitar: 取消收藏). |
| Reloj digital | 电子 (电子 24h / 电子 12h) | `opciones.tipo` | Para no chocar con 数字刻度 (Numerals). |
| Pronóstico (estilo de reloj) | 天气预报 | `opciones.tipo.pronostico` | «预报» solo no se entiende como nombre de reloj. |
| Creador (Acerca de) | 开发者 | `creador` | Distinto de `infoAutor` = 作者 (autor de la obra). |
| Licencia (de la obra) | 许可协议 | `infoLicencia` | «许可» solo es ambiguo («permiso»). |
| Sin resultados | 未找到结果 | `sinResultados` | |
| Cielo despejado (también de noche) | 晴 | `clima.despejado`, `clima.nocheDespejada` | Las apps chinas muestran 晴 también de noche; el icono ya distingue luna/sol. |
| Parcial / nublado | 多云 / 阴 | `clima.parcial`, `clima.nublado` | Tormenta = 雷阵雨. |
| Apagar la música (fila-acción) | 关闭音乐 | `sinMusica` | `musicaApagada` y `desactivada` = 已关闭 (estado). |
| Música (interruptor «En pantalla») | 音乐 | `mostrarMusica` | Está bajo la sección 屏幕显示 (`enPantalla`), junto a 日期 y 天气: no repetir «屏幕显示». |
| Descargar contenido | 下载内容 | `descargarContenido`, README | Sección = 下载 (`seccionDescargas`). |
| Lo descargado (fila/submenú) | 已下载内容 | `loDescargado`, `borrarLoDescargado`, README | «已下载» suelto solo como estado o grupo de fotos (`fotosDescargadas`). |
| Dirección web | 网址 | `direccionWeb`, `misFuentes` (我的网址), `errDescarga` | No «地址» ni «URL». Enlace de compartir = 分享链接; enlace directo = 直接链接. |
| Colección (JSON) | 合集 | `errDescarga.coleccion`, `ayuda`, README | |
| Álbum | 相册 | `album`, `crearAlbum`, README | |
| Favoritas (fotos) | 收藏 | `misFotosDetalle`, `sinFavoritas`, `soloFavoritas` | Igual que en radios. |
| Administrar fotos / Mis fotos | 管理照片 / 我的照片 | `administrarFotos`, `misFotos` | |
| Reducir (foto al guardar) | 缩小 | `reducidas`, `infoReducida`, `fases.reduciendo` | No «压缩» (sugiere pérdida de calidad/compresión). |
| Fondos animados / animación | 动态背景 / 动画 | `destino`, `destinoCorto` | WebP animado = 动态 WebP. |
| Procedencia / vía | 来源 | `via`, `infoProcedencia` | Museo = 博物馆. |
| Fases en curso | «…中…» | `fases`, `cancelando` | 连接中… / 下载中… / 检查中… / 缩小中… / 取消中…. |
| Mis equipos / equipo | 我的球队 / 球队 | `misEquipos`, `nEquipos` (n 支球队) | Clasificador 支. |
| Estados del partido | 进行中 / 已结束 / 已推迟 / 中场休息 / 加时 | `enVivo`, `finalPartido`, `aplazado`, `descanso`, `prorroga` | Estados con «已…». |
| Cuarto / periodo | 第N节 (sin espacios) | `cuarto`, `tercio` | Excepción al espaciado, como las fechas. Vale para baloncesto, fútbol americano y hockey. |
| Fútbol americano / hockey | 美式橄榄球 / 冰球 | `deportes` | |
| índice (de colecciones) | **索引** | `indiceDetalle`, `nColecciones`, `indiceTitulo`, README | |
| caché rotativa | **轮换缓存** | `rotativa*`, `guardarRotativa`, `dejarDeRotar`, README | «轮换»: las obras nuevas sustituyen a las más antiguas |
| obras guardadas | **保存的作品数** | `obrasGuardadas`, `nObrasGuardadas` | Contador de obras: 件 |
| renovar / conservar (obra) | **更新** / **保留** | `renovarAhora`, `conservarObra`, `obraConservada` | «刷新» solo para la lista (`actualizarLista`) |
| pared / wall (1.12.0) | **墙面** | `pared`, `paredes.*`, README | El fondo detrás del cuadro; «Ninguna» = sin pared (el paspartú llena la pantalla). Por revisar |
| ocultar por inactividad / hide when idle (1.12.0) | **无操作时隐藏** | `ocultarSinUsar`, README | Oculta widgets y crédito; distinto de atenuar (`despuesDe`). Por revisar |
| sonando / playing (1.12.0) | **播放中** | `sonando` | Delante del detalle de la emisora que suena. Por revisar |
| editar álbum / edit album (1.12.1) | **编辑相册** | `editarAlbum`, README | Opciones de un álbum (▶ en la lista, o panel ◀). Por revisar |
| quitar esta foto / remove this photo (1.12.1) | **移除这张照片** | `quitarEstaFoto`, README | Sacar del álbum, nunca borrar el archivo: no usar el mismo verbo que `eliminarAlbum`. Por revisar |
| cambiar nombre, eliminar álbum / rename, delete album (1.12.1) | **重命名** · **删除相册** | `cambiarNombre`, `eliminarAlbum` | Por revisar |

## Tipografía y formato

| Tema | Regla |
|---|---|
| Espacios | Espacio de medio ancho entre cifras/latín y hanzi (`3 张照片`, `含 MP3 的`, `5 秒`), salvo antes de `%` (`100%`, `45%`), en fechas (`1月5日`), en marcadores (`第4节`) y en `U盘`. En el README, igual: `100% 时`, `0% = 黑屏`. |
| Puntuación | Comillas “…” para nombres (`删除“x”`). Dos puntos de ancho completo `：` tras etiquetas y avisos (`已收藏：x`, `已创建氛围：x`, `无法播放：x`). Tras un punto chino `。` no se deja espacio. |
| Mayúsculas | El chino no distingue; los nombres propios latinos (DeAmbient Mode, Samsung, Apps2Samsung, MP3, OK) se conservan tal cual. |
| Fechas | `1月5日 星期一` (larga) / `1月5日 周一` (corta) / `… · 第2周` (semana ISO). Los días abreviados del pronóstico son `周日…周六` (2 caracteres, caben en las columnas de 28–32 px). |
| Horas | `上午` / `下午` van ANTES de la hora (`下午 3:20`). |
| Plurales | El chino no tiene plural: una sola forma con clasificador (`n 张照片`, `n 个视频`, `已选 n 项`, `n 首歌`). 0, 1 y varios se escriben igual. |
| Registro de UI | «位于…» para ubicaciones descriptivas (`位于顶部或底部，与时钟相对`); evitar «在…» suelto. «关闭后…» en lugar de «关闭：…» para las frases (el «：» es para etiquetas de avisos). |

## Colisiones que señaló el revisor y cómo se resolvieron

1. **画框: modo Cuadro vs. Marco.** Antes `modos.cuadro` y `marco` eran ambos «画框». Ahora: modo Cuadro = **单幅装框** (una sola obra, enmarcada), marco físico (panel ◀) = **画框**. Aplica también al README (*单幅装框*, captura «全屏、单幅装框或画廊墙», tabla de archivos). En el texto corrido, «画框» queda solo cuando se habla del marco físico o de las obras enmarcadas.
2. **画廊: modo Galería vs. galerías de arte.** El modo Galería (gallery wall) pasa a **画廊墙**; **画廊** queda reservado a las galerías de arte y espacio. `cargandoGaleria` y `sinGaleria` usan 画廊 (antes «图库», que suena a fototeca). Los nombres de galerías en `settings.js` no cambian de término.
3. **Presentación vs. pantalla del clima.** «展示方式» es el submenú de modo de visualización (Pantalla completa / Cuadro / Galería). La pantalla del clima se llama 天气布局 (`disenoClima`); no se usan 展示 ni 显示 para ella. `enPantalla` = 屏幕显示 es solo el rótulo de sección de los interruptores.
4. **位置: Ubicación vs. Posición.** `ubicacion` (ciudad) = 位置; `posicion` (dónde va el reloj) = **屏幕位置**, para no tener dos filas «位置» en la raíz y en los títulos.
5. **En línea / streaming.** «在线播放» (no «在线» a secas ni «流媒体») para el video que se ve sin guardar; «流媒体» se reserva para servicios como Spotify (README, Límites conocidos).
6. **TV / televisor.** Siempre 电视. «TV» latino solo en marcas (The Frame, Samsung) y nombres de modelo.
7. **USB.** «U盘» para el dispositivo (frase de ayuda y README); «USB» solo como rótulo de origen y en `miMusica`.
8. **作者.** Es `infoAutor` (autor de la obra); el creador de la app (`creador`) pasa a **开发者**. En el README, «作者：ECEDO» de la sección de créditos se mantiene (es la atribución del proyecto).

## Nombres de ambientes

Se mantienen iguales en `catalogo.js` y README: 多云的天空 (id `nubes`; «云天» no era natural), 薄雾中的树林, 平静的大海, 光斑灯影, 流动的色彩, 圣诞节. Galerías (`settings.js`): 风景画, 印象派, 海与河, 静物与花卉, 城市与建筑, 北斋版画, 精选绘画, 星云, 星系, 从太空看地球 (id `nasa-tierra`; antes «太空看地球», sin preposición).
