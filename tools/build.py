"""Ringwaage bauen:  python3 tools/build.py
Fügt src/shell.html + src/style.css + src/data/*.js + src/app/*.js (jeweils nach Dateinamen sortiert) zusammen.
Ergebnis im Hauptordner (genau diese Dateien liest GitHub Pages):
  index.html, sw.js, manifest.webmanifest, icon-*.png
Zusätzlich build/vorschau.html: dieselbe App ohne Manifest/Service Worker, für die Vorschau in Claude."""
import os, time, glob, shutil, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
sh = open('src/shell.html').read(); css = open('src/style.css').read()
import base64, re as _re
# Schriften (SIL Open Font License) werden als data-URI eingebettet: offline und auf jedem Gerät gleich
css = _re.sub(r'@@FONT:([\w.-]+)@@', lambda m: 'data:font/woff2;base64,' + base64.b64encode(open('src/fonts/' + m.group(1), 'rb').read()).decode(), css)
parts = sorted(glob.glob('src/data/*.js')) + sorted(glob.glob('src/app/*.js'))
js = '\n'.join(open(f).read() for f in parts)
ver = time.strftime('%d.%m.%Y %H:%M')
assert 'const APP_VER = "dev";' in js
js = js.replace('const APP_VER = "dev";', f'const APP_VER = "{ver}";')
def page(head): return sh.replace('<!--@@HEAD@@-->', head).replace('/*@@CSS@@*/', css).replace('/*@@JS@@*/', js)
os.makedirs('build', exist_ok=True)
open('build/vorschau.html', 'w').write(page(''))
head = '''<meta name="description" content="Gewicht, Essen, Trinken und Schlaf – passend zu Ringzeit" />
<meta name="theme-color" content="#0a0b0d" />
<meta name="apple-mobile-web-app-capable" content="yes" />
<meta name="mobile-web-app-capable" content="yes" />
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
<meta name="apple-mobile-web-app-title" content="Ringwaage" />
<link rel="manifest" href="manifest.webmanifest" />
<link rel="apple-touch-icon" href="icon-180.png" />
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png" />'''
open('index.html', 'w').write(page(head))
json.dump({"id": "./", "name": "Ringwaage", "short_name": "Ringwaage", "description": "Gewicht, Essen, Trinken und Schlaf – passend zu Ringzeit",
  "lang": "de", "start_url": "./", "scope": "./", "display": "standalone", "orientation": "portrait", "background_color": "#0a0b0d", "theme_color": "#0a0b0d",
  "icons": [{"src": "icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icon-512.png", "sizes": "512x512", "type": "image/png"},
            {"src": "icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]},
  open('manifest.webmanifest', 'w'), ensure_ascii=False, indent=2)
open('sw.js', 'w').write(open('src/sw.js').read().replace('@@VER@@', time.strftime('%Y%m%d%H%M')))
for f in glob.glob('src/icons/*.png'): shutil.copy(f, os.path.basename(f))
print(f'gebaut {ver}: {len(parts)} Quelldateien, index.html {os.path.getsize("index.html")//1024} KB')
