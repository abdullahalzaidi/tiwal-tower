/* The whole journey lives on one timeline, u = 0 … END. Scroll (or Play) moves u. */
export const END = 112;

/* camera: each shot is a continuous move, cuts happen behind a render
   [u, position, target, fov, shift x] */
const SHOTS = [
  [ [0, [640, 128, -690], [0, 92, 0], 27, .19], [7, [500, 96, -540], [0, 90, 0], 29, .18], [12, [330, 60, -400], [0, 84, 0], 34, .16],
    [16, [185, 150, -250], [0, 45, -10], 40, .14], [20, [150, 120, -235], [-4, 62, 0], 42, .14],
    [26, [225, 62, -165], [-4, 62, 0], 42, .16], [32, [290, 80, -50], [-4, 78, 0], 40, .16], [38, [320, 105, 40], [-4, 92, 0], 38, .16],
    [44, [330, 46, 92], [-4, 88, 0], 37, .16], [50, [330, 22, 92], [-4, 92, 0], 37, .16] ],
  [ [50, [-190, 60, -230], [-18, 88, -10], 40, .14], [54, [-120, 92, -165], [-22, 96, -16], 42, .16], [60, [-66, 128, -92], [-24, 122, -22], 46, .18] ],
  [ [60, [250, 34, -240], [0, 60, 0], 40, .1], [65, [104, 7, -112], [4, 17, -8], 46, .06], [70, [50, 3, -38], [12, 6, -12], 52, 0], [72, [34, 2.6, -23], [10, 5, -11], 54, 0] ],
  [ [82, [70, 8, -44], [6, 14, -8], 50, .1], [84, [62, 40, -44], [0, 46, -6], 50, .12], [90, [66, 118, -40], [0, 122, -4], 50, .12], [101, [90, 176, -60], [-4, 168, -4], 48, .12] ],
  [ [100, [96, 206, 70], [-8, 168, -6], 40, .14], [104, [150, 200, -40], [-8, 160, -6], 38, .12], [108, [270, 170, -230], [0, 110, 0], 36, 0], [112, [560, 190, -560], [0, 84, 0], 32, 0] ]
];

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
];

export const CAPS = [
  { at: [-1, 5.2], cls: 'title', html: '<span class="ar" lang="ar" dir="rtl">طِوال</span><h1>TIWAL</h1><p>An office and commercial tower for Riyadh</p>' },
  { at: [7, 12.4], html: '<h2>Two roads meet here</h2><p>King Fahd Road carries the city north and south. Anas Ibn Malik Road crosses it. The tower stands on the corner.</p>' },
  { at: [13.6, 19.4], html: '<h2>Ambition, drawn as height</h2><p>Ascending masses stand for growth and progress, shaped by KAFD’s contemporary language and the discipline of Salmani design.</p><span class="fig">9,000 m² of land</span>' },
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
  { at: [101.4, 105.2], html: '<h2>The crown</h2><p>The stone folds once more and leaves a frame around the sky.</p><span class="fig">184.86 m</span>' },
  { at: [107.4, 113], cls: 'mid', html: '<h2 lang="ar" dir="rtl">طِوال</h2><p>From the ground to the crown</p>' },
];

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

export function stateAt(u, portrait) {
  const cut = [50, 60, 72, 100]; let n = 0;
  if (u >= 50) n = 1; if (u >= 60) n = 2; if (u >= 74) n = 3; if (u >= 98.2) n = 4;
  const K = SHOTS[n];
  const pos = curve(K, u, k => k[1]), tgt = curve(K, u, k => k[2]); let fov = curve(K, u, k => k[3]), sx = curve(K, u, k => k[4]);
  const build = u < 19.4 ? 400 : u < 23 ? 188 - 188 * ss(19.4, 22.4, u) + .3 : u < 46 ? .3 + 190 * ss(39.6, 45, u) : 400;
  const edge = (u > 19.4 && u < 22.6) || (u > 39.6 && u < 45.4) ? 1 : 0;
  const mass = [ss(22, 24.6, u), ss(26.4, 29, u), ss(30.8, 33.8, u), ss(35.2, 37, u)];
  const massFade = u < 45.6 && u > 21.9 ? 1 - ss(44, 45.6, u) : 0;
  const sky = u < 50 ? .12 + .62 * ss(0, 46, u) : u < 60 ? .15 : u < 80 ? .7 + .12 * ss(60, 72, u) : .9 + 1.0 * ss(84, 107, u);
  let sy = 0;
  if (portrait) { fov = Math.min(74, fov * 1.42); sx = 0; sy = u > 106 ? 0 : .12; }
  return { pos, tgt, fov, sx, sy, build, edge, mass, massFade, sky };
}

/* height read on the scale at the right, in metres */
const ALT = [[0, 0], [20, 0], [22, 0], [24.6, 14.4], [26.4, 14.4], [29, 110.4], [30.8, 110.4], [33.8, 172.8], [35.2, 172.8], [37, 184.86], [44, 184.86], [50, 120], [58, 96], [61, 0], [74, 0], [79, 0], [82, 9.6], [83, 9.6], [87, 52.8], [90, 57.6], [92, 110.4], [94, 110.4], [96, 153.6], [99, 158.4], [101.5, 184.86], [112, 184.86]];
export function altAt(u) { let i = 0; while (i < ALT.length - 2 && u > ALT[i + 1][0]) i++; const [a, x] = ALT[i], [b, y] = ALT[i + 1]; return x + (y - x) * ss(a, b, u); }
