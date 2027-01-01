# Glosario japonés (ja) — DeAmbient Mode 1.9.0

Para futuros traductores o revisores del japonés. Fuente: revisión nativa de 1.9.0, aplicada en el bloque `ja` de `ambiente/js/i18n.js`, en `README.ja.md` y en los nombres de `ambiente/data/catalogo.js`.

## Términos fijados

| Concepto (es/en) | Término en japonés | Dónde se usa | Notas |
|---|---|---|---|
| Ambiente / ambience, Mis ambientes, Crear ambiente | シーン / マイシーン / シーンを作成 | Menú raíz, Crear ambiente, README | No usar アンビエント: choca con el nombre de la app (アンビエントモード). |
| Paspartú / mat | マット | `paspartu`, `grosorPaspartu` (マットの幅), README | Colores todos en katakana: ホワイト / クリーム / ブラック / グレー / グリーン / ブルー. |
| Grosor del paspartú | 狭い / 標準 / 広い | `grosores` | Es un ancho; 細い/太い se reservan para líneas. |
| Marco / frame | フレーム | `marco`, `marcos` | ブラック, ホワイト, 木目, ゴールド, なし. No confundir con el modo 額装. |
| Modo Cuadro / Enmarcada | 額装 | `modos.cuadro`, `modosArte.enmarcada`, README | 額縁 (el objeto marco) no se usa como nombre de modo. |
| Modo Galería (gallery wall) | 壁面ギャラリー | `modos.galeria`, README | Exactamente 7 caracteres, el límite de la fila. |
| Pantalla completa / Entera | 全画面 / 全体表示 | `modos.pantalla`, `modosArte.completa` | |
| Galería de arte / del espacio | アートギャラリー / 宇宙ギャラリー / ギャラリー | `cargandoGaleria`, `sinGaleria`, README | ギャラリー a secas solo para estas galerías, nunca para el modo. |
| Presentación | 表示方法 | `presentacion`, README | No es la pantalla del clima (天気のレイアウト, 縦並び). |
| Ubicación / Posición | 地域 / 位置 | `ubicacion` / `posicion` | Una es la ciudad del clima; la otra, el lugar del reloj en pantalla. |
| Atenuación / atenuar | 減光 / 減光する | Menú Atenuación, README | |
| Noche | 夜間 | `noche`, `nivelNoche`, `brilloNoche`, `atenuarDeNoche` (夜間に減光) | Un solo término para toda la sección. |
| En reposo / sin usar el mando | 待機時 / リモコン無操作時 | `nivelInactivo`, `sinUsarMando`, README | |
| Brillo | 明るさ | `brillo`, `nivelNoche` | |
| Pantalla negra | 黒い画面 | `pantallaNegra`, README | 黒画面 suena a pantalla de error. |
| En línea / streaming | ストリーミング | `videoSoloEnLinea`, `videoEnLinea` (ストリーミング（保存予定）), README | No usar オンライン para el vídeo. |
| TV / televisor | テレビ (en frases) · TV (etiqueta) | `soloEnTv`, `descargandoVideo`, `guardarVideos`, `sinDecodificador`, README | `origen.tv` sigue «TV» (etiqueta de ≤3 caracteres). «Tizen TV» y los comandos mantienen «TV». |
| Emisora / radio | ラジオ局 | `radios`, `sinDecodificador`, README | No usar 放送局 ni ラジオ a secas para una emisora. |
| Favoritas | お気に入り | Menú Música | |
| Memoria USB / mi música | USBメモリ / USBの音楽 | `conectaUsb`, `miMusica` | マイ音楽 se descartó por poco natural. |
| Estilo de reloj | 時計のスタイル | `tipoReloj`, README | 種類 suena a «tipo de aparato». |
| Música en pantalla | 再生中の曲 | `mostrarMusica` | Sustantivo, como 日付 y 天気 en la misma lista de interruptores. |
| Formato de fecha | 長い形式 / 短い形式 / 週番号つき | `opciones.formatoFecha` | Un adjetivo suelto no se entiende como valor de fila. |
| Espacio (tecla) | スペース | `pistaEspacio` | No 空白: es lo que dicen los teclados de TV. |
| Agradecimientos | スペシャルサンクス | `agradecimientos`, README | 謝辞 es de tesis o libro. |
| Orden / cambiar cada | 順序 / 切り替え間隔 | `orden`, `cambiarCada` | Intervalos en 秒 / 分. |
| Descargar contenido / Descargas | コンテンツをダウンロード / ダウンロード | `descargarContenido`, `seccionDescargas`, README | |
| Lo descargado / descargadas | ダウンロード済み | `loDescargado`, `fotosDescargadas`, `misFotosDetalle` | |
| Cancelar (descarga) | キャンセル / キャンセル中… | `cancelarDescarga`, `cancelando`, `errDescarga.cancelada`, README | No usar 中止 (中止中 suena mal). |
| Dirección web / mis direcciones | Webアドレス / 保存したアドレス | `direccionWeb`, `misFuentes`, errores | No usar マイアドレス (se lee como dirección postal o de correo). |
| Fuentes recomendadas | おすすめの入手先 | `ayuda.fuentes`, README | No usar 取得元. |
| Mis fotos / Mis videos | マイ写真 / マイ動画 | `misFotos`, `grupoMisVideos`, `destino` | Como マイシーン. |
| Administrar fotos | 写真の管理 | `administrarFotos`, README | |
| Álbum | アルバム | `album`, `crearAlbum` | |
| Del USB | USBの写真 | `fotosUsb` | Igual que USBの音楽. |
| Museo (ficha de obra) | 所蔵 | `infoMuseo` | Campo de ficha, no lugar. |
| vía X (procedencia) | X 経由 | `via` | |
| Reducida al guardar / Reduciendo | 保存時に縮小 / サイズ調整中… | `infoReducida`, `fases.reduciendo`, `reducidas` | |
| Elementos (contador) | n件 | `nElementos`, `descargadoOk`, `algunosFallaron` | |
| Mis equipos / equipo | マイチーム / チーム (n + チーム) | `misEquipos`, `nEquipos`, README | |
| En vivo / Final / Descanso / Prórroga | ライブ / 試合終了 / ハーフタイム / 延長 | Tarjeta de equipos | |
| Cuarto / Tercio (periodo) | 第nQ / 第nP | `cuarto`, `tercio` | Como en las retransmisiones japonesas. |
| Datos de ESPN (no oficial) | ESPNのデータ（非公式） | `datosEspn`, README | En README: ESPNから取得します (con verbo), y APIキー不要 en vez de キー不要. |
| índice (de colecciones) | **インデックス** | `indiceDetalle`, `nColecciones`, `indiceTitulo`, README | |
| caché rotativa | **ローテーション（キャッシュ）** | `rotativa*`, `guardarRotativa`, `dejarDeRotar`, README | 画面ではキャッシュを省いて「ローテーション」とだけ書く所もある |
| obras guardadas | **保存する作品数** | `obrasGuardadas`, `nObrasGuardadas` | 作品の数え方は「点」 |
| renovar / conservar (obra) | **更新** / **残す** | `renovarAhora`, `conservarObra`, `obraConservada` | 作品が入れ替わるのは「入れ替え」, la lista se «更新» |
| pared / wall (1.12.0) | **壁** | `pared`, `paredes.*`, README | El fondo detrás del cuadro; «Ninguna» = sin pared (el paspartú llena la pantalla). Por revisar |
| ocultar por inactividad / hide when idle (1.12.0) | **操作がないときに隠す** | `ocultarSinUsar`, README | Oculta widgets y crédito; distinto de atenuar (`despuesDe`). Por revisar |
| sonando / playing (1.12.0) | **再生中** | `sonando` | Delante del detalle de la emisora que suena. Por revisar |
| editar álbum / edit album (1.12.1) | **アルバムを編集** | `editarAlbum`, README | Opciones de un álbum (▶ en la lista, o panel ◀). Por revisar |
| quitar esta foto / remove this photo (1.12.1) | **この写真を外す** | `quitarEstaFoto`, README | Sacar del álbum, nunca borrar el archivo: no usar el mismo verbo que `eliminarAlbum`. Por revisar |
| cambiar nombre, eliminar álbum / rename, delete album (1.12.1) | **名前を変更** · **アルバムを削除** | `cambiarNombre`, `eliminarAlbum` | Por revisar |

