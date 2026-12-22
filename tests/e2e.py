"""Klicktest im Handy-Format:  python3 tests/e2e.py   (vorher python3 tools/build.py)
Fragebogen mit Ringzeit-Import, alle Tabs, Essen suchen/eintragen, Plan tauschen, Rückfrage-Dialog,
Profile Jugendlich/Essstörung/Ramadan. Bildschirmfotos landen in build/shots/. Endet mit Fehlercode bei JS-Fehlern."""
import os, asyncio, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + R + '/build/vorschau.html'; OUT = R + '/build/shots/'; os.makedirs(OUT, exist_ok=True)
CHROME = next((p for p in ['/usr/bin/google-chrome', '/usr/bin/chromium'] if os.path.exists(p)), None)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='en-US' if os.environ.get('RW_EN') else 'de-DE', permissions=['clipboard-read', 'clipboard-write'])
    pg = await ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    shot = lambda n: pg.screenshot(path=OUT + n + '.png', full_page=True)
    await pg.goto(URL)
    await pg.click('details summary')
    async with pg.expect_file_chooser() as fc: await pg.click('[data-act=rzFileOnb]')
    await (await fc.value).set_files(R + '/tests/ringzeit-beispiel.json')
    for _ in range(20):
        if await pg.evaluate('!!(S.rz && S.rz.log.length)'): break
        await pg.wait_for_timeout(100)
    assert await pg.evaluate('S.rz && S.rz.log.length') == 5, 'Datei-Import'
    await pg.evaluate("S.rz=null; S.weights=[]; render()")
    await pg.click('details summary'); await pg.click('[data-act=rzPasteOnb]'); await pg.fill('#rzTxt', open(R + '/tests/ringzeit-beispiel.json').read()); await pg.click('[data-act=rzPasteGo]')
    assert await pg.evaluate('S.rz && S.rz.log.length') == 5, 'Text-Import'
    await pg.click('[data-act=onbNext]'); await pg.fill('#oName', 'Test')
    await pg.click('[data-act=onbNext]'); await pg.click('[data-o=goal][data-v=lose]'); await pg.fill('#oT', '75')
    for _ in range(4): await pg.click('[data-act=onbNext]')   # Sport, Alltag, Mahlzeiten, Plan-Frage
    assert await pg.evaluate('ONB_STEPS[ui.onb.step]') == 'plan'
    await pg.click('[data-o=autoPlan][data-v=true]'); await pg.click('[data-act=onbNext]'); await pg.click('[data-act=onbNext]')
    await pg.click('[data-o=faith][data-v=halal]'); await pg.click('[data-act=onbNext]')
    await pg.click('[data-om=intol][data-v=lactose]'); await pg.click('[data-act=onbNext]')
    await pg.click('[data-ocook="1"][data-v="0"]'); await pg.click('[data-ocook="3"][data-v="1"]'); await shot('01b-kochen')
    assert await pg.evaluate('ui.onb.d.cook.join("")') == '2021222'
    for _ in range(2): await pg.click('[data-act=onbNext]')
    await shot('01-zusammenfassung'); await pg.click('[data-act=onbNext]')
    await pg.fill('#wIn', '77,6'); await pg.click('[data-act=saveW]')
    # Wochenleiste: gestern wählen, Wasser eintragen, zurück zu heute
    y = await pg.evaluate("iso(addDays(today(),-1))")
    if not await pg.locator(f'[data-act=pickDay][data-v="{y}"]').count(): await pg.click('[data-act=weekNav][data-v="-7"]')   # montags liegt gestern in der Vorwoche
    await pg.click(f'[data-act=pickDay][data-v="{y}"]'); await pg.click('[data-act=water][data-v="1"]')
    assert await pg.evaluate(f"S.water['{y}']") == 1; await shot('02a-gestern'); await pg.click('[data-act=pickDay][data-v="' + await pg.evaluate('iso(today())') + '"]')
    await pg.click('[data-act=water][data-v="1"]'); await pg.click('[data-act=sleep][data-v="0.5"]'); await pg.click('[data-act=eatPlan]')
    await shot('02-heute')
    await pg.click('[data-tab=food]'); await pg.click('[data-act=addFood][data-v=l]'); await pg.fill('#fS', 'big mac')
    await pg.click('[data-act=pickFood][data-v="0"]'); await pg.click('[data-act=addPicked]')
    # Zutaten-Korb: 200 g körniger Frischkäse + 5 Maiswaffeln, als Gericht gespeichert
    await pg.click('[data-act=addFood][data-v=b]'); await pg.fill('#fS', 'körniger')
    await pg.click('[data-act=pickFood][data-v="0"]'); await pg.click('[data-act=por][data-v="g|200"]'); await pg.click('[data-act=addBasket]')
    await pg.fill('#fS', 'maiswaffel'); await pg.click('[data-act=pickFood][data-v="0"]'); await pg.fill('#fAmt', '5'); await pg.click('[data-act=addBasket]')
    await pg.fill('#bName', 'Frischkäse mit Maiswaffeln'); await shot('03a-korb'); await pg.click('[data-act=bLog]')
    assert await pg.evaluate('S.recipes.length') == 1
    kc = await pg.evaluate("S.recipes[0].items.map(it=>Math.round(itemK(it)))"); assert kc == [180, 143], kc
    names = await pg.evaluate("foodOf(iso(today())).map(f=>f.n)"); assert '5 × Maiswaffel' in names and 'Körniger Frischkäse (Hüttenkäse) (200 g)' in names, names
    # freies Lebensmittel: kcal leer → aus Nährstoffen (20·4 + 40·4 + 10·9 = 330)
    await pg.click('[data-act=addFood][data-v=d]'); await pg.click('details summary'); await pg.fill('#fN', 'Eigene Suppe'); await pg.fill('#fP', '20'); await pg.fill('#fKH', '40'); await pg.fill('#fF', '10'); await pg.check('#fSave'); await pg.click('[data-act=saveFood]')
    fr = await pg.evaluate("foodOf(iso(today())).find(f=>f.n==='Eigene Suppe')"); assert fr['k'] == 330 and fr['kh'] == 40 and fr['fe'] == 10, fr
    await shot('03-essen')
    # Eintrag nachträglich ändern – derselbe Dialog wie beim Eintragen: Frischkäse 200 g → 300 g, Maiswaffeln 5 → 3 Stück, freie Suppe neu
    fid = await pg.evaluate("foodOf(iso(today())).find(f=>f.n.startsWith('Körniger')).id")
    await pg.click(f'[data-act=editFood][data-v="{fid}"]')
    assert await pg.input_value('#fAmt') == '200' and await pg.input_value('#fUnit') == 'g'
    await pg.fill('#fAmt', '300'); await pg.dispatch_event('#fAmt', 'input'); await shot('03b-eintrag-aendern'); await pg.click('[data-act=addPicked]')
    fr = await pg.evaluate(f"foodOf(iso(today())).find(f=>f.id==='{fid}')"); assert fr['k'] == 270 and fr['n'] == 'Körniger Frischkäse (Hüttenkäse) (300 g)' and fr['s'] == 'b', fr
    mid = await pg.evaluate("foodOf(iso(today())).find(f=>f.n.includes('Maiswaffel')).id")
    await pg.click(f'[data-act=editFood][data-v="{mid}"]'); assert await pg.input_value('#fAmt') == '5'
    await pg.fill('#fAmt', '3'); await pg.click('[data-act=addPicked]')
    fr = await pg.evaluate(f"foodOf(iso(today())).find(f=>f.id==='{mid}')"); assert fr['n'] == '3 × Maiswaffel' and fr['k'] == 86, fr
    sid = await pg.evaluate("foodOf(iso(today())).find(f=>f.n==='Eigene Suppe').id")
    await pg.click(f'[data-act=editFood][data-v="{sid}"]'); assert await pg.input_value('#fN') == 'Eigene Suppe' and await pg.input_value('#fK') == '330'
    await pg.fill('#fK', '400'); await pg.click('[data-act=saveFood]')
    fr = await pg.evaluate(f"foodOf(iso(today())).find(f=>f.id==='{sid}')"); assert fr['k'] == 400 and fr['s'] == 'd', fr
    n = await pg.evaluate("foodOf(iso(today())).length"); assert n == 5, n
    rt = await pg.evaluate("JSON.stringify(hydrate(JSON.parse(JSON.stringify(S))).food[iso(today())].find(f=>f.n.startsWith('Körniger')).src)"); assert '"a":300' in rt, rt
    await pg.click('[data-tab=plan]'); await pg.click('[data-act=planDay][data-v="1"]'); await shot('04-plan-ohne-kochen')
    await pg.click('[data-act=cookDay][data-v="1|2"]'); assert await pg.evaluate('P().cook[1]') == 2
    await pg.click('[data-act=swap]')
    await pg.click('[data-act=ownSlot]'); await pg.click('[data-act=setOwn]'); assert await pg.evaluate('S.plan.days[1].some(x=>x.r)')
    await pg.click('[data-act=tplSheet]'); await pg.fill('#tplName', 'Testwoche'); await pg.click('[data-act=tplSave]'); await pg.click('.sheet .x')
    assert await pg.evaluate('S.templates.length') == 1
    await shot('04b-plan-eigen')
    await pg.click('[data-act=shop]'); await pg.click('.sheet .x')
    await pg.click('[data-tab=stats]'); await pg.click('[data-act=addBody]'); await pg.fill('#b_waist', '84'); await pg.click('[data-act=saveBody]'); await shot('05-verlauf')
    await pg.click('[data-tab=me]'); await shot('06-profil')
    await pg.click('[data-act=meSec][data-v=data]'); await pg.click('[data-act=reset]'); await pg.click('.sheet .btn.sec')
    assert await pg.evaluate('S.profile.done'), 'Abbrechen hat gelöscht'
    st = await pg.evaluate('[S.weights.length, S.rz.log.length, S.food[iso(today())].length, S.myfoods.length]')
    assert st[0] >= 9 and st[1] == 5 and st[2] == 5 and st[3] == 1, st
    # Gericht bearbeiten: Menge ändern, speichern → gleiche id, neue Werte
    rid = await pg.evaluate('S.recipes[0].id'); k0 = await pg.evaluate('recipeMac(S.recipes[0]).k')
    await pg.click('[data-tab=me]'); await pg.click('[data-act=meSec][data-v=own]'); await pg.click(f'[data-act=editRecipe][data-v="{rid}"]')
    await pg.fill('[data-bamt="0"]', '300'); await pg.dispatch_event('[data-bamt="0"]', 'change'); await shot('09-gericht-bearbeiten')
    await pg.click('[data-act=bEdit]')
    r = await pg.evaluate('[S.recipes.length, S.recipes[0].id, recipeMac(S.recipes[0]).k]'); assert r[0] == 1 and r[1] == rid and r[2] > k0, (r, k0)
    # eigenes Lebensmittel bearbeiten
    await pg.click('[data-act=editOwn][data-v="0"]'); await pg.fill('#oN', 'Meine Suppe'); await pg.fill('#oK', '400'); await pg.click('[data-act=saveOwn]')
    assert await pg.evaluate('[S.myfoods[0].n, S.myfoods[0].k]') == ['Meine Suppe', 400]
    # Sprache umschalten und zurück (nur im deutschen Lauf)
    if not os.environ.get('RW_EN'):
      await pg.click('[data-tab=me]'); await pg.click('[data-act=lang][data-v=en]'); await pg.wait_for_timeout(100)
      await pg.click('[data-act=meSec][data-v=about]'); t = await pg.inner_text('#app'); assert 'Your details' in t and 'Deine Angaben' not in t, t[:200]
      assert await pg.evaluate('nf(1234.5)') == '1,234.5' and await pg.evaluate('num("1,200")') == 1200
      await shot('12-englisch'); await pg.click('[data-act=lang][data-v=de]'); await pg.wait_for_timeout(100)
      assert 'Deine Angaben' in await pg.inner_text('#app'); await pg.click('[data-act=meSec][data-v=""]')
    # Sicherungs-Erinnerung: erst mit einer Woche Daten und nach 14 Tagen; Export und „Später“ blenden sie aus
    r = await pg.evaluate("""(() => { const D = 864e5, bak = JSON.stringify(S), out = [];
      S.weights = Array.from({ length: 10 }, (_, i) => ({ date: iso(addDays(today(), -20 + i)), kg: 80 })); S.backupAt = 0; S.backupSnooze = 0;
      out.push(backupDue()); S.backupAt = Date.now() - 3 * D; out.push(backupDue()); S.backupAt = Date.now() - 15 * D; out.push(backupDue());
      S.backupSnooze = Date.now() + D; out.push(backupDue()); S.backupSnooze = 0; S.weights = S.weights.slice(0, 3); S.food = {}; S.backupAt = 0; out.push(backupDue());
      S = hydrate(JSON.parse(bak)); return out; })()""")
    assert r == [True, False, True, False, False], r
    await pg.evaluate("S.backupAt = Date.now() - 20 * 864e5; S.backupSnooze = 0; ui.tab = 'today'; ui.dayT = null; render()")
    assert await pg.locator('.backupnote').count() == 1
    await pg.click('[data-act=backupLater]'); assert await pg.locator('.backupnote').count() == 0
    await pg.evaluate("S.backupSnooze = 0; S.backupAt = 0; save()")
    # vergangenen Tag im Tagebuch als vollständig abhaken, Verlauf zeigt „Dein Bedarf“ mit Formel und was noch fehlt
    await pg.evaluate("addFood(iso(addDays(today(), -1)), { s: 'l', n: 'Test', k: 600, p: 30 }); ui.tab = 'food'; ui.day = iso(addDays(today(), -1)); ui.sheet = null; render()")
    await pg.click('[data-act=dayDone]'); assert await pg.evaluate("isDone(iso(addDays(today(), -1)))")
    assert await pg.locator('.donebox.on').count() == 1; await shot('13-tag-vollstaendig')
    await pg.click('[data-tab=stats]'); t = await pg.inner_text('#needPanel'); assert ('1 von 14' in t or '1 of 14' in t) and ('Formel' in t or 'Formula' in t), t
    await pg.evaluate("ui.day = null")
    # Hilfe wie in Ringzeit: „?“ oben, Fragen zur Seite, Suche, „Hinzeigen“ markiert die Stelle
    await pg.click('[data-tab=stats]'); await pg.click('.helpbtn'); await pg.wait_for_selector('#helpQ')
    assert await pg.locator('.hhere .hq').count() >= 3; await shot('14-hilfe')
    await pg.fill('#helpQ', 'MET'); await pg.wait_for_timeout(100)
    vis = await pg.evaluate("[...document.querySelectorAll('.hgrp .hq')].filter(x=>!x.hidden).length"); assert vis >= 1, vis
    await pg.fill('#helpQ', 'xyzxyz'); await pg.wait_for_timeout(100); assert await pg.locator('.hnone:not([hidden])').count() == 1
    await pg.fill('#helpQ', ''); await pg.evaluate("A.helpGo('need')"); await pg.wait_for_timeout(150)
    assert await pg.locator('#needPanel.hlp').count() == 1
    await pg.click('[data-tab=today]'); await pg.evaluate("ui.dayT=null; render()")
    if await pg.locator('[data-act=help][data-v=trainkcal]').count():
      await pg.click('[data-act=help][data-v=trainkcal]'); t = await pg.inner_text('.sheet'); assert 'MET' in t and ('Ruheanteil' in t or 'resting' in t), t[:200]; await pg.click('.sheet .x')
    # Bericht
    await pg.click('[data-tab=stats]'); await pg.click('[data-act=report][data-v="7"]'); await shot('10-bericht')
    assert ('Avg. calories' if os.environ.get('RW_EN') else 'Ø Kalorien') in await pg.evaluate('reportText(reportData(7))') or os.environ.get('RW_SAMMELN')
    blob = await pg.evaluate('reportImage(reportData(30)).then(b=>b.size)'); assert blob > 20000, blob
    await pg.click('.sheet .x')
    # Online-Suche (Open Food Facts gemockt): aus → kein Knopf; an → Treffer, übernommen → offline im Cache
    async def off(route):
        await route.fulfill(json={'products': [{'code': '4000000000001', 'product_name': 'Testjoghurt <img src=x onerror=alert(1)>', 'brands': 'Testmarke', 'nutriments': {'energy-kcal_100g': 60, 'proteins_100g': 10, 'carbohydrates_100g': 4, 'fat_100g': 0.2}},
                                               {'code': '2', 'product_name': 'Kaputt', 'nutriments': {'energy-kcal_100g': 'viel'}}]})
    await pg.route('https://world.openfoodfacts.org/**', off)
    # neue Suche (search.openfoodfacts.org): Namen können als Objekt je Sprache kommen
    async def sal(route):
        await route.fulfill(json={'hits': [{'code': '4000000000002', 'product_name': {'main': 'Skyr Natur', 'de': 'Skyr Natur'}, 'brands': ['Testmarke'], 'nutriments': {'energy-kcal_100g': 63, 'proteins_100g': 11, 'carbohydrates_100g': 4, 'fat_100g': 0.2}}]})
    r = await pg.evaluate("(async () => { const a = await offSearch('skyr'); return a.map(f => f.n); })()")
    assert r == ['Testjoghurt <img src=x onerror=alert(1)> (Testmarke)'], ('Rückfall auf alte Suche', r)
    await pg.route('https://search.openfoodfacts.org/**', sal)
    r = await pg.evaluate("(async () => { const a = await offSearch('skyr'); return a.map(f => [f.n, f.k]); })()")
    assert r == [['Skyr Natur (Testmarke)', 63]], r
    await pg.unroute('https://search.openfoodfacts.org/**')
    await pg.click('[data-tab=food]'); await pg.click('[data-act=addFood] >> nth=0'); await pg.fill('#fS', 'testjoghurt xyz'); await pg.wait_for_timeout(250)
    assert await pg.locator('[data-act=offSearch]').count() == 0 and await pg.locator('[data-act=scan]').count() == 0
    await pg.click('.sheet .x'); await pg.evaluate('P().online=true;save()')
    await pg.click('[data-act=addFood] >> nth=0'); await pg.fill('#fS', 'testjoghurt xyz'); await pg.wait_for_timeout(250)
    await pg.click('[data-act=offSearch]'); await pg.wait_for_selector('[data-act=pickOff]'); await shot('11-online')
    assert await pg.locator('[data-act=pickOff]').count() == 1, 'kaputter Eintrag hätte rausfallen müssen'
    assert await pg.locator('#fOnline img').count() == 0, 'HTML aus Online-Daten wurde nicht maskiert'
    await pg.click('[data-act=pickOff]'); assert await pg.evaluate('S.offCache.length') == 1
    async def slow(route): await route.fulfill(status=429, body='zu viele')
    await pg.route('https://search.openfoodfacts.org/**', slow); await pg.unroute('https://world.openfoodfacts.org/**'); await pg.route('https://world.openfoodfacts.org/**', slow)
    await pg.fill('#fS', 'testjoghurt abc'); await pg.wait_for_timeout(250); await pg.click('[data-act=offSearch]'); await pg.wait_for_selector('#fOnline .note')
    t = await pg.inner_text('#fOnline'); assert ('Zu viele' in t or 'Too many' in t), t
    await pg.unroute('https://search.openfoodfacts.org/**'); await pg.unroute('https://world.openfoodfacts.org/**'); await pg.route('https://world.openfoodfacts.org/**', off)
    await pg.click('.sheet .x')
    # Sicherung → hydrate (Prüfung beim Laden/Import) verliert nichts
    a, h = await pg.evaluate("[JSON.parse(JSON.stringify(S)), JSON.parse(JSON.stringify(hydrate(JSON.parse(JSON.stringify(S)))))]")
    def diff(x, y, path=''):
      if isinstance(x, dict) and isinstance(y, dict):
        return [d for k in set(x) | set(y) for d in diff(x.get(k), y.get(k), path + '.' + k)]
      if isinstance(x, list) and isinstance(y, list) and len(x) == len(y):
        return [d for i, (u, v) in enumerate(zip(x, y)) for d in diff(u, v, path + f'[{i}]')]
      return [] if x == y or (x in (None, '', False) and y in (None, '', False)) else [f'{path}: {str(x)[:60]} → {str(y)[:60]}']
    dd = diff(a, h); assert not dd, dd[:10]
    # Abgleich über die Zwischenablage: Paket von Ringzeit → übernehmen → eigenes Paket liegt danach in der Zwischenablage
    pkt = '{"sync":"ringwaage-sync","v":1,"from":"ringzeit","at":"' + await pg.evaluate('new Date().toISOString()') + '","profile":{"birth":"1992-05-10","sex":"m","height":182,"at":9999999999999},"weights":[{"date":"2026-11-01","kg":81}],"log":[{"date":"' + await pg.evaluate('iso(today())') + '","minutes":60,"rpe":7,"type":"T","src":"own"}],"comps":[]}'
    await pg.evaluate(f"navigator.clipboard.writeText({pkt!r})")
    await pg.click('[data-tab=me]'); await pg.click('[data-act=meSec][data-v=rz]'); await pg.click('[data-act=syncRun]'); await pg.wait_for_timeout(300); await shot('08-abgleich')
    r = await pg.evaluate("[S.rz.sync, P().height, S.weights.some(w=>w.date==='2026-11-01'), Math.round(dayTrainKcal(iso(today())))]")
    assert r[0] and r[1] == '182' and r[2] and r[3] > 300, r
    back = await pg.evaluate('navigator.clipboard.readText()'); assert '"from":"ringwaage"' in back, back[:80]
    t = await pg.inner_text('.sheet'); assert all(any(w in t for w in ws) for ws in [('Von Ringzeit übernommen', 'Taken from Ringzeit'), ('Für Ringzeit kopiert', 'Copied for Ringzeit'), ('Nächster Schritt', 'Next step')]), t[:300]
    await shot('15-abgleich-ergebnis')
    t = await pg.evaluate("syncStatusHtml()"); assert 'Zuletzt übernommen' in t and 'Trainings bekannt bis' in t and 'An Ringzeit kopiert' in t, t[:400]
    # veralteter Stand: Hinweis auf „Heute“, Kachel sagt „noch nicht abgeglichen“
    t = await pg.evaluate("(() => { const o = S.rz.range.to; S.rz.range.to = iso(addDays(today(), -4)); const h = rzStaleNote(); S.rz.range.to = o; return h; })()"); assert '4 Tage alt' in t, t[:300]
    a, h = await pg.evaluate("[JSON.parse(JSON.stringify(S)), JSON.parse(JSON.stringify(hydrate(JSON.parse(JSON.stringify(S)))))]")
    dd = diff(a, h); assert not dd, dd[:10]
    await pg.click('.sheet .x')
    # Ratgeber: Liste unter Profil, Artikel mit Beispielen passend zur Ernährungsweise, „Nächstes Thema“, gelesen-Haken
    await pg.evaluate("P().diet='vegan'; P().intol=['soy']; ui.meSec=null; render()")
    await pg.click('[data-act=meSec][data-v=guide]'); await shot('16-ratgeber')
    await pg.click('.plist [data-act=read][data-v=eiweiss]'); t = await pg.inner_text('.sheet')
    assert ('Linsen' in t or 'lentils' in t) and 'Tofu' not in t and 'Quark' not in t and 'quark' not in t, t[:500]
    await shot('17-artikel'); await pg.click('.sheet [data-act=read]'); assert await pg.evaluate("!!S.wseen['r-eiweiss'] && !!S.wseen['r-abnehmen']")
    await pg.click('[data-act=readAll]'); assert await pg.locator('.chev.ok').count() >= 2
    await pg.evaluate("P().diet='omni'; P().intol=['lactose']; save()")
    # automatische Ziel-Korrektur: 4 Wochen kaum abgenommen → Hinweis auf „Heute“, Verlauf zeigt die Anpassung
    await pg.evaluate("""(() => { const P0 = P(); P0.goal='lose'; P0.pace='mid'; P0.target='70'; P0.goalAt=iso(addDays(today(),-30)); P0.health=[]; P0.nums=true;
      S.weights = Array.from({length:28},(_,k)=>({date:iso(addDays(today(),-27+k)),kg:Math.round((85-0.007*k+(k%3?0:0.3))*10)/10})); S.adj=null; ui.tab='today'; ui.dayT=null; save(); render(); })()""")
    assert await pg.locator('[data-act=adjSeen]').count(), 'Korrektur-Hinweis fehlt'
    await shot('18-korrektur-heute')
    await pg.click('[data-act=adjInfo]'); await pg.wait_for_timeout(200); await shot('19-korrektur-verlauf')
    assert await pg.evaluate("adjK() === -150 && S.adj.seen")
    await pg.click('[data-act=adjReset]'); await pg.click('[data-act=askYes]'); assert await pg.evaluate("adjK() === 0")
    await pg.evaluate("S.adj=null; save()")
    await pg.evaluate("S=hydrate({profile:{...DEFAULT_PROFILE,birth:'1990-01-01',sex:'m',height:'180',done:true},weights:[{date:iso(today()),kg:80}]});ui.onb=null;ui.tab='plan';render()")
    assert await pg.evaluate('planEmpty()'), 'ohne autoPlan sollte der Plan leer starten'
    await shot('04c-plan-leer'); await pg.click('[data-tab=today]'); await shot('02b-heute-ohne-plan')
    for name, prof in [('jugendlich', "{birth:'2010-03-01',sex:'f',height:'165',diet:'vegan',intol:['nuts','soy'],meals:5}"),
                       ('essstoerung', "{birth:'1990-03-01',sex:'x',height:'170',health:['ed'],faith:'kosher'}"),
                       ('ramadan', "{birth:'1995-03-01',sex:'m',height:'175',faith:'halal',ramadan:true,diet:'veg'}")]:
      await pg.evaluate(f"S=hydrate({{profile:{{...DEFAULT_PROFILE,...{prof},done:true}},weights:[{{date:iso(today()),kg:60}}]}});ui.onb=null;ui.tab='today';render()")
      for tab in ['today', 'food', 'plan', 'stats', 'me']: await pg.click(f'[data-tab={tab}]')
      await shot('07-' + name)
      if name != 'ramadan': assert not await pg.evaluate('showNums()'), name + ' zeigt Zahlen'
    if os.environ.get('RW_EN'):
      miss = await pg.evaluate("""(() => { const names = [...FOODS.map(f=>f.n), ...MEALS.map(m=>m.n), ...Object.values(ING).map(i=>i.n)].filter(n=>n && n.length>3);
        return [...tr.miss].filter(t => !names.some(n => t.includes(n))); })()""")
      open('build/fehlende-uebersetzungen.txt', 'w').write('\n'.join(sorted(set(miss))))
      print('fehlende Übersetzungen:', len(miss))
    await b.close()
    print('JS-Fehler:', errs) if errs else print('e2e ok – Bilder in build/shots/')
    sys.exit(1 if errs else 0)
asyncio.run(main())
