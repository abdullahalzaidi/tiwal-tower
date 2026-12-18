import { END, PLATES, CAPS, stateAt, altAt, baseOf, ss } from './journey.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width: 900px)').matches || matchMedia('(pointer: coarse)').matches;
const el = (tag, props = {}, html) => { const e = Object.assign(document.createElement(tag), props); if (html != null) e.innerHTML = html; return e; };

/* loader fins */
const finsBox = $('.fins'); [38, 43, 48, 54, 66, 74, 82, 91, 100].forEach(h => { const i = el('i'); i.style.setProperty('--h', h); finsBox.append(i); });
const fins = [...finsBox.children], load = k => fins.forEach((f, i) => f.style.setProperty('--k', Math.max(0, Math.min(1, k * fins.length - i + .15))));
load(.05);

/* ---------- journey ---------- */
const top = $('#top'), stage = $('#stage'), canvas = $('#c');
const plates = PLATES.map(([file, a, b, s0, s1, origin, enter, fx]) => {
  const d = el('div', { className: 'plate' }), im = el('img', { alt: '', decoding: 'async' });
  im.style.transformOrigin = origin; im.style.objectPosition = fx ? origin : origin.split(' ')[0] + ' 50%';
  d.append(im); $('#plates').append(d);
  let fi = null; if (fx) { fi = el('img', { alt: '', className: 'fx' }); fi.style.transformOrigin = origin; fi.style.objectPosition = im.style.objectPosition; d.append(fi); }
  return { d, im, a, b, s0, s1, enter, fi, fx, src: `img/${file}${innerWidth * devicePixelRatio < 1300 ? '-m' : ''}.webp` };
});
const caps = CAPS.map(c => { const d = el('div', { className: 'cap ' + (c.cls || '') }, c.html); $('#caps').append(d); return { d, a: c.at[0], b: c.at[1], mid: c.cls === 'mid' }; });
const alt = $('#alt'), altBar = alt.querySelector('i'), altEm = alt.querySelector('em'), altN = alt.querySelector('b');
const lift = $('#lift'), liftN = lift.querySelector('b');

let world = null, V = null, W = 0, H = 0, u = 0, want = 0, visible = true, mx = 0, my = 0, quality = 1;
const span = () => top.offsetHeight - H;
const readScroll = () => { want = Math.max(0, Math.min(END, (scrollY - top.offsetTop) / span() * END)); };

function resize() {
  W = stage.clientWidth; H = stage.clientHeight;
  world?.resize(W, H, Math.min(devicePixelRatio || 1, phone ? 1.6 : 1.75) * quality); readScroll();
}

function drawPlates(u) {
  for (const p of plates) {
    const on = u > p.a && u < p.b;
    if (!p.im.src && u > p.a - 16) { p.im.src = p.src; if (p.fi) p.fi.src = `img/${p.fx[0]}.webp`; }
    p.d.style.visibility = on ? 'visible' : 'hidden'; if (!on) continue;
    const t = (u - p.a) / (p.b - p.a), k = ss(p.a, p.a + 1.3, u), out = 1 - ss(p.b - 1.1, p.b, u), q = (1 - k) * 50;
    const last = plates.some(o => o !== p && o.a < p.b && o.a > p.a);          /* next plate opens over this one */
    p.d.style.opacity = (p.enter === 'fade' ? k : 1) * (last ? 1 : out);
    p.d.style.clipPath = p.enter === 'doors' ? `inset(0 ${q}%)` : p.enter === 'sweep' ? `polygon(${100 - k * 125}% 0,100% 0,100% 100%,${125 - k * 125}% 100%)` : p.enter === 'lift' ? `inset(${(1 - k) * 100}% 0 0)` : 'none';
    const s = p.s0 * Math.pow(p.s1 / p.s0, t);
    p.im.style.transform = `translate(${mx * -8}px,${my * -6 + (p.enter === 'lift' ? (1 - k) * 60 : 0)}px) scale(${s.toFixed(4)})`;
    if (p.fi) { const r = ss(p.fx[1], p.fx[2], u); p.fi.style.transform = p.im.style.transform; p.fi.style.webkitMaskImage = p.fi.style.maskImage = `linear-gradient(to top,#000 ${r * 116 - 16}%,transparent ${r * 116}%)`; p.fi.style.opacity = .9 + .1 * Math.sin(u * 3); }
  }
}

