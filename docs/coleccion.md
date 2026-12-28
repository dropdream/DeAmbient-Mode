# Collection files · Archivos de colección

**English** · [Español](#español)

A *collection* is a small JSON file that lists several photos, animations or videos so that DeAmbient Mode can download them all at once:
**Ambiences → Download content**, type the address of the `.json` file and press OK. Each item is checked and saved like any other download
(see [what is accepted](#what-is-accepted)) and shows its author and licence on screen.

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
| `source` | no | Where it comes from (shown as the *Source* of each item; by default, the address's host). |
| `items` | yes | 1 to 60 items. |
| `items[].url` | yes | Direct `https` link to the file. Relative links (`photos/beach.jpg`) are resolved against the address of the collection file, so a whole folder of a repository works. |
| `items[].type` | no | `photo`, `animated`, `lottie` or `video`. It is only a hint: the app looks at the real contents of the file. |
| `items[].title` | no | Title (by default, the file name). |
| `items[].author`, `items[].license` | no | Author and licence of this item. |

Texts are plain text (no markup) and are cut at 120 characters. A collection cannot contain other collections.

## What is accepted

| Kind | Formats | Where it goes | Limit |
|---|---|---|---|
| Photo | JPG, PNG, WebP | *Art → My photos* (and you can use them in albums) | 25 MB and 36 megapixels |
| Animation | Animated WebP; Lottie (`.json`, canvas renderer) | *Animated backgrounds* | 25 MB; Lottie 3 MB, no external images |
| Video | MP4 with H.264, up to 1920×1080 | *Ambiences → My videos* | 250 MB |

The type is decided by the **first bytes of the file**, not by its extension or `Content-Type`. HTML pages, scripts and any other code are always rejected;
so are GIF, HEIC, AVIF and videos the TV cannot play. The TV also needs free space: the download does not start (and is cancelled) if the file does not fit, always leaving about 50 MB free.

Links to **Google Drive** (`drive.google.com/file/d/…`) and **Dropbox** (`dl=0`) are converted by the app; Drive often fails with big or very popular files (it answers with a web page).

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

---

## Español

Una *colección* es un archivo JSON pequeño que enumera varias fotos, animaciones o videos para que DeAmbient Mode los descargue de una vez:
**Ambientes → Descargar contenido**, escribe la dirección del archivo `.json` y pulsa OK. Cada elemento se comprueba y se guarda como cualquier otra descarga
(mira [qué se acepta](#qué-se-acepta)) y muestra su autor y licencia en pantalla.

### Formato

El mismo ejemplo de arriba. Los campos van en inglés para que los entienda cualquiera que publique una colección:

| Campo | Obligatorio | Qué es |
|---|---|---|
| `format` | sí | Siempre `"deambient-collection"`. |
| `version` | no | `1`. |
| `title` | no | Nombre de la colección (se ve en *Mis direcciones*). |
| `author`, `license` | no | Autor y licencia por defecto de todos los elementos; cada elemento puede poner los suyos. |
| `source` | no | De dónde viene (se muestra como *Procedencia* de cada elemento; si falta, el sitio de la dirección). |
| `items` | sí | De 1 a 60 elementos. |
| `items[].url` | sí | Enlace `https` directo al archivo. Los enlaces relativos (`photos/beach.jpg`) se resuelven respecto a la dirección del archivo de la colección: sirve toda una carpeta de un repositorio. |
| `items[].type` | no | `photo`, `animated`, `lottie` o `video`. Es solo una pista: la app mira el contenido real del archivo. |
| `items[].title` | no | Título (si falta, el nombre del archivo). |
| `items[].author`, `items[].license` | no | Autor y licencia de ese elemento. |

Los textos son texto simple (sin formato) y se cortan a 120 caracteres. Una colección no puede contener otras colecciones.

### Qué se acepta

| Tipo | Formatos | Adónde va | Límite |
|---|---|---|---|
| Foto | JPG, PNG, WebP | *Arte → Mis fotos* (y sirven para álbumes) | 25 MB y 36 megapíxeles |
| Animación | WebP animado; Lottie (`.json`, render canvas) | *Fondos animados* | 25 MB; Lottie 3 MB, sin imágenes externas |
| Video | MP4 con H.264, hasta 1920×1080 | *Ambientes → Mis videos* | 250 MB |

El tipo lo decide el **comienzo del archivo**, no su extensión ni su `Content-Type`. Las páginas HTML, los scripts y cualquier otro código se rechazan siempre;
también GIF, HEIC, AVIF y los videos que la TV no puede reproducir. Además la TV necesita espacio: la descarga no empieza (y se cancela) si el archivo no cabe, y siempre quedan libres unos 50 MB.

Los enlaces de **Google Drive** (`drive.google.com/file/d/…`) y **Dropbox** (`dl=0`) los convierte la app; Drive suele fallar con archivos grandes o muy descargados (responde con una página web).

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
