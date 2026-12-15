"""Genera los assets de la prueba de audio que no se versionan o que son binarios.

    pip install pillow imageio-ffmpeg
    python tools/prueba-audio/generar-assets.py clip     # recorte REAL del video 'navidad' del catalogo (ffmpeg -c copy, sin recodificar)
    python tools/prueba-audio/generar-assets.py clippc   # clip-pc.webm (VP8 720p30) para el Chromium de la PC, que no trae H.264 (no va a la TV)
    python tools/prueba-audio/generar-assets.py icono    # icon.png distinto al de DeAmbient

El recorte no se versiona: la licencia de Pixabay no permite redistribuirlo como archivo suelto (ver .gitignore).
Los clips sinteticos recodificados fallan en la TV (MediaError 3): por eso se usa -c copy sobre el video real.
"""
import json, os, subprocess, sys, tempfile, urllib.request

AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(AQUI, 'assets')


def clip_pixabay(id_video='navidad', segundos=8):
    import imageio_ffmpeg
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    txt = open(os.path.join(AQUI, '..', '..', 'ambiente', 'data', 'catalogo.js'), encoding='utf-8').read()
    cat = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
    v = [x for x in cat['videos'] if x['id'] == id_video][0]
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        origen = os.path.join(tmp, 'origen.mp4')
        print('descargando', v['url'])
        req = urllib.request.Request(v['url'], headers={'User-Agent': 'Mozilla/5.0 (DeAmbient-Mode spike)'})   # el CDN rechaza el UA de Python
        with urllib.request.urlopen(req, timeout=120) as r, open(origen, 'wb') as f:
            f.write(r.read())
        destino = os.path.join(OUT, 'clip-pixabay.mp4')
        subprocess.run([ff, '-y', '-v', 'error', '-i', origen, '-t', str(segundos), '-c', 'copy', '-an', '-movflags', '+faststart', '-brand', 'mp42', destino], check=True)
    print('%-22s %7.0f KB  (%s, %d s, -c copy)' % ('clip-pixabay.mp4', os.path.getsize(destino) / 1024, id_video, segundos))


def clip_pc():
    import imageio_ffmpeg
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    subprocess.run([ff, '-y', '-v', 'error', '-i', os.path.join(OUT, 'clip-pixabay.mp4'), '-vf', 'scale=1280:-2,fps=30', '-c:v', 'libvpx', '-b:v', '2M',
                    '-deadline', 'realtime', '-cpu-used', '8', '-an', os.path.join(OUT, 'clip-pc.webm')], check=True)
    print('clip-pc.webm')


def icono():
    """Icono 512x512: fondo violeta oscuro con barras de ecualizador naranjas. Nada que ver con el de DeAmbient."""
    from PIL import Image, ImageDraw
    S, SS = 512, 4
    im = Image.new('RGB', (S * SS, S * SS), (38, 18, 74))
    d = ImageDraw.Draw(im)
    for y in range(S * SS):                      # degradado vertical
        t = y / (S * SS)
        d.line([(0, y), (S * SS, y)], fill=(int(38 + 60 * t), int(18 + 10 * t), int(74 - 20 * t)))
    alturas = [0.32, 0.55, 0.85, 0.62, 0.95, 0.5, 0.7, 0.38]
    ancho = S * SS // 12
    x0 = (S * SS - (len(alturas) * ancho * 1.5 - ancho * 0.5)) // 2
    base = int(S * SS * 0.78)
    for i, a in enumerate(alturas):
        x = int(x0 + i * ancho * 1.5)
        alto = int(S * SS * 0.5 * a)
        d.rounded_rectangle([x, base - alto, x + ancho, base], radius=ancho // 2, fill=(255, 150 + int(70 * a), 40))
    d.rounded_rectangle([S * SS * 0.08, S * SS * 0.08, S * SS * 0.92, S * SS * 0.92], radius=S * SS // 8, outline=(255, 255, 255), width=SS * 6)
    im = im.resize((S, S), Image.LANCZOS)
    im.save(os.path.join(AQUI, 'icon.png'), optimize=True)
    print('icon.png')


if __name__ == '__main__':
    what = sys.argv[1:]
    if what == ['clip']:
        clip_pixabay()
    elif what == ['clippc']:
        clip_pc()
    elif what == ['icono']:
        icono()
    else:
        print(__doc__)
        sys.exit(2)
