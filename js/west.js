/* How the west face performs: sun, panels, glass. Three drawings that move. */
const $ = s => document.querySelector(s), RAD = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, t) => a + (b - a) * t, ss = t => { t = clamp(t); return t * t * (3 - 2 * t); };
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#2b2230', STONE = '#f0dfcc', FOLD = '#cfb69e', GLASS = '#8fb0c9', LINE = '#5f7f99', HOT = '#d9772b', COOL = '#3f6f96';

function pane(canvas, draw) {
  const g = canvas.getContext('2d'); let on = false, seen = null;
  const size = () => { const r = Math.min(2, devicePixelRatio || 1); canvas.width = canvas.clientWidth * r; canvas.height = canvas.clientHeight * r; g.setTransform(r, 0, 0, r, 0, 0); paint(performance.now()); };
  const paint = t => { g.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight); draw(g, canvas.clientWidth, canvas.clientHeight, seen == null ? 0 : (t - seen) / 1000); };
  const loop = t => { if (!on) return; paint(calm ? (seen ?? 0) + 6000 : t); if (!calm) requestAnimationFrame(loop); };
  new IntersectionObserver(e => { const was = on; on = e[0].isIntersecting; if (on && seen == null) seen = performance.now(); if (on && !was) requestAnimationFrame(loop); }, { threshold: .25 }).observe(canvas);
  new ResizeObserver(size).observe(canvas); return { paint: () => paint(performance.now()) };
}
const font = (g, px, w = 400) => { g.font = `${w} ${px}px Alexandria, sans-serif`; };
function arrow(g, x0, y0, x1, y1, s = 9) { const a = Math.atan2(y1 - y0, x1 - x0); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - Math.cos(a - .42) * s, y1 - Math.sin(a - .42) * s); g.lineTo(x1 - Math.cos(a + .42) * s, y1 - Math.sin(a + .42) * s); g.fill(); }

