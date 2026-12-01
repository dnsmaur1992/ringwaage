"""Sicherheitstest:  python3 tests/sicherheit.py   (vorher python3 tools/build.py)
Schleust HTML/JS über alle Wege ein, auf denen fremde Texte in die App kommen (Sicherung, Abgleich-Paket, Namen,
Online-Treffer) und prüft, dass nichts davon ausgeführt oder als Element eingefügt wird und die App nicht abstürzt."""
import os, sys, json, asyncio
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + R + '/build/vorschau.html'
CHROME = next((p for p in ['/usr/bin/google-chrome', '/usr/bin/chromium'] if os.path.exists(p)), None)
X = '<img src=x onerror="window.__x=1">"\'><svg onload="window.__x=1">'
T = '2026-12-01'
def bad_backup():
  food = {'n': X, 'k': X, 'p': '1e9', 'kh': {'a': 1}, 'fe': [1], 's': X, 'id': X, 'pn': X, 'c': X, 'r': X, 'por': [[X, X]], 'evil': X, '__proto__': {'polluted': 1}}
  return {'app': 'ringwaage', 'v': 1, 'data': {
    'profile': {'name': X, 'birth': X, 'sex': X, 'height': X, 'goal': X, 'target': X, 'pace': X, 'sport': 'constructor', 'days': X, 'minutes': 1e12,
                'meals': X, 'diet': '__proto__', 'faith': 'toString', 'intol': [X, 'constructor'], 'dislike': [X], 'health': [X], 'cook': [X] * 7,
                'comp': {'date': T, 'wc': X, 'name': X}, 'done': True, 'lang': X, 'waterGoal': X, 'sleepGoal': X, '__proto__': {'polluted': 1}},
    'weights': [{'date': X, 'kg': 80}, {'date': T, 'kg': X}, {'date': '2026-11-30', 'kg': 80}, 5, None],
    'food': {T: [food, 7, None], X: [food], '__proto__': [food]}, 'water': {T: X}, 'sleep': {T: 1e9}, 'body': [{'date': T, 'waist': X, 'bf': 20}],
    'recipes': [{'id': X, 'n': X, 'items': [food]}], 'myfoods': [food], 'offCache': [dict(food, off='123' + X)], 'templates': [{'id': X, 'n': X, 'days': [[{'s': X, 'r': X, 'id': X}]] * 7}],
    'plan': {'start': T, 'days': [[{'s': X, 'id': X, 'r': X}]] * 7, 'sig': X}, 'rz': {'at': X, 'ts': X, 'how': X, 'n': X, 'nw': X, 'range': {'from': X, 'to': T}, 'log': [{'date': T, 'minutes': X, 'rpe': X, 'type': X, 'sport': X}], 'comps': [{'date': '2027-01-23', 'name': X, 'wc': 75, 'kind': X}]},
    'shop': {X: X}, 'autoTpl': X, 'syncAt': X, 'copyAt': X, 'done': {T: {'at': X, 'mod': X}, X: {'at': 1}}}}
