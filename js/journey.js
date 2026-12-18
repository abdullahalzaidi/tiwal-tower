/* The whole journey lives on one timeline, u = 0 … END. Scroll (or Play) moves u.
   Two stories are set into the base timeline: the idea (after the title) and the climbers (at the west face). */
const A0 = 6, LA = 20, B0 = 50, LB = 20;
export const END = 112 + LA + LB;
const at = o => o + (o >= A0 ? LA : 0) + (o >= B0 ? LB : 0);
export const baseOf = u => u < A0 ? u : u < A0 + LA ? A0 : u < B0 + LA ? u - LA : u < B0 + LA + LB ? B0 : u - LA - LB;
const put = ([a, b]) => [at(a), at(a) + b - a];

/* camera: each shot is a continuous move, cuts happen behind a render
   [u, position, target, fov, shift x] */
const SHOTS = [
  [ [0, [470, 44, -330], [0, 96, 0], 29, .20], [7, [410, 52, -300], [0, 92, 0], 30, .18], [12, [330, 60, -400], [0, 84, 0], 34, .16],
    [16, [185, 150, -250], [0, 45, -10], 40, .14], [20, [150, 120, -235], [-4, 62, 0], 42, .14],
    [26, [225, 62, -165], [-4, 62, 0], 42, .16], [32, [290, 80, -50], [-4, 78, 0], 40, .16], [38, [320, 105, 40], [-4, 92, 0], 38, .16],
    [44, [330, 46, 92], [-4, 88, 0], 37, .16], [50, [330, 22, 92], [-4, 92, 0], 37, .16] ],
  [ [50, [-190, 60, -230], [-18, 88, -10], 40, .14], [54, [-120, 92, -165], [-22, 96, -16], 42, .16], [60, [-66, 128, -92], [-24, 122, -22], 46, .18] ],
  [ [60, [250, 34, -240], [0, 60, 0], 40, .1], [65, [104, 7, -112], [4, 17, -8], 46, .06], [70, [50, 3, -38], [12, 6, -12], 52, 0], [72, [34, 2.6, -23], [10, 5, -11], 54, 0] ],
  [ [82, [70, 8, -44], [6, 14, -8], 50, .1], [84, [62, 40, -44], [0, 46, -6], 50, .12], [90, [66, 118, -40], [0, 122, -4], 50, .12], [101, [90, 176, -60], [-4, 168, -4], 48, .12] ],
  [ [100, [96, 206, 70], [-8, 168, -6], 40, .14], [104, [150, 200, -40], [-8, 160, -6], 38, .12], [108, [270, 170, -230], [0, 110, 0], 36, 0], [112, [560, 190, -560], [0, 84, 0], 32, 0] ]
];

const west = (t, n, y) => [(24.1 + n) * -.5 + t * .866, y, (24.1 + n) * -.866 - t * .5];
const IDEA = [ [0, null], [.2, [290, 62, -130], [4, 70, -6], 36, .15], [.42, [138, 36, 12], [6, 62, -8], 42, .17], [.62, [128, 112, 26], [6, 122, -8], 44, .17], [.8, [128, 140, 4], [4, 204, -8], 47, .14], [1, null] ];
const CLIMB = [ [0, west(4.5, 6, 43), west(-4, 1.6, 45.6), 42, .17], [.3, west(4, 7, 51), west(-4, 1.2, 51), 42, .17], [.5, west(8, 17, 58), west(-4, 0, 56), 44, .16], [.7, west(20, 58, 96), west(-6, 0, 104), 45, .16], [.86, west(-18, 46, 172), west(-5, 0, 168), 46, .14], [1, [-190, 60, -230], [-18, 88, -10], 40, .14] ];

/* render plates: [file, in, out, scale from, scale to, origin, enter] */
export const PLATES = [
  ['dusk', 45.2, 51, 1.02, 1.16, '64% 60%', 'fade'],
  ['rain', 58, 62.6, 1.18, 1.03, '40% 60%', 'fade'],
  ['ext2', 70.4, 75.6, 1.0, 2.5, '49.5% 73%', 'fade'],
  ['int1', 74.4, 79.6, 1.32, 1.02, '58% 55%', 'doors'],
  ['int2', 78.4, 83, 1.2, 1.02, '60% 40%', 'sweep'],
  ['int3', 87, 91.4, 1.02, 1.24, '74% 45%', 'lift'],
  ['ext1', 90.4, 95, 1.2, 1.03, '50% 40%', 'lift'],
  ['int4', 94, 99.6, 1.03, 1.25, '54% 48%', 'lift'],
].map(([f, a, b, ...r]) => [f, ...put([a, b]), ...r]).concat([
  /* last item: a light that climbs the fold inside the render, [image, from, to] */
  ['crown', -2, 7, 1.14, 1.0, '72% 12%', 'fade', ['crown-fold', .6, 4.6]],
  ['dusk', 15.4, 20.4, 1.03, 1.1, '64% 4%', 'fade', ['dusk-fold', 16.2, 18.9]],
]);

