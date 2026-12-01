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
