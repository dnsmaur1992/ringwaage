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
    pg = await b.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=2)
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    shot = lambda n: pg.screenshot(path=OUT + n + '.png', full_page=True)
    await pg.goto(URL)
    async with pg.expect_file_chooser() as fc: await pg.click('[data-act=rzFileOnb]')
    await (await fc.value).set_files(R + '/tests/ringzeit-beispiel.json')
    await pg.click('[data-act=onbNext]'); await pg.fill('#oName', 'Test')
    await pg.click('[data-act=onbNext]'); await pg.click('[data-o=goal][data-v=lose]'); await pg.fill('#oT', '75')
    for _ in range(4): await pg.click('[data-act=onbNext]')
    await pg.click('[data-o=faith][data-v=halal]'); await pg.click('[data-act=onbNext]')
    await pg.click('[data-om=intol][data-v=lactose]')
    for _ in range(3): await pg.click('[data-act=onbNext]')
    await shot('01-zusammenfassung'); await pg.click('[data-act=onbNext]')
    await pg.fill('#wIn', '77,6'); await pg.click('[data-act=saveW]')
    await pg.click('[data-act=water][data-v="1"]'); await pg.click('[data-act=sleep][data-v="0.5"]'); await pg.click('[data-act=eatPlan]')
    await shot('02-heute')
    await pg.click('[data-tab=food]'); await pg.click('[data-act=addFood][data-v=l]'); await pg.fill('#fS', 'big mac')
    await pg.click('[data-act=pickFood][data-v="0"]'); await pg.click('[data-act=addPicked]')
    await pg.click('[data-act=addFood][data-v=d]'); await pg.click('details summary'); await pg.fill('#fN', 'Eigene Suppe'); await pg.fill('#fK', '380'); await pg.check('#fSave'); await pg.click('[data-act=saveFood]')
    await shot('03-essen')
    await pg.click('[data-tab=plan]'); await pg.click('[data-act=swap]'); await shot('04-plan')
    await pg.click('[data-act=shop]'); await pg.click('.sheet .x')
    await pg.click('[data-tab=stats]'); await pg.click('[data-act=addBody]'); await pg.fill('#b_waist', '84'); await pg.click('[data-act=saveBody]'); await shot('05-verlauf')
    await pg.click('[data-tab=me]'); await shot('06-profil')
    await pg.click('[data-act=reset]'); await pg.click('.sheet .btn.sec')
    assert await pg.evaluate('S.profile.done'), 'Abbrechen hat gelöscht'
    st = await pg.evaluate('[S.weights.length, S.rz.log.length, S.food[iso(today())].length, S.myfoods.length]')
    assert st[0] >= 9 and st[1] == 5 and st[2] == 3 and st[3] == 1, st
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