export const CAPS = [
  { at: [-1, 5.2], cls: 'title', html: '<span class="ar" lang="ar" dir="rtl">طِوال</span><h1>TIWAL</h1><p>An office and commercial tower for Riyadh</p>' },
  { at: [7, 12.4], html: '<h2>Two roads meet here</h2><p>King Fahd Road carries the city north and south. Anas Ibn Malik Road crosses it. The tower stands on the corner.</p>' },
  { at: [13.6, 19.4], html: '<h2>Masses that keep climbing</h2><p>The form rises in steps, shaped by KAFD’s contemporary language and the discipline of Salmani design.</p><span class="fig">9,000 m² of land</span>' },
  { at: [22.6, 26.6], html: '<h2>First, the ground</h2><p>A podium takes the shape of the corner and gives the street two levels of shops.</p>' },
  { at: [27.4, 31], html: '<h2>Then a wing rises</h2><p>Twenty office floors climb from the podium roof, and stop at Level 23.</p>' },
  { at: [31.8, 35.4], html: '<h2>A second keeps going</h2><p>The taller wing holds the core and continues alone to Level 40.</p>' },
  { at: [36.2, 40], html: '<h2>The head tilts to the sky</h2><p>An inclined stone frame closes the form, 184.86 m above the road.</p>' },
  { at: [46.4, 50.6], html: '<h2>Stone, bronze and dusk</h2>' },
  { at: [52.4, 57.6], html: '<h2>The west face turns the sun away</h2><p>Folded precast panels cross the façade in a diagonal band. Behind them, Low-E double glazing lets daylight through and sends the heat back.</p>' },
  { at: [59, 61.8], cls: 'r', html: '<h2>Even in the rain</h2>' },
  { at: [63.6, 68.6], html: '<h2>The canopy folds down to the street</h2><p>Its stone legs land among palms and water, and the way in runs between them.</p>' },
  { at: [75.8, 78.8], html: '<h2>Step inside</h2><p>The hall opens to almost ten metres. Escalators cross its centre, with shops on every side.</p>' },
  { at: [79.8, 82.6], html: '<h2>One turn, one floor up</h2>' },
  { at: [88, 90.6], html: '<h2>Work in both wings</h2><p>Levels 4 to 23 share 1,230 m² a floor around one core.</p>' },
  { at: [91.4, 94.2], html: '<h2>A garden where one wing ends</h2><p>Riyadh on every side, more than a hundred metres down.</p>' },
  { at: [95, 98.8], html: '<h2>Then the upper floors</h2><p>910 m² each, glass at both ends, and quieter than the city below.</p>' },
  { at: [101.4, 105.2], html: '<h2>The crown looks up</h2><p>The stone folds once more around the sky, because the ambition it carries does not come down.</p><span class="fig">184.86 m</span>' },
  { at: [107.4, 113], cls: 'mid', html: '<h2 lang="ar" dir="rtl">طِوال</h2><p>From the ground to the crown, and still looking up</p>' },
].map(c => ({ ...c, at: put(c.at) })).concat([
  { at: [7, 11], html: '<h2>An ambition that only rises</h2><p>TIWAL, طِوال, means tall. The tower stands for the ambition of Saudi Vision 2030, climbing from the ground of Riyadh.</p>' },
  { at: [11.8, 15.4], html: '<h2>A drop from every sea</h2><p>Progress from across the Kingdom gathers at one corner and starts to climb.</p>' },
  { at: [16, 19.6], html: '<h2>One fold, ground to crown</h2><p>The zigzag takes after the faceted façades of PIF Tower, the tallest in KAFD.</p>' },
  { at: [20.2, 24.4], html: '<h2>Even the crown looks up</h2><p>The tower ends facing the sky, because this ambition does not come down.</p>' },
  { at: [71.4, 75.6], html: '<h2>Our grandfathers climbed the palm</h2><p>Step after step up the trunk, toward the dates at the top.</p>' },
  { at: [76.2, 80.2], html: '<h2>The climber becomes a unit</h2><p>He leans on his belt, and the bend of his back becomes the fold in the panel.</p>' },
  { at: [80.8, 87.6], html: '<h2>Then the whole wall climbs</h2><p>Unit over unit across the west face, from the ground to the crown.</p>' },
]);

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* smooth curve through keyframes (Catmull-Rom with time-aware tangents) */
function curve(keys, u, pick) {
  let i = 0; while (i < keys.length - 2 && u > keys[i + 1][0]) i++;
  const k0 = keys[Math.max(0, i - 1)], k1 = keys[i], k2 = keys[i + 1], k3 = keys[Math.min(keys.length - 1, i + 2)];
  const h = k2[0] - k1[0], t = clamp((u - k1[0]) / h), t2 = t * t, t3 = t2 * t;
  const a = pick(k0), b = pick(k1), c = pick(k2), d = pick(k3);
  const f = (p0, p1, p2, p3) => {
    const m1 = k0 === k1 ? 0 : (p2 - p0) / (k2[0] - k0[0]) * h, m2 = k3 === k2 ? 0 : (p3 - p1) / (k3[0] - k1[0]) * h;
    return (2 * t3 - 3 * t2 + 1) * p1 + (t3 - 2 * t2 + t) * m1 + (3 * t2 - 2 * t3) * p2 + (t3 - t2) * m2;
  };
  return Array.isArray(b) ? b.map((_, n) => f(a[n], b[n], c[n], d[n])) : f(a, b, c, d);
}

