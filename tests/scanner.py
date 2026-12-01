"""Barcode-Test mit einer simulierten Kamera:  python3 tests/scanner.py   (braucht ffmpeg und pip-Paket python-barcode)
Baut ein Kamerabild mit einem EAN-13 (scharf und leicht unscharf) und prüft, dass Ringwaage ihn über den ZXing-Weg
(wie auf dem iPhone) liest und bei Open Food Facts nachfragt – unter der echten CSP der installierten App."""
import os, sys, asyncio, subprocess, tempfile, threading, http.server, functools
from playwright.async_api import async_playwright
import barcode
from barcode.writer import ImageWriter
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = next((p for p in ['/usr/bin/google-chrome', '/usr/bin/chromium'] if os.path.exists(p)), None)
T = tempfile.mkdtemp()
code = barcode.get('ean13', '400638133393', writer=ImageWriter()); full = code.get_fullcode()
png = code.save(T + '/ean', {'module_width': 0.35, 'module_height': 18, 'quiet_zone': 6, 'font_size': 8})
def video(blur, size=380):
  im = Image.open(png).convert('RGB'); im.thumbnail((max(size, 1), 300))
  if blur: im = im.filter(ImageFilter.GaussianBlur(blur))
  bg = Image.new('RGB', (1280, 720), (120, 110, 100))
  if size: bg.paste(im, ((1280 - im.width) // 2, (720 - im.height) // 2))
  bg.save(T + '/f.png')
  subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-loop', '1', '-i', T + '/f.png', '-t', '2', '-r', '10', '-pix_fmt', 'yuv420p', T + f'/v{blur}{size}.y4m'], check=True)
  return T + f'/v{blur}{size}.y4m'
class Quiet(http.server.SimpleHTTPRequestHandler):
  def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=R))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/index.html'
async def run(blur, size=380, gestures=False, zoom=None):
  async with async_playwright() as p:
    args = ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--use-file-for-fake-video-capture=' + video(blur, size)]
    b = await (p.chromium.launch(executable_path=CHROME, args=args) if CHROME else p.chromium.launch(args=args))
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='de-DE', permissions=['camera'])
    pg = await ctx.new_page(); errs = []; hit = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    async def off(route):
      hit.append(route.request.url)
      await route.fulfill(json={'status': 1, 'product': {'product_name': 'Testkeks', 'nutriments': {'energy-kcal_100g': 480, 'proteins_100g': 7}}}, headers={'Access-Control-Allow-Origin': '*'})
    await pg.route('https://world.openfoodfacts.org/**', off)
    await pg.goto(URL); await pg.wait_for_timeout(600)
    await pg.evaluate("S=hydrate({profile:{...DEFAULT_PROFILE,birth:'1990-01-01',sex:'m',height:'180',done:true,online:true},weights:[{date:iso(today()),kg:80}]});save();ui.onb=null;ui.tab='food';render()")
    await pg.click('[data-act=addFood] >> nth=0'); await pg.click('[data-act=scan]')
    if zoom:
      for _ in range(50):
        if await pg.evaluate("!!document.getElementById('scanZ') || !document.getElementById('scanVid')"): break
        await pg.wait_for_timeout(100)
      await pg.evaluate(f"document.getElementById('scanZ') && scanSetZoom({zoom})")
    if gestures:
      await pg.wait_for_selector('#scanZ')
      # einmal tippen: Fokusrahmen erscheint
      await pg.evaluate('''(() => { const v = document.getElementById('scanVid'), r = v.getBoundingClientRect(), e = (t, id, x) => v.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: r.left + x, clientY: r.top + r.height / 2, bubbles: true }));
        e('pointerdown', 1, r.width / 2); e('pointerup', 1, r.width / 2); })()''')
      assert await pg.locator('.scan .focusring').count() == 1, 'kein Fokusrahmen'
      # zwei Finger auseinander: Zoom wird größer (hier digital, die Testkamera kann nicht zoomen)
      z = await pg.evaluate('''(() => { const v = document.getElementById('scanVid'), r = v.getBoundingClientRect(), y = r.top + r.height / 2, e = (t, id, x) => v.dispatchEvent(new PointerEvent(t, { pointerId: id, clientX: r.left + x, clientY: y, bubbles: true }));
        e('pointerdown', 1, 150); e('pointerdown', 2, 190); e('pointermove', 2, 230); e('pointermove', 1, 110); e('pointerup', 2, 230); e('pointerup', 1, 110); return scanDig; })()''')
      assert z > 1.8, ('Pinch-Zoom', z)
      assert await pg.locator('.scan .focusring').count() <= 1, 'Pinch darf nicht scharfstellen'
      assert not errs, errs
      await b.close(); return
    for _ in range(60):
      await pg.wait_for_timeout(200)
      if hit: break
    await pg.wait_for_timeout(400)
    assert hit and full in hit[0], (blur, 'nicht gelesen')
    assert 'Testkeks' in await pg.inner_text('#fPick'), 'Produkt nicht übernommen'
    assert await pg.evaluate("!document.getElementById('scanVid')"), 'Kamera läuft noch'
    assert not errs, errs
    await b.close()
for blur in (0, 0.8):
  asyncio.run(run(blur))
asyncio.run(run(0, 0, gestures=True))  # Tippen und Pinch (Bild ohne Barcode)
asyncio.run(run(0, 170, zoom=2))       # kleinerer Barcode mit digitalem Zoom lesbar
srv.shutdown()
print('Scanner-Test ok (scharf, leicht unscharf, klein mit Zoom, Tippen, Pinch)')
