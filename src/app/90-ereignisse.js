/* ---------- Ereignisse ---------- */
document.addEventListener("click", (ev) => {
  const t = ev.target.closest("[data-tab],[data-act],[data-o],[data-om],[data-ocook]");
  if (!t) return;
  if (t.dataset.act === "closeSheet" && t.classList.contains("sheet-bg") && ev.target !== t) return; // Klick ins Sheet schließt nicht
  if (t.dataset.tab) { if (t.dataset.tab === "me") ui.meSec = null; ui.tab = t.dataset.tab; ui.sheet = null; if (ui.tab === "food") ui.day = ui.dayT || null; render(); scrollTo(0, 0); return; }
  if (t.dataset.o) {
    onbRead();
    let v = t.dataset.v; if (v === "true") v = true; else if (v === "false") v = false; else if (/^\d+(\.\d+)?$/.test(v)) v = +v;
    ui.onb.d[t.dataset.o] = v; render(); return;
  }
  if (t.dataset.ocook) {
    onbRead();
    const ck = [...(ui.onb.d.cook || [2, 2, 2, 2, 2, 2, 2])]; ck[+t.dataset.ocook] = +t.dataset.v; ui.onb.d.cook = ck; render(); return;
  }
  if (t.dataset.om) {
    onbRead();
    const k = t.dataset.om, arr = new Set(ui.onb.d[k] || []);
    arr.has(t.dataset.v) ? arr.delete(t.dataset.v) : arr.add(t.dataset.v);
    if (k === "intol" && arr.has("dairy")) arr.delete("lactose");
    ui.onb.d[k] = [...arr]; render(); return;
  }
  act(t.dataset.act, t.dataset.v, t);
});
document.addEventListener("change", (ev) => {
  if (ev.target.id === "fUnit") return pickPreview();
  if (ev.target.dataset && ev.target.dataset.bamt != null) return basketAmount(+ev.target.dataset.bamt, ev.target.value);
  const k = ev.target.dataset && ev.target.dataset.shop;
  if (k) { const st = (S.shop[S.plan.start] = S.shop[S.plan.start] || {}); st[k] = ev.target.checked; ev.target.closest("label").classList.toggle("done", ev.target.checked); save(); }
});
document.addEventListener("input", (ev) => {
  if (ev.target.id === "fS") { ui.pick = null; const p = document.getElementById("fPick"); if (p) p.innerHTML = ""; foodResults(); }
  if (ev.target.id === "fAmt") pickPreview();
  if (ev.target.id === "helpQ") return helpFilter(ev.target.value);
  if (ev.target.id === "bName") ui.bName = ev.target.value;
});
document.addEventListener("keydown", (ev) => { if (ev.key === "Enter" && ev.target.id === "wIn") act("saveW"); });

function act(a, v) {
  const f = A[a];
  if (f) f(v, iso(today()), a);
}