function drawText(u) {
  for (const c of caps) {
    const i = ss(c.a, c.a + .9, u), o = 1 - ss(c.b - .8, c.b, u), k = i * o;
    c.d.style.visibility = k > .004 ? 'visible' : 'hidden'; if (k <= .004) continue;
    c.d.style.opacity = k; const y = (1 - i) * 46 - (1 - o) * 46;
    c.d.style.transform = c.mid ? `translateY(calc(-50% + ${y}px))` : `translateY(${y}px)`;
  }
  const h = altAt(u); altN.textContent = h.toFixed(2); altBar.style.transform = `scaleY(${h / 184.86})`; altEm.style.bottom = h / 184.86 * 100 + '%';
  const o = baseOf(u), lk = ss(83, 83.6, o) * (1 - ss(86.6, 87.2, o)); lift.style.visibility = lk > .01 ? 'visible' : 'hidden'; lift.style.opacity = lk;
  if (lk > .01) liftN.textContent = String(Math.max(1, Math.round((h - 14.4) / 4.8) + 4)).padStart(2, '0');
}

function render(u, time) {
  const hidden = plates.some(p => u > p.a + 1.35 && u < p.b - (plates.some(o => o !== p && o.a < p.b && o.a > p.a) ? 0 : 1.15));
  drawPlates(u); drawText(u);
  if (world && !hidden) {
    const s = stateAt(u, W < H); const sway = calm ? 0 : 1;
    const d = Math.hypot(s.pos[0] - s.tgt[0], s.pos[1] - s.tgt[1], s.pos[2] - s.tgt[2]) * .012 * sway;
    s.pos = new V(s.pos[0] + mx * d, Math.max(1.6, s.pos[1] - my * d * .6), s.pos[2] + mx * d); s.tgt = new V(...s.tgt);
    world.update(s, time);
  }
}

let last = 0, slow = 0, n = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); last = now;
  if (!visible || window.__film) return;
  if (playing) tick(dt);
  u += (want - u) * (calm ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(want - u) < .0005) u = want;
  render(u, now / 1000);
  if (!document.hidden && dt > 0 && dt < .1) { slow += dt; if (++n === 70) { if (slow / n > .03 && quality > .55) { quality *= .78; resize(); } slow = n = 0; } } /* keep it smooth on slower machines */
}

