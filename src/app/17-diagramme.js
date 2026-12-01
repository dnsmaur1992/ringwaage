/* ---------- Diagramme (SVG, ohne Bibliothek) ---------- */
function lineChart({ series, hlines = [], xs, w = 340, h = 180, yPad = 0.6, labels = [] }) {
  const all = series.flatMap((s) => s.pts.map((p) => p[1])).concat(hlines.map((l) => l.y)).filter((v) => v != null && isFinite(v));
  if (!all.length) return `<div class="sub">Noch keine Daten.</div>`;
  let lo = Math.min(...all) - yPad, hi = Math.max(...all) + yPad;
  if (hi - lo < 2) { const m = (hi + lo) / 2; lo = m - 1; hi = m + 1; }
  const L = 34, R = 8, T = 10, B = 22, iw = w - L - R, ih = h - T - B, n = Math.max(1, xs - 1);
  const X = (i) => L + (i / n) * iw, Y = (v) => T + (1 - (v - lo) / (hi - lo)) * ih;
  let o = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">`;
  const step = (hi - lo) / 4;
  for (let k = 0; k <= 4; k++) { const v = lo + step * k; o += `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)" stroke-width="1"/><text x="${L - 5}" y="${Y(v) + 3}" text-anchor="end">${nf(v, hi - lo < 8 ? 1 : 0)}</text>`; }
  for (const l of hlines) if (l.y != null) o += `<line x1="${L}" x2="${w - R}" y1="${Y(l.y)}" y2="${Y(l.y)}" stroke="${l.color}" stroke-width="1.5" stroke-dasharray="${l.dash || "5 4"}"/>`;
  for (const s of series) {
    if (!s.pts.length) continue;
    if (s.area && s.pts.length > 1) { const id = "ga" + Math.random().toString(36).slice(2, 7); o += `<defs><linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${s.color}" stop-opacity=".28"/><stop offset="1" stop-color="${s.color}" stop-opacity="0"/></linearGradient></defs><polygon fill="url(#${id})" points="${X(s.pts[0][0]).toFixed(1)},${T + ih} ${s.pts.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ")} ${X(s.pts[s.pts.length - 1][0]).toFixed(1)},${T + ih}"/>`; }
    if (s.line !== false && s.pts.length > 1) o += `<polyline fill="none" stroke="${s.color}" stroke-width="${s.width || 2.5}" stroke-linejoin="round" stroke-linecap="round" points="${s.pts.map((p) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join(" ")}"/>`;
    if (s.dots) for (const p of s.pts) o += `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${s.r || 2.5}" fill="${s.color}" opacity="${s.op || 1}"/>`;
  }
  for (const [i, t] of labels) o += `<text x="${X(i)}" y="${h - 6}" text-anchor="middle">${t}</text>`;
  return o + `</svg>`;
}
function barChart({ vals, w = 340, h = 150, color = "var(--ice)", band, line, labels = [], max, fmt = n0, colorFn }) {
  const vs = vals.map((v) => v || 0), top = Math.max(max || 0, ...vs, band ? band[1] : 0, line || 0) * 1.1 || 1;
  const L = 34, R = 8, T = 8, B = 22, iw = w - L - R, ih = h - T - B, bw = iw / vs.length;
  const Y = (v) => T + (1 - v / top) * ih;
  let o = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img">`;
  for (let k = 0; k <= 3; k++) { const v = (top / 3) * k; o += `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 5}" y="${Y(v) + 3}" text-anchor="end">${fmt(v)}</text>`; }
  if (band) o += `<rect x="${L}" width="${iw}" y="${Y(band[1])}" height="${Y(band[0]) - Y(band[1])}" fill="var(--done)" opacity=".12"/>`;
  vs.forEach((v, i) => { if (v > 0) o += `<rect x="${(L + i * bw + bw * 0.18).toFixed(1)}" width="${(bw * 0.64).toFixed(1)}" y="${Y(v).toFixed(1)}" height="${(T + ih - Y(v)).toFixed(1)}" rx="3" fill="${colorFn ? colorFn(v, i) : color}"/>`; });
  if (line) o += `<line x1="${L}" x2="${w - R}" y1="${Y(line)}" y2="${Y(line)}" stroke="var(--frost)" stroke-dasharray="4 4" opacity=".5"/>`;
  for (const [i, t] of labels) o += `<text x="${L + i * bw + bw / 2}" y="${h - 6}" text-anchor="middle">${t}</text>`;
  return o + `</svg>`;
}
/* Waagen-Skala für „Heute“: 220°-Bogen von 0 bis max, grüner Zielbereich lo–hi, goldener Füllstand bis k, Zeiger.
   Der Zeiger trägt data-rot; render() lässt ihn beim ersten Anzeigen von 0 aus einschwingen. */
