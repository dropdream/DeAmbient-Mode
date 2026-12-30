# Collection files · Archivos de colección

**English** · [Español](#español)

A *collection* is a small JSON file that lists several photos, animations or videos so that DeAmbient Mode can download them all at once:
**Ambiences → Download content**, type the address of the `.json` file and press OK. Each item is checked and saved like any other download
(see [what is accepted](#what-is-accepted)) and shows its author and licence on screen.
A site with many collections can publish an [**index**](#index-files) that lists them, so the TV shows a menu to pick from instead of one long address.

## Format

```json
{
  "format": "deambient-collection",
  "version": 1,
  "title": "My collection",
  "author": "Ana Pérez",
  "license": "CC BY 4.0",
  "source": "github.com/ana/my-collection",
  "items": [
    { "url": "photos/beach.jpg", "type": "photo", "title": "Beach at dusk" },
    { "url": "https://example.org/other/river.webp", "type": "animated", "title": "River", "author": "Luis", "license": "CC0" },
    { "url": "https://example.org/art/night.jpg", "type": "photo", "title": "The Night Watch", "author": "Rembrandt", "museum": "Rijksmuseum", "source": "Wallside" },
    { "url": "lottie/waves.json", "type": "lottie", "title": "Waves" },
    { "url": "https://archive.org/download/my-item/fire.mp4", "type": "video", "title": "Campfire" }
  ]
}
```

| Field | Required | What it is |
|---|---|---|
| `format` | yes | Always `"deambient-collection"`. |
| `version` | no | `1`. |
| `title` | no | Name of the collection (shown in *My addresses*). |
| `author`, `license` | no | Default author and licence for every item; an item can override them. |
| `source` | no | Where it comes from (shown as the *Source* of each item; by default, the address's host). An item can override it with its own `source`. |
| `items` | yes | 1 to 60 items. |
| `items[].url` | yes | Direct `https` link to the file. Relative links (`photos/beach.jpg`) are resolved against the address of the collection file, so a whole folder of a repository works. |
| `items[].type` | no | `photo`, `animated`, `lottie` or `video`. It is only a hint: the app looks at the real contents of the file. |
| `items[].title` | no | Title (by default, the file name). |
| `items[].author`, `items[].license` | no | Author and licence of this item. |
| `items[].museum` | no | Museum or institution that holds the work (up to 120 characters). |
| `items[].source` | no | Source of this item; overrides the collection's `source`. |

Texts are plain text (no markup) and are cut at 120 characters (a cut text ends in “…”). A collection cannot contain other collections.

**Credit on screen.** An item with a `museum` shows its credit as *Title* on the first line and *Artist · Museum · via Source* below it (for example *Rembrandt · Rijksmuseum · via Wallside*), in the same style as the credits of the art galleries. Without a `museum` it stays as before: *Artist · Licence · Source*. The licence is always in the work's information (◀ panel → information).

**Keeping only a few works (rotating cache).** A TV has little free space, so when a collection is chosen from an index the person can keep just 12 of its works (6, 12 or 24) and let the app renew a quarter of them each day (3 of 12), replacing the oldest; several rotating collections share a 20 MB quota, so each keeps fewer. For that the app re-reads the collection file about once a day and downloads works that are not yet on the TV. Only photos rotate: an item that turns out not to be a photo (for example a video listed without `type`) is skipped and not requested again (a temporary web page or an empty file is not held against an item: it is retried later). Nothing changes for publishers, but a collection with at least 12 photos and stable item addresses works best.

## What is accepted

| Kind | Formats | Where it goes | Limit |
|---|---|---|---|
| Photo | JPG, PNG, WebP | *Art → My photos* (and you can use them in albums) | 25 MB and 36 megapixels |
| Animation | Animated WebP; Lottie (`.json`, canvas renderer) | *Animated backgrounds* | 25 MB; Lottie 3 MB, no external images |
| Video | MP4 with H.264, up to 1920×1080 | *Ambiences → My videos* | 250 MB |

**Photos are reduced to the size of the screen when they are saved.** A photo bigger than needed is scaled to just cover 1920×1080 (it is never enlarged; a portrait photo keeps its length) and saved as JPEG (quality 0.88), so a 5000 px, 8 MB painting ends up at about 1920 px and a few hundred KB; the original is not kept. The download details show the size *before → after*. Animated WebP files and PNG/WebP photos with transparency are saved as they are. The 25 MB / 36 megapixel limit applies to the file you download, before reducing it.

The type is decided by the **first bytes of the file**, not by its extension or `Content-Type`. HTML pages, scripts and any other code are always rejected;
so are GIF, HEIC, AVIF and videos the TV cannot play. The TV also needs free space: the download does not start (and is cancelled) if the file does not fit, always leaving about 50 MB free.

Links to **Google Drive** (`drive.google.com/file/d/…`) and **Dropbox** (`dl=0`) are converted by the app; Drive often fails with big or very popular files (it answers with a web page).

## Index files

An *index* is a second kind of JSON file: it only lists **collections** (it never contains photos itself). Type its address in **Ambiences → Download content** and the TV shows the list (name, number of works, landscape or portrait); pick one and it is imported like any collection.

```json
{
  "format": "deambient-index",
  "version": 1,
  "title": "Wallside",
  "source": "Wallside",
  "site": "https://thewallside.com",
  "collections": [
    {
      "url": "https://thewallside.com/api/deambient/winter.json",
      "title": "Winter & snow",
      "description": "Snowy landscapes from public-domain museum collections.",
      "orientation": "landscape",
      "count": 36
    },
    { "url": "vertical.json", "title": "Vertical art", "orientation": "portrait" }
  ]
}
```

| Field | Required | What it is |
|---|---|---|
| `format` | yes | Always `"deambient-index"`. |
| `version` | no | `1`. |
| `title` | no | Name of the index (heading of the list). |
| `source` | no | Who publishes it (shown under the heading). |
| `site` | no | Public website, for information (`https`). |
| `collections` | yes | 1 to 100 entries, shown in the same order. Entries beyond 100 are ignored. |
| `collections[].url` | yes | Address of a **collection file** (`deambient-collection`). Relative links (`winter.json`) are resolved against the address of the index; query strings (`?limit=60`) are kept. |
| `collections[].title` | yes | Name shown in the list. |
| `collections[].description` | no | One short line about it. |
| `collections[].orientation` | no | `landscape`, `portrait` or `mixed`; shown as a hint (portrait works look best on a rotated TV). Anything else is ignored. |
| `collections[].count` | no | Number of works, as a hint for the list. The real number is the one in the collection file (the app imports up to 60). |

Rules, the same as for collections: texts are plain text (no markup) and are cut at 120 characters; the file is served over `https` and is up to 1 MB; an entry without `url` or `title`, or whose address is not `https`, is skipped (the rest still work). **An index cannot contain other indexes**: an entry that points to an index is rejected when chosen. **Unknown fields are ignored**, so you can keep your own (`slug`, `provider`…) in the file; new optional fields may be added in later versions without changing `version`.

The app tells the two kinds apart by `format`, so the same box on the TV accepts either address. *Compatibility:* the draft form some sites already publish (`"format": "deambient-collection"` with a `collections` list and no `items`) is also read as an index; new files should use `deambient-index`.

An index is read from the TV only when the person types or chooses its address, never in the background.

## Where to host it

Any direct `https` link works. Good, stable and free options:

- **GitHub** (`raw.githubusercontent.com/<user>/<repo>/main/collection.json`) or **jsDelivr** (`cdn.jsdelivr.net/gh/<user>/<repo>@main/collection.json`): best for collections and small files.
- **Internet Archive** (`archive.org/download/<item>/<file>`): big files and public-domain material. The `archive.org/details/…` page is not a file.
- **Cloudflare R2** (a public bucket or your own domain): your own storage.

Only publish what you have the right to redistribute, and say the author and licence of each work in the file.

## Example and how to try it

[`docs/ejemplos/coleccion-ejemplo.json`](ejemplos/coleccion-ejemplo.json) lists three public-domain paintings (National Gallery of Art, CC0) and a small Lottie animation (`lottie-abstracto.json`, next to it, CC0). Once the repository is published you can type:

```
https://raw.githubusercontent.com/dropdream/DeAmbient-Mode/main/docs/ejemplos/coleccion-ejemplo.json
https://cdn.jsdelivr.net/gh/dropdream/DeAmbient-Mode@main/docs/ejemplos/coleccion-ejemplo.json
```

in **Ambiences → Download content**. The photos appear in *Art → My photos* (and in *My ambiences → Manage photos* to mark favourites or make albums), the Lottie in *Animated backgrounds*.

[`docs/ejemplos/indice-ejemplo.json`](ejemplos/indice-ejemplo.json) is an index with three entries (the collection above and two Wallside ones); its address works the same way:

```
https://raw.githubusercontent.com/dropdream/DeAmbient-Mode/main/docs/ejemplos/indice-ejemplo.json
```

---

## Español

Una *colección* es un archivo JSON pequeño que enumera varias fotos, animaciones o videos para que DeAmbient Mode los descargue de una vez:
**Ambientes → Descargar contenido**, escribe la dirección del archivo `.json` y pulsa OK. Cada elemento se comprueba y se guarda como cualquier otra descarga
(mira [qué se acepta](#qué-se-acepta)) y muestra su autor y licencia en pantalla.
Un sitio con muchas colecciones puede publicar un [**índice**](#archivos-de-índice) que las enumera, y la TV muestra un menú para elegir en vez de una dirección larga.

### Formato

El mismo ejemplo de arriba. Los campos van en inglés para que los entienda cualquiera que publique una colección:

| Campo | Obligatorio | Qué es |
|---|---|---|
| `format` | sí | Siempre `"deambient-collection"`. |
| `version` | no | `1`. |
| `title` | no | Nombre de la colección (se ve en *Mis direcciones*). |
| `author`, `license` | no | Autor y licencia por defecto de todos los elementos; cada elemento puede poner los suyos. |
| `source` | no | De dónde viene (se muestra como *Procedencia* de cada elemento; si falta, el sitio de la dirección). Un elemento puede pisarlo con su propio `source`. |
| `items` | sí | De 1 a 60 elementos. |
| `items[].url` | sí | Enlace `https` directo al archivo. Los enlaces relativos (`photos/beach.jpg`) se resuelven respecto a la dirección del archivo de la colección: sirve toda una carpeta de un repositorio. |
| `items[].type` | no | `photo`, `animated`, `lottie` o `video`. Es solo una pista: la app mira el contenido real del archivo. |
| `items[].title` | no | Título (si falta, el nombre del archivo). |
| `items[].author`, `items[].license` | no | Autor y licencia de ese elemento. |
| `items[].museum` | no | Museo o institución que guarda la obra (hasta 120 caracteres). |
| `items[].source` | no | Procedencia de ese elemento; pisa al `source` de la colección. |

Los textos son texto simple (sin formato) y se cortan a 120 caracteres (un texto cortado termina en «…»). Una colección no puede contener otras colecciones.

**Crédito en pantalla.** Un elemento con `museum` muestra su crédito como *Título* en la primera línea y *Artista · Museo · vía Procedencia* debajo (por ejemplo *Rembrandt · Rijksmuseum · vía Wallside*), con el mismo estilo que los créditos de las galerías de arte. Sin `museum` queda como antes: *Artista · Licencia · Procedencia*. La licencia siempre está en la información de la obra (panel ◀ → información).

**Guardar solo unas pocas obras (caché rotativa).** Una TV tiene poco espacio libre, así que al elegir una colección de un índice la persona puede guardar solo 12 de sus obras (6, 12 o 24) y dejar que la app renueve una cuarta parte cada día (3 de 12), sustituyendo las más antiguas; varias colecciones rotativas se reparten un cupo de 20 MB, así que cada una guarda menos. Para eso la app vuelve a leer el archivo de la colección más o menos una vez al día y descarga las obras que aún no están en la TV. Solo rotan las fotos: un elemento que resulta no ser una foto (por ejemplo un video sin `type`) se salta y no se vuelve a pedir (una página web pasajera o un archivo vacío no cuentan en contra: se reintenta más tarde). Para quien publica no cambia nada, pero lo mejor es una colección con al menos 12 fotos y direcciones estables.

### Qué se acepta

| Tipo | Formatos | Adónde va | Límite |
|---|---|---|---|
| Foto | JPG, PNG, WebP | *Arte → Mis fotos* (y sirven para álbumes) | 25 MB y 36 megapíxeles |
| Animación | WebP animado; Lottie (`.json`, render canvas) | *Fondos animados* | 25 MB; Lottie 3 MB, sin imágenes externas |
| Video | MP4 con H.264, hasta 1920×1080 | *Ambientes → Mis videos* | 250 MB |

**Las fotos se reducen al tamaño de la pantalla al guardarse.** Una foto mayor de lo necesario se escala para cubrir justo 1920×1080 (nunca se agranda; una vertical conserva su largo) y se guarda como JPEG (calidad 0,88): una pintura de 5000 px y 8 MB queda en unos 1920 px y unos cientos de KB; el original no se conserva. El detalle de la descarga muestra el tamaño *antes → después*. Los WebP animados y las fotos PNG/WebP con transparencia se guardan tal cual. El límite de 25 MB y 36 megapíxeles se aplica al archivo que descargas, antes de reducirlo.

El tipo lo decide el **comienzo del archivo**, no su extensión ni su `Content-Type`. Las páginas HTML, los scripts y cualquier otro código se rechazan siempre;
también GIF, HEIC, AVIF y los videos que la TV no puede reproducir. Además la TV necesita espacio: la descarga no empieza (y se cancela) si el archivo no cabe, y siempre quedan libres unos 50 MB.

Los enlaces de **Google Drive** (`drive.google.com/file/d/…`) y **Dropbox** (`dl=0`) los convierte la app; Drive suele fallar con archivos grandes o muy descargados (responde con una página web).

### Archivos de índice

Un *índice* es un segundo tipo de archivo JSON: solo enumera **colecciones** (él mismo nunca contiene fotos). Escribe su dirección en **Ambientes → Descargar contenido** y la TV muestra la lista (nombre, número de obras, horizontal o vertical); elige una y se importa como cualquier colección.

El mismo ejemplo de arriba, con los campos en inglés:

```json
{
  "format": "deambient-index",
  "version": 1,
  "title": "Wallside",
  "source": "Wallside",
  "site": "https://thewallside.com",
  "collections": [
    {
      "url": "https://thewallside.com/api/deambient/winter.json",
      "title": "Winter & snow",
      "description": "Snowy landscapes from public-domain museum collections.",
      "orientation": "landscape",
      "count": 36
    },
    { "url": "vertical.json", "title": "Vertical art", "orientation": "portrait" }
  ]
}
```

| Campo | Obligatorio | Qué es |
|---|---|---|
| `format` | sí | Siempre `"deambient-index"`. |
| `version` | no | `1`. |
| `title` | no | Nombre del índice (encabezado de la lista). |
| `source` | no | Quién lo publica (se muestra bajo el encabezado). |
| `site` | no | Sitio web público, a modo informativo (`https`). |
| `collections` | sí | De 1 a 100 entradas, en el mismo orden. Las que pasen de 100 se ignoran. |
| `collections[].url` | sí | Dirección de un **archivo de colección** (`deambient-collection`). Los enlaces relativos (`winter.json`) se resuelven respecto a la dirección del índice; los parámetros (`?limit=60`) se conservan. |
| `collections[].title` | sí | Nombre que se ve en la lista. |
| `collections[].description` | no | Una línea breve sobre ella. |
| `collections[].orientation` | no | `landscape` (horizontal), `portrait` (vertical) o `mixed` (mixta); se muestra como pista (las verticales lucen en una TV girada). Cualquier otro valor se ignora. |
| `collections[].count` | no | Número de obras, como pista para la lista. El número real es el del archivo de la colección (la app importa hasta 60). |

Las reglas son las mismas que en las colecciones: los textos son texto simple (sin formato) y se cortan a 120 caracteres; el archivo se sirve por `https` y pesa hasta 1 MB; una entrada sin `url` o sin `title`, o con una dirección que no sea `https`, se salta (las demás siguen valiendo). **Un índice no puede contener otros índices**: una entrada que apunte a un índice se rechaza al elegirla. **Los campos desconocidos se ignoran**, así que puedes conservar los tuyos (`slug`, `provider`…); en versiones futuras pueden añadirse campos opcionales nuevos sin cambiar `version`.

La app distingue los dos tipos por `format`, así que la misma casilla de la TV acepta cualquiera de las dos direcciones. *Compatibilidad:* la forma provisional que algunos sitios ya publican (`"format": "deambient-collection"` con una lista `collections` y sin `items`) también se lee como índice; los archivos nuevos deben usar `deambient-index`.

Un índice solo se lee en la TV cuando la persona escribe o elige su dirección, nunca en segundo plano.

### Dónde publicarla

Sirve cualquier enlace `https` directo. Opciones estables y gratuitas:

- **GitHub** (`raw.githubusercontent.com/<usuario>/<repo>/main/coleccion.json`) o **jsDelivr** (`cdn.jsdelivr.net/gh/<usuario>/<repo>@main/coleccion.json`): lo mejor para colecciones y archivos pequeños.
- **Internet Archive** (`archive.org/download/<item>/<archivo>`): archivos grandes y material de dominio público. La página `archive.org/details/…` no es un archivo.
- **Cloudflare R2** (un bucket público o tu propio dominio): tu propio almacenamiento.

Publica solo lo que tengas derecho a redistribuir, e indica el autor y la licencia de cada obra en el archivo.

### Ejemplo y cómo probarlo

[`docs/ejemplos/coleccion-ejemplo.json`](ejemplos/coleccion-ejemplo.json) enumera tres pinturas de dominio público (National Gallery of Art, CC0) y una animación Lottie pequeña (`lottie-abstracto.json`, a su lado, CC0). Cuando el repositorio esté publicado puedes escribir:

```
https://raw.githubusercontent.com/dropdream/DeAmbient-Mode/main/docs/ejemplos/coleccion-ejemplo.json
https://cdn.jsdelivr.net/gh/dropdream/DeAmbient-Mode@main/docs/ejemplos/coleccion-ejemplo.json
```

en **Ambientes → Descargar contenido**. Las fotos aparecen en *Arte → Mis fotos* (y en *Mis ambientes → Administrar fotos* para marcar favoritas o crear álbumes) y la Lottie en *Fondos animados*.

[`docs/ejemplos/indice-ejemplo.json`](ejemplos/indice-ejemplo.json) es un índice con tres entradas (la colección de arriba y dos de Wallside); su dirección se usa igual:

```
https://raw.githubusercontent.com/dropdream/DeAmbient-Mode/main/docs/ejemplos/indice-ejemplo.json
```
