"""Klicktest im Handy-Format:  python3 tests/e2e.py   (vorher python3 tools/build.py)
Fragebogen mit Ringzeit-Import, alle Tabs, Essen suchen/eintragen, Plan tauschen, Rückfrage-Dialog,
Profile Jugendlich/Essstörung/Ramadan. Bildschirmfotos landen in build/shots/. Endet mit Fehlercode bei JS-Fehlern."""
import asyncio, os, sys
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + R + '/build/vorschau.html'; OUT = R + '/build/shots/'; os.makedirs(OUT, exist_ok=True)
CHROME = next((p for p in ['/usr/bin/google-chrome', '/usr/bin/chromium'] if os.path.exists(p)), None)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, permissions=['clipboard-read', 'clipboard-write'])
    pg = await ctx.new_page()
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    shot = lambda n: pg.screenshot(path=OUT + n + '.png', full_page=True)
    await pg.goto(URL)
    await pg.click('details summary')
    async with pg.expect_file_chooser() as fc: await pg.click('[data-act=rzFileOnb]')
    await (await fc.value).set_files(R + '/tests/ringzeit-beispiel.json')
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
    y = await pg.evaluate("iso(addDays(today(),-1))"); await pg.click(f'[data-act=pickDay][data-v="{y}"]'); await pg.click('[data-act=water][data-v="1"]')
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
    await pg.click('[data-act=reset]'); await pg.click('.sheet .btn.sec')
    assert await pg.evaluate('S.profile.done'), 'Abbrechen hat gelöscht'
    st = await pg.evaluate('[S.weights.length, S.rz.log.length, S.food[iso(today())].length, S.myfoods.length]')
    assert st[0] >= 9 and st[1] == 5 and st[2] == 5 and st[3] == 1, st
    # Abgleich über die Zwischenablage: Paket von Ringzeit → übernehmen → eigenes Paket liegt danach in der Zwischenablage
    pkt = '{"sync":"ringwaage-sync","v":1,"from":"ringzeit","at":"2026-12-01T06:00:00Z","profile":{"birth":"1992-05-10","sex":"m","height":182,"at":9999999999999},"weights":[{"date":"2026-11-01","kg":81}],"log":[{"date":"' + await pg.evaluate('iso(today())') + '","minutes":60,"rpe":7,"type":"T","src":"own"}],"comps":[]}'
    await pg.evaluate(f"navigator.clipboard.writeText({pkt!r})")
    await pg.click('[data-tab=me]'); await pg.click('[data-act=syncRun]'); await pg.wait_for_timeout(300); await shot('08-abgleich')
    r = await pg.evaluate("[S.rz.sync, P().height, S.weights.some(w=>w.date==='2026-11-01'), Math.round(dayTrainKcal(iso(today())))]")
    assert r[0] and r[1] == '182' and r[2] and r[3] > 300, r
    back = await pg.evaluate('navigator.clipboard.readText()'); assert '"from":"ringwaage"' in back, back[:80]
    await pg.click('.sheet .x')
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
    await b.close()
    print('JS-Fehler:', errs) if errs else print('e2e ok – Bilder in build/shots/')
    sys.exit(1 if errs else 0)
asyncio.run(main())