export async function initWest() {
  const raw = await (await fetch('model/panels.json')).json(), P = [];
  for (const [x, a, b] of raw) { const n = Math.max(1, Math.round((b - a) / 4.8)), h = (b - a) / n; for (let i = 0; i < n; i++) P.push([18.5 - x, a + i * h, h]); }
  const X1 = 46.5, Y0 = 18.8, Y1 = 173.2, all = []; for (let c = 0; c < 32; c++) for (let r = 0; r < 33; r++) { const y = Y0 + (r - (c % 2 ? 0 : .5)) * 4.8, a = Math.max(Y0, y), b = Math.min(Y1, y + 4.8); if (b - a > 1) all.push([c * 1.5, a, b - a]); }
  const has = new Set(P.map(p => Math.round(p[0] / 1.5) + '|' + Math.round((p[1] + p[2] / 2) / 2.4)));
  all.forEach((p, i) => { p[3] = has.has(Math.round(p[0] / 1.5) + '|' + Math.round((p[1] + p[2] / 2) / 2.4)); p[4] = ((i * 7919) % 97) / 97; });

  /* a folded panel in elevation: widest at the fold, two tones */
  const panel = (g, x, yTop, h, k, lo = FOLD, hi = STONE) => { const a = .475 * k, b = .6 * k, m = yTop + h / 2; g.fillStyle = hi; g.beginPath(); g.moveTo(x - a, yTop); g.lineTo(x + a, yTop); g.lineTo(x + b, m); g.lineTo(x - b, m); g.fill(); g.fillStyle = lo; g.beginPath(); g.moveTo(x - b, m); g.lineTo(x + b, m); g.lineTo(x + a, yTop + h); g.lineTo(x - a, yTop + h); g.fill(); };

  /* 1. the sun on 21 June, solar time, latitude of Riyadh */
  const sl = $('#hour'), out = $('#hourout'); let hour = +sl.value, auto = !calm;
  const sunAt = h => { const L = 24.7 * RAD, D = 23.44 * RAD, w = (h - 12) * 15 * RAD, el = Math.asin(Math.sin(L) * Math.sin(D) + Math.cos(L) * Math.cos(D) * Math.cos(w)); const face = Math.cos(D) * Math.sin(w); return { el, face }; }; /* face: share of the beam that meets a wall looking due west */
  const A = pane($('#wSun'), (g, W, H, t) => {
    if (auto) { hour = 12.5 + 5.6 * (.5 - .5 * Math.cos(t * .45)); sl.value = hour; }
    const s = sunAt(hour), el = s.el / RAD, base = H - 46, k = Math.min((H - 90) / 190, W / 250), tx = W * .70, ang = Math.atan2(Math.sin(s.el), Math.max(.001, s.face));
    out.textContent = `${Math.floor(hour)}:${String(Math.floor(hour % 1 * 60)).padStart(2, '0')}, sun ${Math.round(el)}° above the horizon`;
    const warm = clamp(s.face); const bg = g.createLinearGradient(0, 0, 0, base); bg.addColorStop(0, `rgba(217,119,43,${.03 + .07 * warm})`); bg.addColorStop(1, `rgba(217,119,43,${.10 + .2 * warm})`); g.fillStyle = bg; g.fillRect(0, 0, W, base);
    g.strokeStyle = INK; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, base); g.lineTo(W, base); g.stroke();
    /* section of the tower, west face on the left */
    g.fillStyle = INK; g.fillRect(tx, base - 173 * k, 16 * k, 173 * k); g.fillRect(tx + 16 * k, base - 173 * k, 18 * k, 173 * k); g.fillRect(tx + 34 * k, base - 110 * k, 15 * k, 110 * k); g.fillRect(tx - 20 * k, base - 14 * k, 92 * k, 14 * k);
    g.strokeStyle = 'rgba(255,246,238,.28)'; g.lineWidth = 1; for (let i = 3; i < 36; i++) { const y = base - i * 4.8 * k; g.beginPath(); g.moveTo(tx, y); g.lineTo(tx + (i < 23 ? 49 : 34) * k, y); g.stroke(); }
    for (let y = 18.8; y < 170; y += 4.8) { const a = base - y * k, f = 2.2 * k; g.strokeStyle = `rgb(${mix(160, 226, warm)},${mix(130, 120, warm)},${mix(110, 44, warm)})`; g.lineWidth = Math.max(1.6, 1.0 * k); g.beginPath(); g.moveTo(tx - 1.5 * k, a); g.lineTo(tx - 1.5 * k - f, a - 2.4 * k); g.lineTo(tx - 1.5 * k, a - 4.8 * k); g.stroke(); }
    /* sun and rays */
    const R = Math.min(W * .56, H * .72), cx = tx, cy = base - 70 * k, sx = cx - Math.cos(ang) * R, sy = cy - Math.sin(ang) * R;
    g.strokeStyle = HOT; g.lineWidth = 1; g.setLineDash([2, 6]); g.beginPath(); g.arc(cx, cy, R, Math.PI, Math.PI * 1.5); g.stroke(); g.setLineDash([]);
    g.fillStyle = HOT; g.beginPath(); g.arc(sx, sy, 15, 0, 7); g.fill();
    g.strokeStyle = g.fillStyle = `rgba(217,119,43,${.25 + .75 * warm})`; g.lineWidth = 1.8; const dx = Math.cos(ang), dy = Math.sin(ang);
    for (let i = 0; i < 6; i++) { const hy = base - (30 + i * 26) * k, hx = tx - 4 * k, L = R * .62, f = (t * .35 + i * .37) % 1; const x0 = hx - dx * L, y0 = hy - dy * L; if (y0 < -H * .4) continue; g.globalAlpha = .35; g.beginPath(); g.moveTo(x0, y0); g.lineTo(hx, hy); g.stroke(); g.globalAlpha = 1; arrow(g, mix(x0, hx, f * .8), mix(y0, hy, f * .8), mix(x0, hx, f * .8 + .2), mix(y0, hy, f * .8 + .2), 8); }
    font(g, 14); g.fillStyle = INK; g.textAlign = 'left'; g.fillText('West', 12, base + 26); g.textAlign = 'right'; g.fillText('East', W - 12, base + 26);
  });
  sl.oninput = () => { auto = false; hour = +sl.value; A.paint(); };

  /* 2. panels move from everywhere to where the sun is */
  const tg = $('#redis'); let want = calm ? 1 : 0, cur = want, t0 = 0, touched = false;
  const label = () => { [...tg.children].forEach((b, i) => b.setAttribute('aria-pressed', i === want)); };
  [...tg.children].forEach((b, i) => b.onclick = () => { want = i; touched = true; label(); B.paint(); }); label();
  const B = pane($('#wPan'), (g, W, H, t) => {
    if (!touched && !calm && t > 1.6) { if (!want) { want = 1; label(); } }
    const dt = Math.min(.05, t - t0); t0 = t; cur = calm ? want : cur + clamp(want - cur, -dt * .45, dt * .45);
    const barW = Math.min(96, W * .17), k = Math.min((H - 12) / (Y1 - Y0), (W - barW - 70) / (X1 + 2)), fw = (X1 + 1.5) * k, x0 = Math.max(0, (W - barW - 56 - fw) / 2), y0 = H - 6, top = y0 - (Y1 - Y0) * k;
    const gr = g.createLinearGradient(x0, top, x0 + fw, y0); gr.addColorStop(0, '#a9c6da'); gr.addColorStop(1, '#6d8fa9'); g.fillStyle = gr; g.fillRect(x0, top, fw, y0 - top);
    g.strokeStyle = 'rgba(43,34,48,.22)'; g.lineWidth = .7; g.beginPath(); for (let y = Y0; y < Y1; y += 4.8) { const q = y0 - (y - Y0) * k; g.moveTo(x0, q); g.lineTo(x0 + fw, q); } g.stroke();
    for (const p of all) { const gone = p[3] ? 0 : ss((cur - p[4] * .55) / .45); if (gone >= 1) continue; g.globalAlpha = 1 - gone; panel(g, x0 + (p[0] + .75) * k, y0 - (p[1] + p[2] - Y0) * k - gone * 10, p[2] * k, k * (1 - gone * .5)); } g.globalAlpha = 1;
    const bx = x0 + fw + 40, bh = y0 - top, e = ss(cur), cut = mix(1, .4, e); g.fillStyle = '#c9ae8b'; g.fillRect(bx, top, barW, bh * cut); g.fillStyle = GLASS; g.fillRect(bx, top + bh * cut, barW, bh * (1 - cut));
    if (e > .6) { g.globalAlpha = ss((e - .6) / .4); g.fillStyle = INK; g.textAlign = 'center'; font(g, Math.min(28, barW * .32), 300); g.fillText('40%', bx + barW / 2, top + bh * .2 + 4); g.fillText('60%', bx + barW / 2, top + bh * .7 + 4); font(g, 13.5); g.fillText('Panels', bx + barW / 2, top + bh * .2 + 26); g.fillText('Glass', bx + barW / 2, top + bh * .7 + 26); g.globalAlpha = 1; }
  });

  /* 3. inside the glass */
  pane($('#wGls'), (g, W, H, t) => {
    const cx = W * .5, gw = Math.min(150, W * .24), top = 40, bot = H - 40, l = cx - gw / 2, r = cx + gw / 2, p = gw * .2, small = W < 520;
    g.fillStyle = 'rgba(217,119,43,.08)'; g.fillRect(0, 0, l, H); g.fillStyle = 'rgba(63,111,150,.08)'; g.fillRect(r, 0, W - r, H);
    g.fillStyle = '#bdd6e6'; g.fillRect(l, top, p, bot - top); g.fillRect(r - p, top, p, bot - top); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(l + p, top, gw - 2 * p, bot - top);
    for (let i = 0; i < 26; i++) { const y = top + 14 + ((i * 53.7 + t * (6 + i % 5) * (i % 2 ? 1 : -1)) % (bot - top - 28) + bot - top - 28) % (bot - top - 28), x = l + p + 8 + (i * 37.3) % (gw - 2 * p - 16); g.fillStyle = 'rgba(63,111,150,.35)'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); }
    g.fillStyle = INK; g.fillRect(l - 4, top - 16, gw + 8, 16); g.fillRect(l - 4, bot, gw + 8, 16); const coat = l + p; g.fillStyle = '#b0702f'; g.fillRect(coat - 2, top, 5, bot - top);
    const beat = i => { const k = (t * .42 + i) % 1; return k; };
    g.lineWidth = 3; const heat = [0, .5].map(beat), hy = H * .36, x0 = W * .05, y0 = H * .16, y2 = H * .56;
    g.strokeStyle = g.fillStyle = 'rgba(217,119,43,.3)'; arrow(g, x0, y0, coat - 4, hy, 10); arrow(g, coat - 4, hy, x0, y2, 12);
    g.strokeStyle = g.fillStyle = HOT; for (const k of heat) { const a = Math.max(0, k * 2.2 - .2) / 2, b = Math.min(1, k * 1.1); const pt = q => q < .5 ? [mix(x0, coat - 4, q * 2), mix(y0, hy, q * 2)] : [mix(coat - 4, x0, q * 2 - 1), mix(hy, y2, q * 2 - 1)]; const q0 = pt(clamp(b - .16)), q1 = pt(b); if ((b - .5) * (b - .16 - .5) < 0) { g.beginPath(); g.moveTo(...q0); g.lineTo(coat - 4, hy); g.lineTo(...q1); g.stroke(); } else { g.beginPath(); g.moveTo(...q0); g.lineTo(...q1); g.stroke(); } }
    const a0 = [W * .05, H * .66], a1 = [W * .95, H * .80]; g.strokeStyle = g.fillStyle = 'rgba(63,111,150,.3)'; arrow(g, ...a0, ...a1, 12); g.strokeStyle = COOL; for (const k of [beat(.2), beat(.7)]) { const f = q => [mix(a0[0], a1[0], q), mix(a0[1], a1[1], q)]; g.beginPath(); g.moveTo(...f(clamp(k * 1.15 - .15))); g.lineTo(...f(clamp(k * 1.15))); g.stroke(); }
    font(g, small ? 13 : 15); g.textAlign = 'left'; g.fillStyle = '#9a4c12'; g.fillText('Heat turned back', W * .05, y2 + 26); g.textAlign = 'right'; g.fillStyle = '#2d5878'; g.fillText('Daylight and view', W * .95, a1[1] + 28);
    g.fillStyle = INK; g.textAlign = 'left'; g.fillText('Outside', W * .05, 26); g.textAlign = 'right'; g.fillText('Inside', W * .95, 26);
    const tag = (s, x, y) => { g.strokeStyle = 'rgba(43,34,48,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 5); g.lineTo(r + 22, y - 5); g.stroke(); g.textAlign = 'left'; g.fillText(s, r + 28, y); };
    g.fillStyle = INK; tag('Low-E coat', coat, H * .20); tag('Argon gap', cx, H * .32); tag('Inner pane', r - p / 2, H * .44);
  });
}