## Colisiones señaladas y cómo se resolvieron

1. **Cuadro vs Marco**: 額縁 designaba tanto el modo como el objeto marco, que ya es フレーム. El modo pasa a 額装 (también `modosArte.enmarcada` y el README).
2. **Galería (modo) vs galerías de arte/espacio**: ギャラリー tenía dos sentidos. El modo es 壁面ギャラリー; ギャラリー queda para las galerías de arte.
3. **Presentación vs pantalla del clima**: la fila «Presentación» es 表示方法; el diseño del clima es 天気のレイアウト, y la columna de 5 días es 縦並び (no カラム) en app y README.
4. **TV / テレビ**: en frases siempre テレビ; «TV» solo en la etiqueta `origen.tv`, en «Tizen TV» y en comandos.
5. **En línea / streaming**: siempre ストリーミング. `videoEnLinea` se acorta a ストリーミング（保存予定） por el límite de 15 caracteres.
6. **Emisora**: ラジオ局 en toda la app y el README (no 放送局).
7. **Blanco / 白**: los colores de paspartú se escriben todos en katakana, como los marcos.
8. **Atenuación nocturna vs de reposo**: 夜間 (noche) y 待機時 / リモコン無操作時 (sin mando) no se mezclan.

## Tratamiento, tipografía y formato

- **Registro**: etiquetas y valores de fila en forma plana; avisos (toasts) en です・ます (`pistaMenu`, `nadaElegido`, `creado`, `eliminado`, `favoritaAnadida`…).
- **Nombres propios** (escenas, emisoras) van entre 「」: `シーン「X」を作成しました`, `「X」を再生できません`, `チーム「X」を追加しました` (sin `: ` de ancho medio).
- **Puntuación**: `：` y `（）` de ancho completo en textos y README (incluidos `ソフト（明）`, `パブリックドメイン（CC0）`). Excepción: fechas del reloj, `1月5日(月)`, con paréntesis de ancho medio. En README no se tocan bloques de código, rutas ni URLs.
- **Fechas**: `fecha` = «1月5日 月曜日»; `fechaCorta` = «1月5日(月)»; `fechaSemana` = «1月5日(月) · 第2週». `fechaSemana` recibe el día completo y usa solo su primer carácter (`dia.charAt(0)`).
- **Hora de 12 h**: 午前/午後 va **delante** de la hora («午後11:30»).
- **Plurales**: el japonés no los tiene; los contadores usan clasificadores (`写真3枚`, `動画3本`, `3件選択中`, `12曲`).
- **Mayúsculas**: no aplican; `diasAbrev` usa los mismos kanji que `diasCortos`.
- **Clima**: `晴れ` sirve también de noche (el icono distingue la luna); `曇り空` para el cielo nublado (también como nombre de ambiente).
