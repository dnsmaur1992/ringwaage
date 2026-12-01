"""Barcode-Quellen ohne Kamera:  python3 tests/barcode_quellen.py
Prüft die Reihenfolge Gerät → Open Food Facts → andere Open-…-Facts → UPCitemdb (nur Name) → selbst eintragen
und dass ein selbst eingetragenes Produkt beim nächsten Scan offline sofort gefunden wird (unter der echten CSP)."""
import os, asyncio, threading, http.server, functools
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = next((p for p in ['/usr/bin/google-chrome', '/usr/bin/chromium'] if os.path.exists(p)), None)
class Quiet(http.server.SimpleHTTPRequestHandler):
  def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=R))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/index.html'
CORS = {'Access-Control-Allow-Origin': '*'}
async def main():
  async with async_playwright() as p:
    b = await (p.chromium.launch(executable_path=CHROME) if CHROME else p.chromium.launch())
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='de-DE')
    pg = await ctx.new_page(); errs = []; calls = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    async def off(route):
      u = route.request.url; calls.append(u)
      if '/api/v2/product/4001' in u: return await route.fulfill(json={'status': 0}, headers=CORS)
      if '/api/v3/product/4001' in u: return await route.fulfill(json={'status': 'success', 'product': {'product_name': 'Magnesium Brause', 'nutriments': {'energy-kcal_100g': 120, 'proteins_100g': 0}}}, headers=CORS)
      if '/api/v3/' in u: return await route.fulfill(status=404, json={'status': 'failure'}, headers=CORS)
      return await route.fulfill(json={'status': 0}, headers=CORS)
    async def upc(route):
      calls.append(route.request.url)
      if '40022222' in route.request.url: return await route.fulfill(json={'code': 'OK', 'items': [{'title': 'Haferriegel Kakao', 'brand': 'Testmühle'}]}, headers=CORS)
      return await route.fulfill(json={'code': 'OK', 'items': []}, headers=CORS)
    await pg.route('https://world.openfoodfacts.org/**', off); await pg.route('https://api.upcitemdb.com/**', upc)
    await pg.goto(URL); await pg.wait_for_timeout(500)
    await pg.evaluate("S=hydrate({profile:{...DEFAULT_PROFILE,birth:'1990-01-01',sex:'m',height:'180',done:true,online:true},weights:[{date:iso(today()),kg:80}]});save();ui.onb=null;ui.tab='food';render()")
    async def scan(code):
      await pg.click('[data-act=addFood] >> nth=0'); await pg.click('[data-act=scan]'); await pg.wait_for_selector('#scanNr')
      await pg.fill('#scanNr', code); await pg.click('[data-act=scanCode]'); await pg.wait_for_timeout(600)
    # 1) Open Food Facts kennt es nicht, die anderen Open-…-Facts schon
    await scan('4001234567890')
    assert 'Magnesium Brause' in await pg.inner_text('#fPick'), 'v3-Quelle nicht genutzt'
    await pg.click('.sheet .x')
    # 2) nur UPCitemdb kennt den Namen → freies Lebensmittel vorausgefüllt, Werte eintragen, mit Barcode merken
    await scan('4002222200000')
    assert await pg.input_value('#fN') == 'Testmühle Haferriegel Kakao', await pg.input_value('#fN')
    assert await pg.evaluate("document.querySelector('#sheet details').open && document.getElementById('fSave').checked")
    await pg.fill('#fK', '190'); await pg.fill('#fP', '4'); await pg.click('[data-act=saveFood]')
    mf = await pg.evaluate("S.myfoods.map(f=>[f.n,f.k,f.ean])"); assert mf == [['Testmühle Haferriegel Kakao', 190, '4002222200000']], mf
    # 3) gleicher Barcode noch einmal, jetzt ohne Netz: sofort vom Gerät
    await pg.unroute('https://world.openfoodfacts.org/**'); await pg.unroute('https://api.upcitemdb.com/**')
    await pg.route('**/*openfoodfacts*/**', lambda r: r.abort()); await pg.route('https://api.upcitemdb.com/**', lambda r: r.abort())
    n = len(calls); await scan('4002222200000')
    assert 'Haferriegel' in await pg.inner_text('#fPick') and len(calls) == n, 'nicht vom Gerät'
    await pg.click('.sheet .x')
    # 4) nirgends bekannt → Hinweis mit Link zum Ergänzen, nach Neuladen bleibt der Barcode gespeichert (hydrate)
    await pg.unroute('**/*openfoodfacts*/**'); await pg.unroute('https://api.upcitemdb.com/**')
    await pg.route('https://world.openfoodfacts.org/**', off); await pg.route('https://api.upcitemdb.com/**', upc)
    await scan('4009999999993')
    t = await pg.inner_text('#scanBox'); assert 'in keiner Datenbank' in t and 'Open Food Facts ergänzen' in t, t
    await pg.reload(); await pg.wait_for_timeout(400)
    assert await pg.evaluate("S.myfoods[0].ean") == '4002222200000'
    assert not errs, errs
    await b.close()
asyncio.run(main()); srv.shutdown()
print('Barcode-Quellen ok')
