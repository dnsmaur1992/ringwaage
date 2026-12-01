"""Screenshots für README:  python3 tools/screenshots.py   (vorher python3 tools/build.py)
Füllt die App mit Beispieldaten (6 Wochen) und speichert Bilder nach docs/*.jpg sowie das Banner docs/banner.jpg."""
import asyncio, os, io
from playwright.async_api import async_playwright
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = 'file://' + R + '/build/vorschau.html'
CHROME = next((p for p in ['/usr/bin/google-chrome', '/usr/bin/chromium'] if os.path.exists(p)), None)
DEMO = r"""(() => {
  const t = today(), d = (n) => iso(addDays(t, -n)), W = [], F = {}, WA = {}, SL = {}, LOG = [];
  for (let i = 42; i >= 0; i--) {
    if (i % 2 === 0 || i < 7) W.push({ date: d(i), kg: Math.round((80.6 - (42 - i) * 0.05 + Math.sin(i * 1.7) * 0.45) * 10) / 10 });
    if (i <= 20 && i > 0) { F[d(i)] = [{ id: 'a' + i, s: 'b', n: 'Overnight Oats', k: 520, p: 22, kh: 62, fe: 19 }, { id: 'b' + i, s: 'l', n: 'Hähnchen-Reis-Bowl', k: 760, p: 52, kh: 85, fe: 20 }, { id: 'c' + i, s: 'd', n: 'Linsen-Dal mit Reis', k: 690 + (i % 4) * 90, p: 30, kh: 95 + (i % 4) * 12, fe: 18 + (i % 4) * 4 }, { id: 'e' + i, s: 's', n: 'Skyr mit Banane', k: 310, p: 25, kh: 48, fe: 1 }]; WA[d(i)] = 7 + (i % 4); SL[d(i)] = 6.5 + (i % 5) * 0.4; }
    if ([1, 3, 5].includes(addDays(t, -i).getDay()) || i === 0) LOG.push({ date: d(i), minutes: 75, rpe: 6 + (i % 3), type: ['T', 'P', 'K'][i % 3], src: 'own', sport: 'kickboxing' });
    if (addDays(t, -i).getDay() === 2 && i > 0) LOG.push({ date: d(i), minutes: 90, rpe: 7, type: 'V', src: 'club', sport: 'kickboxing' });
  }
  F[d(0)] = [{ id: 'x1', s: 'b', n: '5 × Maiswaffel', k: 143, p: 3, kh: 29.6, fe: 0.9 }, { id: 'x2', s: 'b', n: 'Körniger Frischkäse (Hüttenkäse) (200 g)', k: 180, p: 24, kh: 5.2, fe: 8 }, { id: 'x3', s: 'l', n: 'Hähnchen-Reis-Bowl mit Brokkoli', k: 760, p: 52, kh: 85, fe: 20 }, { id: 'x4', s: 's', n: 'Banane', k: 108, p: 1.3, kh: 24, fe: 0.2 }];
  WA[d(0)] = 5; SL[d(0)] = 7.5;
  const comp = { date: d(-46), name: 'Hessen-Cup', wc: 75 };
  S = hydrate({ profile: { ...DEFAULT_PROFILE, name: 'Dennis', birth: '1992-05-10', sex: 'm', height: '180', goal: 'lose', target: '76', pace: 'slow', days: 3, minutes: 75, club: 1, clubMin: 90, comp, done: true },
    weights: W, food: F, water: WA, sleep: SL, rz: { at: d(0), log: LOG, comps: [], sync: true },
    body: [{ date: d(40), waist: 88, hip: 98, arm: 35 }, { date: d(20), waist: 86.5, hip: 97, arm: 35.5 }, { date: d(1), waist: 85, hip: 96.5, arm: 35.5 }],
    recipes: [{ id: 'r1', n: 'Frischkäse mit Maiswaffeln', items: [{ n: 'Körniger Frischkäse (Hüttenkäse)', k: 90, p: 12, kh: 2.6, fe: 4, unit: false, ml: false, a: 200 }, { n: 'Maiswaffel', k: 380, p: 8, kh: 79, fe: 2.5, unit: false, ml: false, a: 37.5, cnt: 5, pn: 'Stück' }] }],
    syncAt: Date.now() });
  save(); ui.onb = null; ui.sheet = null; ui.tab = 'today'; render(); scrollTo(0, 0);
})()"""
async def shot(pg, name, full=False, clip_h=None):
  await pg.wait_for_timeout(250)
  b = await pg.screenshot(full_page=full)
  im = Image.open(io.BytesIO(b)).convert('RGB')
  if clip_h: im = im.crop((0, 0, im.width, min(im.height, clip_h)))
  im.save(R + f'/docs/{name}.jpg', quality=82, optimize=True)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(executable_path=CHROME) if CHROME else await p.chromium.launch()
    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, permissions=['clipboard-read', 'clipboard-write'])
    pg = await ctx.new_page()
    await pg.goto(URL); await pg.evaluate(DEMO)
    await pg.evaluate("document.querySelectorAll('#syncBar,#toast').forEach(e=>e.remove())")
    await shot(pg, 'heute')
    await pg.click('[data-tab=food]'); await pg.click('[data-act=addFood][data-v=d]'); await pg.fill('#fS', 'körniger')
    await pg.click('[data-act=pickFood][data-v="0"]'); await pg.click('[data-act=por][data-v="g|200"]'); await pg.click('[data-act=addBasket]')
    await pg.fill('#fS', 'maiswaffel'); await pg.click('[data-act=pickFood][data-v="0"]'); await pg.fill('#fAmt', '5'); await pg.click('[data-act=addBasket]')
    await pg.fill('#fS', 'pils'); await pg.click('[data-act=pickFood][data-v="0"]')
    await pg.evaluate("document.querySelector('.sheet').scrollTop=0")
    await shot(pg, 'essen-korb')
    await pg.click('.sheet .x'); await pg.evaluate("scrollTo(0,0)"); await shot(pg, 'essen')
    await pg.click('[data-tab=stats]'); await pg.evaluate("scrollTo(0,0)"); await shot(pg, 'verlauf')
    await pg.evaluate("scrollTo(0, document.querySelectorAll('.panel')[4].offsetTop - 70)"); await shot(pg, 'verlauf-2')
    await pg.click('[data-tab=plan]'); await pg.evaluate("ui.planDay=wdi(today()); S.plan.days[ui.planDay][0]={s:S.plan.days[ui.planDay][0].s, r:'r1'}; S.plan.custom=true; save(); render()")
    await pg.evaluate("scrollTo(0,0)"); await shot(pg, 'plan')
    await pg.click('[data-tab=me]'); await pg.evaluate("ui.sheet=null; render(); scrollTo(0, [...document.querySelectorAll('.panel h2')].find(h=>h.textContent==='Ringzeit').parentElement.offsetTop - 80)"); await shot(pg, 'abgleich')
    await pg.evaluate("ui.onb={step:ONB_STEPS.indexOf('plan'), d:{...JSON.parse(JSON.stringify(P())), autoPlan:false}, kg:'78,5'}; render(); scrollTo(0,0)")
    await shot(pg, 'fragebogen')
    # Banner
    def uri(n): import base64; return 'data:image/jpeg;base64,' + base64.b64encode(open(R + f'/docs/{n}.jpg', 'rb').read()).decode()
    import base64
    ff = lambda f: base64.b64encode(open(R + '/src/fonts/' + f, 'rb').read()).decode()
    fonts = f"""<style>@font-face{{font-family:S;font-weight:700;src:url(data:font/woff2;base64,{ff('saira-condensed-latin-700-normal.woff2')})}}@font-face{{font-family:M;font-weight:200 800;src:url(data:font/woff2;base64,{ff('manrope-latin-wght-normal.woff2')})}}</style>"""
    html = fonts + f"""<html><body style="margin:0;width:1600px;height:640px;background:radial-gradient(120% 90% at 80% 0%,#1b1e24 0%,#0a0b0d 62%);font-family:S,'Arial Narrow',sans-serif;color:#ece8e1;overflow:hidden;position:relative">
    <div style="position:absolute;left:90px;top:150px;width:700px">
      <div style="font-size:150px;font-weight:700;letter-spacing:6px;line-height:.9">RING<span style="color:#c9a86a">WAAGE</span></div>
      <div style="font-size:40px;margin-top:26px;line-height:1.25;font-family:M,Arial,sans-serif;font-weight:500">Kalorien, Gewicht &amp; Erholung –<br>passend zu deinem Training</div>
      <div style="margin-top:34px;display:flex;gap:12px;font:600 22px M,Arial,sans-serif">
        <span style="border:2px solid #c9a86a;color:#c9a86a;border-radius:99px;padding:8px 18px">kostenlos</span>
        <span style="border:2px solid #8ec9a4;color:#8ec9a4;border-radius:99px;padding:8px 18px">offline</span>
        <span style="border:2px solid #6f9fe0;color:#6f9fe0;border-radius:99px;padding:8px 18px">Daten nur auf dem Handy</span></div>
      <div style="position:absolute;left:0;top:-70px;width:120px;height:6px;background:#c8404a;border-radius:3px"></div>
    </div>
    {''.join(f'<img src="{uri(n)}" style="position:absolute;left:{x}px;top:{y}px;width:300px;border-radius:34px;border:6px solid #24272d;box-shadow:0 30px 80px rgba(0,0,0,.6);transform:rotate({r}deg)">' for n,x,y,r in [('verlauf',880,70,-6),('heute',1130,40,4),('essen-korb',1370,110,10)])}
    </body></html>"""
    bp = await b.new_page(viewport={'width': 1600, 'height': 640})
    await bp.set_content(html); await bp.wait_for_timeout(300)
    Image.open(io.BytesIO(await bp.screenshot())).convert('RGB').save(R + '/docs/banner.jpg', quality=85, optimize=True)
    await b.close(); print('Bilder in docs/')
asyncio.run(main())