export function stateAt(U, portrait) {
  const s = baseState(baseOf(U), portrait), o = baseOf(U), a = clamp((U - A0) / LA), b = clamp((U - B0 - LA) / LB);
  s.rise = -1; s.beam = 0; s.flow = -1; s.climb = -1;
  const ride = (K, t) => { const q = K.map(k => k[1] ? k : [k[0], s.pos, s.tgt, s.fov0, s.sx0]), f = curve(q, t, k => k[3]); const r = [curve(q, t, k => k[1]), curve(q, t, k => k[2])]; s.pos = r[0]; s.tgt = r[1]; s.fov = portrait ? Math.min(74, f * 1.42) : f; s.sx = portrait ? 0 : curve(q, t, k => k[4]); };
  if (a > 0 && a < 1) { ride(IDEA, a); s.flow = a; s.rise = a < .9 ? 8 + 190 * ss(.42, .74, a) : 198; s.glow = ss(.36, .44, a) * (1 - ss(.88, .99, a)); s.beam = ss(.7, .84, a) * (1 - ss(.9, 1, a)); }
  if (o >= B0 - 1 && b < 1) { s.climb = b; if (b > 0) { ride(CLIMB, b); s.sky = .3 - .15 * b; } else if (o >= B0) s.sky = .3; }
  if (o > 101) { s.rise = 8 + 190 * ss(101, 105.5, o); s.glow = ss(101, 102, o); s.beam = ss(104.6, 108.5, o); }
  return s;
}

function baseState(u, portrait) {
  const cut = [50, 60, 72, 100]; let n = 0;
  if (u >= 50) n = 1; if (u >= 60) n = 2; if (u >= 74) n = 3; if (u >= 98.2) n = 4;
  const K = SHOTS[n];
  const pos = curve(K, u, k => k[1]), tgt = curve(K, u, k => k[2]); let fov = curve(K, u, k => k[3]), sx = curve(K, u, k => k[4]);
  const build = u < 19.4 ? 400 : u < 23 ? 188 - 188 * ss(19.4, 22.4, u) + .3 : u < 46 ? .3 + 190 * ss(39.6, 45, u) : 400;
  const edge = (u > 19.4 && u < 22.6) || (u > 39.6 && u < 45.4) ? 1 : 0;
  const mass = [ss(22, 24.6, u), ss(26.4, 29, u), ss(30.8, 33.8, u), ss(35.2, 37, u)];
  const massFade = u < 45.6 && u > 21.9 ? 1 - ss(44, 45.6, u) : 0;
  const sky = u < 50 ? 1.72 - 1.36 * ss(6, 18, u) + .38 * ss(26, 46, u) : u < 60 ? .15 : u < 80 ? .7 + .12 * ss(60, 72, u) : .9 + 1.0 * ss(84, 107, u);
  let sy = 0; const fov0 = fov, sx0 = sx;
  if (portrait) { fov = Math.min(74, fov * 1.42); sx = 0; sy = u > 106 ? 0 : .12; }
  return { pos, tgt, fov, sx, sy, build, edge, mass, massFade, sky, fov0, sx0, glow: 0 };
}

/* height read on the scale at the right, in metres */
const ALT = [[0, 0], [20, 0], [22, 0], [24.6, 14.4], [26.4, 14.4], [29, 110.4], [30.8, 110.4], [33.8, 172.8], [35.2, 172.8], [37, 184.86], [44, 184.86], [50, 120], [58, 96], [61, 0], [74, 0], [79, 0], [82, 9.6], [83, 9.6], [87, 52.8], [90, 57.6], [92, 110.4], [94, 110.4], [96, 153.6], [99, 158.4], [101.5, 184.86], [112, 184.86]];
export function altAt(U) { const p = (U - A0) / LA, q = (U - B0 - LA) / LB, u = baseOf(U); if (p > 0 && p < 1) return 184.86 * ss(.42, .74, p) * (1 - ss(.9, 1, p)); if (q > 0 && q < 1) return 120 - 80 * ss(0, .06, q) + 133 * ss(.08, .76, q) - 53 * ss(.84, 1, q); let i = 0; while (i < ALT.length - 2 && u > ALT[i + 1][0]) i++; const [a, x] = ALT[i], [b, y] = ALT[i + 1]; return x + (y - x) * ss(a, b, u); }