function dialSvg(k, lo, hi) {
  const max = Math.ceil(Math.max(hi * 1.3, k * 1.05, 1000) / 500) * 500, cx = 160, cy = 150, R = 118, a0 = 200, sw = 220;
  const ang = (v) => a0 - (Math.max(0, Math.min(v, max)) / max) * sw;
  const pt = (deg, r) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
  const arc = (v1, v2, r) => { const [x1, y1] = pt(ang(v1), r), [x2, y2] = pt(ang(v2), r); return `M${x1.toFixed(1)} ${y1.toFixed(1)} A${r} ${r} 0 ${ang(v1) - ang(v2) > 180 ? 1 : 0} 1 ${x2.toFixed(1)} ${y2.toFixed(1)}`; };
  const over = k > hi * 1.15;
  let ticks = "";
  for (let v = 0; v <= max; v += 250) {
    const major = v % 1000 === 0, [x1, y1] = pt(ang(v), R - 13), [x2, y2] = pt(ang(v), R - (major ? 25 : 19));
    ticks += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${major ? "#6d717a" : "#3a3e46"}" stroke-width="${major ? 2 : 1.2}" stroke-linecap="round"/>`;
    if (major) { const [tx, ty] = pt(ang(v), R - 37); ticks += `<text x="${tx.toFixed(1)}" y="${(ty + 4).toFixed(1)}" text-anchor="middle">${v ? nf(v / 1000, 0) + "k" : "0"}</text>`; }
  }
  return `<svg class="dial" viewBox="0 0 320 190" role="img" aria-label="${n0(k)} von ${n0(lo)} bis ${n0(hi)} kcal">
    <defs><linearGradient id="dg" x1="0" x2="1"><stop offset="0" stop-color="#8f7445"/><stop offset="1" stop-color="#e3c07c"/></linearGradient></defs>
    <path d="${arc(0, max, R)}" fill="none" stroke="#23262c" stroke-width="12" stroke-linecap="round"/>
    <path d="${arc(lo, hi, R)}" fill="none" stroke="var(--done)" stroke-opacity=".6" stroke-width="12"/>
    ${k > 0 ? `<path d="${arc(0, k, R)}" fill="none" stroke="${over ? "var(--ember)" : "url(#dg)"}" stroke-width="12" stroke-linecap="round"/>` : ""}
    ${ticks}
    <g class="needle" data-rot="${(-ang(k)).toFixed(1)}" style="transform:rotate(${(-ang(k)).toFixed(1)}deg)"><path d="M${cx} ${cy - 3.5} L${cx + R - 30} ${cy} L${cx} ${cy + 3.5} Z" fill="${over ? "var(--ember)" : "var(--frost)"}"/></g>
    <circle cx="${cx}" cy="${cy}" r="11" fill="var(--ice)"/><circle cx="${cx}" cy="${cy}" r="4.5" fill="#15171b"/>
  </svg>`;
}
/* kleine Verlaufslinie (z. B. Gewicht der letzten Wochen) */
function sparkSvg(vals, color = "var(--ice)") {
  const v = vals.filter((x) => x != null);
  if (v.length < 2) return "";
  const lo = Math.min(...v), hi = Math.max(...v), W = 120, H = 46, pad = 4;
  const pts = vals.map((x, i) => (x == null ? null : [pad + (i / (vals.length - 1)) * (W - 2 * pad), pad + (1 - (x - lo) / (hi - lo || 1)) * (H - 2 * pad)])).filter(Boolean);
  const line = pts.map((p) => p.map((n) => n.toFixed(1)).join(",")).join(" "), last = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${W} ${H}" aria-hidden="true"><polygon points="${pts[0][0].toFixed(1)},${H} ${line} ${last[0].toFixed(1)},${H}" fill="${color}" opacity=".12"/><polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.2" fill="${color}"/></svg>`;
}