async def main():
  errs = []
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='de-DE', permissions=['clipboard-read', 'clipboard-write'])
    pg = await ctx.new_page(); pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_timeout(300)
    async def check(where):
      bad = await pg.evaluate("[window.__x, document.querySelectorAll('img[src=x], svg[onload], [onerror], [onload]').length, ({}).polluted]")
      assert not bad[0] and bad[1] == 0 and not bad[2], (where, bad)
    async def walk(where):
      for tab in ['today', 'food', 'plan', 'stats', 'me']:
        await pg.evaluate(f"ui.sheet=null; ui.meSec=null; ui.tab='{tab}'; render()"); await check(where + '/' + tab)
      for sec in ['about', 'comp', 'rz', 'own', 'online', 'data']:
        await pg.evaluate(f"ui.meSec='{sec}'; render()"); await check(where + '/me/' + sec)
      for js in ["reportSheet(7)", "reportSheet(30)", "S.recipes[0] && A.editRecipe(S.recipes[0].id)", "S.myfoods[0] && A.editOwn('0')",
                 "openPicker({kind:'food', slot:'b'}); document.getElementById('fS').value='img'; foodResults()", "A.lang('en')", "A.lang('de')"]:
        await pg.evaluate(f"try {{ {js} }} catch (e) {{ window.__err = String(e) }}"); await pg.wait_for_timeout(50); await check(where + ' ' + js)
    # 1. präparierte Ringwaage-Sicherung über hydrate (wie Import)
    await pg.evaluate("(o) => { S = hydrate(JSON.parse(JSON.stringify(o)).data); save(); ui.onb = null; render(); }", bad_backup())
    await walk('Sicherung')
    pr = await pg.evaluate('[P().diet, P().faith, P().sport, P().meals, P().minutes, typeof P().name, S.food[\"2026-12-01\"][0].k]')
    assert pr[:5] == ['omni', 'none', 'kickboxing', 4, 75] and pr[6] == 0, pr
    # 2. Namen, die hydrate erlaubt (beliebiger Text), ohne Umweg direkt im Zustand – müssen überall maskiert sein
    await pg.evaluate("""(X) => { S = hydrate({ profile: { ...DEFAULT_PROFILE, name: X, birth: '1990-01-01', sex: 'm', height: '180', done: true, comp: { date: '2027-01-23', wc: 75, name: X } },
      weights: [{ date: iso(today()), kg: 80 }] });
      const f = { n: X, k: 100, p: 10, kh: 10, fe: 1, pn: X, c: X, cnt: 1, a: 50, por: [[X, 50]] };
      S.food[iso(today())] = [{ id: 'a', s: 'b', ...f }]; S.myfoods = [f]; S.offCache = [{ ...f, off: '400' }];
      S.recipes = [{ id: 'r1', n: X, items: [f, { ...f, unit: true }] }]; S.templates = [{ id: 't1', n: X, days: Array.from({ length: 7 }, () => [{ s: 'b', r: 'r1' }]) }];
      S.rz = { at: iso(today()), log: [{ date: iso(today()), minutes: 60, rpe: 5, type: 'T' }], comps: [{ date: '2027-02-01', name: X, wc: 70, kind: 'comp' }] };
      S.plan = null; ensurePlan(); S.plan.days[0][0] = { s: 'b', r: 'r1' }; save(); ui.onb = null; render(); }""", X)
    await walk('Namen')
    # 3. Abgleich-Paket aus der Zwischenablage
    pkt = {'sync': 'ringwaage-sync', 'v': 1, 'from': 'ringzeit', 'at': X, 'profile': {'birth': X, 'sex': X, 'height': X, 'at': 1},
           'weights': [{'date': X, 'kg': X}], 'log': [{'date': T, 'minutes': X, 'rpe': X, 'type': X, 'src': X, 'sport': X}], 'comps': [{'date': '2027-03-01', 'name': X, 'wc': X, 'kind': X}]}
    await pg.evaluate("(t) => navigator.clipboard.writeText(t)", json.dumps(pkt))
    await pg.evaluate("ui.sheet=null; ui.tab='me'; ui.meSec='rz'; render()"); await pg.click('[data-act=syncRun]'); await pg.wait_for_timeout(300)
    await walk('Abgleich')
    # 4. Online-Treffer mit HTML und unsinnigen Zahlen
    r = await pg.evaluate("(X) => [offFood({ code: '1' + X, product_name: X, brands: X, nutriments: { 'energy-kcal_100g': 50, proteins_100g: 5 } }), offFood({ product_name: 'a', nutriments: { 'energy-kcal_100g': 5000, proteins_100g: 5 } }), offFood({ product_name: 'a', nutriments: { 'energy-kcal_100g': '1e3', proteins_100g: -5 } })]", X)
    assert r[0]['off'].isdigit() and r[1] is None and r[2] is None, r
    err = await pg.evaluate('window.__err'); assert not err, err
    await b.close()
  if errs: print('JS-Fehler:', errs[:5]); sys.exit(1)
  print('Sicherheitstest ok')
asyncio.run(main())