/* Play: the page scrolls itself, any touch or wheel hands control back */
const play = $('#play'); let playing = false, py = 0;
const setPlay = on => { playing = on; py = scrollY; play.classList.toggle('on', on); play.firstElementChild.textContent = on ? 'Pause' : u > 1 ? 'Keep going' : 'Play the journey'; };
function tick(dt) { py += span() / END * 1.25 * dt; if (py >= top.offsetTop + span()) { setPlay(false); return; } scrollTo({ top: py, behavior: 'instant' }); }
play.onclick = () => { if (!playing && want >= END - .5) scrollTo({ top: 0, behavior: 'instant' }); setPlay(!playing); };
['wheel', 'touchstart', 'pointerdown'].forEach(e => addEventListener(e, ev => { if (playing && !play.contains(ev.target)) setPlay(false); }, { passive: true }));
addEventListener('keydown', e => { if (playing && ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', 'Escape'].includes(e.key)) setPlay(false); });

addEventListener('scroll', readScroll, { passive: true }); addEventListener('resize', resize);
if (!phone && !calm) addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);

(async () => {
  H = stage.clientHeight; resize(); u = want;
  try {
    const { createWorld } = await import('./world.js');
    world = await createWorld(canvas, { lite: phone, onProgress: k => load(k * .9) });
    V = world.THREE.Vector3; resize(); render(u, 0); window.__t = { world, render, stateAt, plates, resize };
  } catch (e) { console.error(e); document.documentElement.classList.add('nogl'); }
  load(1.2); setTimeout(() => document.body.classList.remove('loading'), 450); requestAnimationFrame(t => { last = t; frame(t); }); if (sysWanted) startSystems();
})();

/* ---------- menu ---------- */
const bar = $('#bar'), menu = $('#menu'), burger = $('#burger');
const toggle = o => { menu.classList.toggle('open', o); bar.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); burger.textContent = o ? 'Close' : 'Menu'; };
burger.onclick = () => toggle(!menu.classList.contains('open')); menu.onclick = () => toggle(false);
const tones = [['#top', ''], ['#floors', 'ink'], ['#systems', 'clear'], ['#west', 'ink'], ['#presentation', 'dark'], ['#film', 'dark'], ['#credits', 'dark']];
const tone = () => { let cur = tones[0]; for (const t of tones) if ($(t[0]).getBoundingClientRect().top <= 40) cur = t; bar.className = cur[1] + (menu.classList.contains('open') ? ' open' : ''); $$('#menu a').forEach(a => a.getAttribute('href') === cur[0] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')); };
addEventListener('scroll', tone, { passive: true }); tone();

/* ---------- floors ---------- */
const Z = [
  { n: 'Levels 24 to 40', f: 14, l: 18, w: 58, img: 'plan-upper', t: 'Upper office floors', p: 'One wing around the core, with open workspace at both ends and meeting rooms between them.', d: [['Floors', '14'], ['Each', '910 m²']] },
  { n: 'Levels 4 to 23', f: 20, l: 18, w: 82, img: 'plan-lower', t: 'Lower office floors', p: 'Two wings share one core. The shorter wing adds a row of closed offices and a second open room.', d: [['Floors', '20'], ['Each', '1,230 m²']] },
  { n: 'Podium, upper level', f: 1.6, l: 0, w: 100, img: 'plan-podium', t: 'Podium, upper level', p: 'Shops line the edge, and the escalators and the curved stair arrive in the middle.', d: [['Height', '+9.60 m'], ['Area', '3,415 m²']] },
  { n: 'Ground', f: 2.2, l: 0, w: 100, img: 'plan-ground', t: 'Ground floor', p: 'A double-height public hall with entrances on three sides and commercial halls to the west, east and south.', d: [['Height', '0.00 m'], ['Area', '3,594 m²']] },
  { n: 'Basement', f: 1.4, l: 6, w: 88, img: 'plan-basement', t: 'Basement parking', p: 'Parking wraps the core, and the escalators carry people straight up into the hall.', d: [['Height', '−4.00 m'], ['Area', '4,066 m²']] }
];
const stack = $('#stack'), plan = $('#plan');
Z.forEach((z, i) => { const b = el('button', { type: 'button' }, `<span class="blk"><i></i></span><span class="lb">${z.n}</span>`); b.style.setProperty('--f', z.f); const bl = b.querySelector('i'); bl.style.setProperty('--l', z.l + '%'); bl.style.setProperty('--w', z.w + '%'); bl.style.setProperty('--s', i < 2 ? `calc(100%/${z.f})` : '60px'); b.onclick = () => pick(i); stack.append(b); });
let pk = 0;
function pick(i) {
  const z = Z[i], id = ++pk; [...stack.children].forEach((b, j) => b.setAttribute('aria-pressed', j === i)); plan.classList.add('sw');
  const im = new Image(); im.src = `img/${z.img}.webp`;
  const show = () => setTimeout(() => { if (id !== pk) return; const t = plan.querySelector('img'); t.src = im.src; t.alt = z.t + ' plan'; plan.querySelector('h3').textContent = z.t; plan.querySelector('p').textContent = z.p; plan.querySelector('dl').innerHTML = z.d.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join(''); plan.classList.remove('sw'); }, 280);
  im.decode().then(show, show);
}
pick(3);

/* ---------- systems ---------- */
const secS = $('#systems'), stS = $('#sysstage'), sysText = $('#systext'), sysTabs = $('#systabs'), labBox = $('#labels'), leads = $('#leads');
let sysWanted = false, SYS = null, CHS = [], sOn = false, sq = 0, sWant = 0, sBusy = false, spin = 0, spinV = 0, sW = 0, sH = 0, sI = -1, sQ = 1;
const sSpan = () => secS.offsetHeight - stS.clientHeight, sScroll = () => { sWant = Math.max(0, Math.min(CHS.length - .0001, (scrollY - secS.offsetTop) / sSpan() * CHS.length)); };
const sSize = () => { if (!SYS) return; sW = stS.clientWidth; sH = stS.clientHeight; SYS.resize(sW, sH, Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75) * sQ); sScroll(); };
async function startSystems() {
  if (sBusy || !world) return; sBusy = true;
  try {
    const m = await import('./systems.js'); CHS = m.CHAPTERS;
    CHS.forEach((c, i) => {
      const d = el('div', { className: 'sys' }, `<h3>${c.title}</h3><div class="two"><p>${c.text}</p><p>${c.near}</p></div>${c.img ? `<figure><img src="${c.img}" alt="A sprinkler pipe through a duct before coordination, and stepped around it after" loading="lazy" width="1440" height="414"><figcaption><span>Before</span><span>After</span></figcaption></figure>` : ''}<ul>${c.key.map(([n, k]) => `<li><i style="background:${m.keyColour(k)}"></i>${n}</li>`).join('')}</ul><dl>${c.facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>`);
      const b = el('button', { type: 'button', className: 'pg', textContent: 'See the drawings' }); b.onclick = () => { go(c.page); $('#presentation').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); }; d.append(b); sysText.append(d);
      const t = el('button', { type: 'button', textContent: c.name }); t.onclick = () => scrollTo({ top: secS.offsetTop + (i + .3) / CHS.length * sSpan(), behavior: 'instant' }); sysTabs.append(t);
    });
    for (let i = 0; i < 5; i++) { labBox.append(el('span')); leads.append(document.createElementNS('http://www.w3.org/2000/svg', 'path')); }
    SYS = await m.createSystems($('#sc'), { parts: world.parts, towerScale: world.towerScale, lite: phone }); sSize(); sq = sWant; window.__s = { SYS, draw: drawSys, CHS }; requestAnimationFrame(sysFrame);
  } catch (e) { console.error(e); secS.classList.add('plain'); }
}
function drawSys(q, time) {
  const s = SYS.update(q, time, spin);
  if (s.i !== sI) { sI = s.i; stS.dataset.ch = CHS[sI].id; [...sysTabs.children].forEach((b, j) => b.setAttribute('aria-current', j === sI)); const b = sysTabs.children[sI]; sysTabs.scrollTo({ left: b.offsetLeft - sysTabs.clientWidth / 2 + b.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); }
  [...sysText.children].forEach((d, j) => { const on = j === s.i, k = on ? ss(.02, .1, s.t) * (j < CHS.length - 1 ? 1 - ss(.95, .995, s.t) : 1) : 0; d.style.visibility = k > .01 ? 'visible' : 'hidden'; d.style.opacity = k; d.style.transform = `translateY(${(1 - k) * 18}px)`; d.classList.toggle('near', s.z > .5); });
  $('#sysintro').style.opacity = 1 - ss(.02, .08, q);
  const placed = []; [...labBox.children].forEach((e, j) => {
    const l = s.labels[j], p = leads.children[j], k = l ? s.lab : 0; e.style.opacity = p.style.opacity = k; if (k < .01) return; if (e.textContent !== l[0]) e.textContent = l[0];
    const up = !(CHS[s.i].id === 'envelope' && j % 2); let x = l[1] + (phone ? 10 : 30), y = l[2] - (phone ? 40 : 74) * (up ? 1 : 1.75); x = Math.max(12, Math.min(sW - e.offsetWidth - (phone ? 12 : 60), x)); y = Math.max(78, y); if (phone) y = Math.min(y, sH * .5); for (const o of placed) if (Math.abs(o[1] - y) < 30 && Math.abs(o[0] - x) < 230) y = phone ? o[1] + 28 : o[1] - 34; y = Math.max(70, y); placed.push([x, y]);
    e.style.transform = `translate(${x}px,${y}px)`; p.setAttribute('d', `M${l[1]} ${l[2]}L${x - 8} ${y + 13}`);
  });
}
let sLast = 0, sSlow = 0, sN = 0;
function sysFrame(now) {
  requestAnimationFrame(sysFrame); const dt = Math.min(.1, (now - sLast) / 1000); sLast = now; if (!sOn || window.__film) return;
  sq += (sWant - sq) * (calm || Math.abs(sWant - sq) > 1.2 ? 1 : 1 - Math.exp(-dt * 6)); if (!dragS) { spin += spinV * dt; spinV *= Math.exp(-dt * 3); if (Math.abs(spinV) < 2) spin *= Math.exp(-dt * .5); }
  drawSys(sq, calm ? 0 : now / 1000);
  if (dt < .1) { sSlow += dt; if (++sN === 60) { if (sSlow / sN > .032 && sQ > .55) { sQ *= .78; sSize(); } sSlow = sN = 0; } }
}
let dragS = false, dx0 = 0; stS.addEventListener('pointerdown', e => { if (e.target.closest('button') || e.pointerType === 'touch') return; dragS = true; dx0 = e.clientX; stS.setPointerCapture(e.pointerId); });
stS.addEventListener('pointermove', e => { if (!dragS) return; const d = (dx0 - e.clientX) * .25; dx0 = e.clientX; spin += d; spinV = d * 40; }); ['pointerup', 'pointercancel'].forEach(n => stS.addEventListener(n, () => dragS = false));
new IntersectionObserver(e => { sOn = e[0].isIntersecting; }).observe(stS);
const near = new IntersectionObserver(e => { if (e.some(x => x.isIntersecting)) { sysWanted = true; startSystems(); near.disconnect(); } }, { rootMargin: '250% 0px' }); near.observe(secS); near.observe($('#floors'));
addEventListener('scroll', sScroll, { passive: true }); addEventListener('resize', sSize);

/* ---------- envelope performance ---------- */
new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); import('./west.js').then(m => m.initWest()).catch(console.error); }, { rootMargin: '100% 0px' }).observe($('#west'));
const loop = $('#climb'); new IntersectionObserver(e => { if (e[0].isIntersecting) loop.play().catch(() => {}); else loop.pause(); }, { threshold: .2 }).observe(loop); if (calm) loop.controls = true;
/* ---------- presentation ---------- */
const N = 27, deck = $('#deck'), book = $('#book'), src = i => `deck/${String(i).padStart(2, '0')}.webp`;
const CH = [['Concept', 1], ['Plans', 3], ['Elevations and sections', 6], ['Renders', 8], ['Structure', 12], ['Envelope', 14], ['Air', 17], ['Lighting', 19], ['Fire and life safety', 21], ['Integration', 24]];
let page = 1, turning = false, base = el('img', { src: src(1), alt: 'Page 1', loading: 'lazy' }); book.append(base);
CH.forEach(([n, p]) => { const b = el('button', { type: 'button', textContent: n }); b.onclick = () => go(p); b.dataset.p = p; $('#chapters').append(b); });
for (let i = 1; i <= N; i++) { const b = el('button', { type: 'button' }); b.setAttribute('aria-label', 'Page ' + i); b.append(el('img', { src: `deck/t${String(i).padStart(2, '0')}.webp`, alt: '', loading: 'lazy', width: 240, height: 135 })); b.onclick = () => go(i); $('#thumbs').append(b); }
function mark() {
  $('#pg').textContent = `${page} of ${N}`; const th = $('#thumbs');
  [...th.children].forEach((b, i) => { b.setAttribute('aria-current', i + 1 === page); if (i + 1 === page) th.scrollTo({ left: b.offsetLeft - th.clientWidth / 2 + 56, behavior: calm ? 'auto' : 'smooth' }); });
  const c = CH.filter(x => x[1] <= page).pop(); $$('#chapters button').forEach(b => b.setAttribute('aria-current', +b.dataset.p === c[1]));
  [page + 1, page - 1].forEach(i => { if (i > 0 && i <= N) new Image().src = src(i); });
}
async function go(p) {
  if (turning || p < 1 || p > N || p === page) return; turning = true;
  const fwd = p > page, A = src(page), B = src(p); const im = new Image(); im.src = B; await im.decode().catch(() => {});
  if (!calm && book.animate) {
    const half = (c, s) => `<div class="half ${c}"><img src="${s}" alt=""></div>`;
    const leaf = el('div', { className: 'leaf' + (fwd ? '' : ' back') });
    const face = (s, right, flip) => `<div class="face sh" style="${flip ? 'transform:rotateY(180deg)' : ''}"><img src="${s}" alt="" style="left:${right ? '-100%' : 0}"></div>`;
    leaf.innerHTML = fwd ? face(A, true, false) + face(B, false, true) : face(A, false, false) + face(B, true, true);
    const under = el('div', {}, fwd ? half('L', A) + half('R', B) : half('L', B) + half('R', A));
    book.append(under, leaf); base.style.visibility = 'hidden';
    await leaf.animate([{ transform: 'rotateY(0)' }, { transform: `rotateY(${fwd ? -180 : 180}deg)` }], { duration: 820, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards' }).finished;
    base.src = B; await base.decode().catch(() => {}); base.style.visibility = ''; under.remove(); leaf.remove();
  } else base.src = B;
  page = p; base.alt = 'Page ' + p; turning = false; mark();
}
$('#prev').onclick = () => go(page - 1); $('#next').onclick = () => go(page + 1);
book.onclick = e => { if (swiped) { swiped = false; return; } const r = book.getBoundingClientRect(); go(page + (e.clientX - r.left < r.width / 2 ? -1 : 1)); };
deck.onkeydown = e => { if (e.key === 'ArrowRight') go(page + 1); else if (e.key === 'ArrowLeft') go(page - 1); else if (e.key === 'Escape') deck.classList.remove('fs'); };
let sx0 = 0, swiped = false; book.addEventListener('touchstart', e => { sx0 = e.touches[0].clientX; swiped = false; }, { passive: true });
book.addEventListener('touchend', e => { const d = e.changedTouches[0].clientX - sx0; if (Math.abs(d) > 40) { swiped = true; go(page + (d < 0 ? 1 : -1)); setTimeout(() => swiped = false, 400); } });
$('#full').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else if (deck.classList.contains('fs')) deck.classList.remove('fs'); else if (deck.requestFullscreen) deck.requestFullscreen().catch(() => deck.classList.add('fs')); else deck.classList.add('fs'); deck.focus(); };
const fsl = () => $('#full span').textContent = document.fullscreenElement || deck.classList.contains('fs') ? 'Exit full screen' : 'Full screen';
document.addEventListener('fullscreenchange', fsl); new MutationObserver(fsl).observe(deck, { attributes: true, attributeFilter: ['class'] });
mark();
