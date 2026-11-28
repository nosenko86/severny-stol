"""Собирает приложение из src/ в два вида:
  index.html   — страница для публикации как Artifact (без <html>/<head>/<body>)
  docs/        — полноценный сайт для GitHub Pages: index.html, значки, манифест, офлайн-кэш
Запуск:  python build.py
"""
import json, pathlib, struct, time, zlib

root = pathlib.Path(__file__).parent
src = root / "src"
docs = root / "docs"
parts = ["data-products.js", "data-recipes-a.js", "data-recipes-b.js", "data-weeks.js", "data-science.js", "app.js"]

head = (src / "head.html").read_text(encoding="utf-8")
js = "\n".join((src / p).read_text(encoding="utf-8") for p in parts)
page = head + "<script>\n" + js + "\n</script>\n"
(root / "index.html").write_text(page, encoding="utf-8", newline="\n")


def icon(size):
    """Значок: три ягоды брусники на еловом фоне. PNG без сторонних библиотек."""
    bg, berry, shine = (27, 90, 74), (190, 40, 66), (240, 150, 165)
    berries = [(0.36, 0.42, 0.17), (0.63, 0.40, 0.15), (0.50, 0.64, 0.17)]
    rows = []
    for y in range(size):
        row = bytearray([0])
        for x in range(size):
            u, v = (x + 0.5) / size, (y + 0.5) / size
            c = bg
            for cx, cy, r in berries:
                if (u - cx) ** 2 + (v - cy) ** 2 <= r * r:
                    c = berry
                    if (u - cx + r * 0.35) ** 2 + (v - cy + r * 0.35) ** 2 <= (r * 0.22) ** 2:
                        c = shine
            row += bytes(c)
        rows.append(bytes(row))

    def chunk(kind, data):
        body = kind + data
        return struct.pack(">I", len(data)) + body + struct.pack(">I", zlib.crc32(body) & 0xFFFFFFFF)

    return (b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(b"".join(rows), 9)) + chunk(b"IEND", b""))


docs.mkdir(exist_ok=True)
for name, size in (("icon-192.png", 192), ("icon-512.png", 512), ("apple-touch-icon.png", 180)):
    (docs / name).write_bytes(icon(size))

manifest = {
    "name": "Северный стол", "short_name": "Северный стол", "lang": "ru",
    "description": "Рацион на двоих: меню по неделям, рецепты для мультиварки, списки покупок.",
    "start_url": "./", "scope": "./", "display": "standalone",
    "background_color": "#EDF2F0", "theme_color": "#EDF2F0",
    "icons": [
        {"src": "icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any maskable"},
        {"src": "icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any maskable"},
    ],
}
(docs / "manifest.webmanifest").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8", newline="\n")

# Офлайн: сначала сеть, при её отсутствии — последняя сохранённая копия.
version = time.strftime("%Y%m%d%H%M")
sw = """const CACHE = 'severny-stol-%s';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png']))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./'))));
});
""" % version
(docs / "sw.js").write_text(sw, encoding="utf-8", newline="\n")

full = (
    "<!doctype html>\n<html lang=\"ru\">\n<head>\n<meta charset=\"utf-8\">\n"
    "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n"
    "<meta name=\"theme-color\" content=\"#EDF2F0\" media=\"(prefers-color-scheme: light)\">\n"
    "<meta name=\"theme-color\" content=\"#0D1517\" media=\"(prefers-color-scheme: dark)\">\n"
    "<meta name=\"robots\" content=\"noindex\">\n"
    "<meta name=\"mobile-web-app-capable\" content=\"yes\">\n"
    "<meta name=\"apple-mobile-web-app-capable\" content=\"yes\">\n"
    "<meta name=\"apple-mobile-web-app-title\" content=\"Северный стол\">\n"
    "<link rel=\"manifest\" href=\"manifest.webmanifest\">\n"
    "<link rel=\"icon\" href=\"icon-192.png\">\n"
    "<link rel=\"apple-touch-icon\" href=\"apple-touch-icon.png\">\n"
    "<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}</style>\n"
    "</head>\n<body>\n" + page +
    "<script>if('serviceWorker' in navigator && location.protocol==='https:'){navigator.serviceWorker.register('sw.js').catch(function(){});}</script>\n"
    "</body>\n</html>\n"
)
(docs / "index.html").write_text(full, encoding="utf-8", newline="\n")
print("index.html:", len(page.encode("utf-8")) // 1024, "KB; docs/:", ", ".join(sorted(p.name for p in docs.iterdir())))
