import * as THREE from './three.module.min.js';

/* The building systems, drawn from the Revit system models.
   Every duct, beam, lamp and pipe is one instanced box between two points. */

const C = {
  beam: 0xe8945c, joist: 0x7f9bc9, edge: 0xe9c46a, col: 0xf3e6da, core: 0x8c8190,
  sup: 0xe4559c, ret: 0x5a8cff, exh: 0x55c48d, ahu: 0xf3b73b, chl: 0xdf5a45,
  lamp: 0xffd58a, pipe: 0xf0483e, sprk: 0xffb3a6, det: 0x8fb6ff, route: 0x7fe08a, stair: 0xf2a6c8
};
const hex = n => '#' + n.toString(16).padStart(6, '0');
const T = new THREE.Vector3(.866, 0, -.5), NRM = new THREE.Vector3(-.5, 0, -.866);   /* along the wings, and out of the west face */
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;

export const CHAPTERS = [
  { id: 'structure', name: 'Structure', title: 'What holds it up', page: 12,
    text: 'A concrete core runs the full height and keeps the tower stiff. Steel columns and beams carry the floors around it, so both wings stay open from core to glass.',
    near: 'Cut at Level 12. Main beams span from the columns to the core, and secondary beams sit between them under the deck slab.',
    key: [['Core walls', C.core], ['Columns', C.col], ['Main beams', C.beam], ['Secondary beams', C.joist], ['Edge beams', C.edge]],
    facts: [['Columns', 'UC 305 × 305 × 97'], ['Main beams', 'UB 305 × 165 × 40'], ['Core', '−4.00 to +172.80 m']],
    cut: 58, far: [205, .30, 330, -6, 80, -2], close: [212, .66, 78, -8, 54, 0],
    labels: [['Core wall', -5.5, 57.8, 5], ['Main beam', -14.9, 57.4, -17.8], ['Secondary beams', -20, 57.4, -11], ['Column', -31.1, 56, 4.9]] },
  { id: 'envelope', name: 'Envelope', title: 'A coat of folded stone', page: 14,
    text: 'The west face wears a second skin, shaped after palm climbers. Folded precast panels stand in front of the curtain wall, close together along a diagonal band and looser toward the corners.',
    near: 'One bay, pulled apart. The panels shade the glass, steel rails carry the panels, and floor brackets pass their weight to the slabs.',
    key: [['Folded precast panels', 0xe6d3bd], ['Steel rails and brackets', 0x8b93a3], ['Low-E glass', 0x86b4d6], ['Floor slabs', 0xa79c96]],
    facts: [['Panel height', '478 cm'], ['Panel width', '95 to 120 cm'], ['Vertical offset', '240 cm']],
    cut: 400, far: [216, .16, 325, -6, 80, -2], close: [250, .20, 29, -31.6, 90.6, -42],
    labels: [] },
  { id: 'hvac', name: 'Air', title: 'Cool air, floor by floor', page: 17,
    text: 'Six chillers sit on the roof. Each floor has its own pair of air handling units in the core, so every level cools itself.',
    near: 'Cut at Level 12. Supply air leaves the core and drops through the ceiling diffusers. Return air travels back beside it, and the washrooms exhaust straight up to the roof.',
    key: [['Supply air', C.sup], ['Return air', C.ret], ['Exhaust', C.exh], ['Air handling units', C.ahu], ['Chillers', C.chl]],
    facts: [['Roof chillers', '6'], ['Air handling units', '70'], ['Ceiling terminals', '6,316']],
    cut: 58.2, far: [205, .26, 330, -6, 80, -2], close: [203, .66, 78, -8, 54, 0],
    labels: [['Supply duct', -22, 57, 2], ['Air handling unit', -6.5, 54, 2.9], ['Diffusers', -30, 56.2, -2], ['Exhaust riser', -3, 57.5, -7]] },
  { id: 'lighting', name: 'Lighting', title: 'Light that fits the room', page: 19,
    text: 'Six types of luminaire cover the building. Cooler, brighter panels light the shops, and warmer downlights calm the halls and lobbies.',
    near: 'A typical office floor. Beams overlap at desk height, and the work plane is designed for 400 lux.',
    key: [['Luminaires', C.lamp]],
    facts: [['Offices and shops', '400 lux'], ['Halls and lobbies', '250 lux'], ['Luminaires', '6,689']],
    cut: 58.6, far: [205, .22, 330, -6, 80, -2], close: [203, .42, 84, -8, 54, 0],
    labels: [['Soft LED panel, 600 × 600', -28, 56.6, -1], ['Warm downlights', -5, 56.6, 12]] },
  { id: 'fire', name: 'Fire', title: 'Water within reach', page: 21,
    text: 'A tank and two pumps in the basement feed one riser through the core. From there, pipes reach sprinklers across every ceiling.',
    near: 'The ceiling of Level 5. Sprinklers open on their own at 68 °C, and smoke detectors raise the alarm between them.',
    key: [['Water pipes', C.pipe], ['Sprinklers', C.sprk], ['Smoke detectors', C.det]],
    facts: [['Fire pumps', '2'], ['Riser', '100 mm'], ['Sprinkler', 'K80, 68 °C']],
    cut: 24.2, far: [205, .22, 330, -6, 80, -2], close: [203, .68, 78, -8, 21, 0],
    labels: [['Main riser', -8.8, 23.9, -6.9], ['Sprinklers', -28, 22.6, -1], ['Smoke detector', -5, 22.4, 12]] },
  { id: 'escape', name: 'Life safety', title: 'Two ways out, always', page: 23,
    text: 'Two enclosed stairs stand on opposite sides of the core and run from the top floor to the street.',
    near: 'Level 4. Every room leads to the shared corridor, and the corridor leads to both stairs.',
    key: [['Escape routes', C.route], ['Escape stairs', C.stair]],
    facts: [['Escape stairs', '2'], ['Enclosure', 'Concrete core'], ['Assembly', 'Outside, at street level']],
    cut: 18.2, far: [205, .22, 330, -6, 80, -2], close: [203, 1.02, 84, -8, 13, 0],
    labels: [['Stair S1', -12.5, 17.8, -2.5], ['Stair S2', 1.1, 17.8, .1]] },
  { id: 'all', name: 'Together', title: 'One ceiling, no collisions', page: 24,
    text: 'Structure, air, light and water share one shallow zone above each ceiling. They were brought into a single model and checked against each other.',
    near: 'Where a sprinkler pipe crossed a duct, the pipe was stepped around it. The final interference check in Revit found none.',
    key: [['Structure', C.beam], ['Supply air', C.sup], ['Return air', C.ret], ['Light', C.lamp], ['Water', C.pipe]],
    facts: [['Interference check', 'None detected'], ['Systems', '5 in one model']],
    cut: 24.4, far: [205, .26, 330, -6, 80, -2], close: [208, .60, 82, -8, 20, 0], img: 'img/clash.webp',
    labels: [] }
];
export const keyColour = hex;

const VERT = `attribute vec3 aA,aB; attribute vec2 aS; attribute float aD; varying vec3 vW,vN; varying float vD;
void main(){
  vec3 d=aB-aA; float L=max(length(d),.001); vec3 x=d/L; vec3 up=abs(x.y)>.9?vec3(.866,0.,-.5):vec3(0.,1.,0.);
  vec3 z=normalize(cross(x,up)), y=cross(z,x);
  vec3 p=mix(aA,aB,position.x+.5)+y*position.y*aS.y+z*position.z*aS.x;
  vW=p; vN=normalize(x*normal.x+y*normal.y+z*normal.z); vD=aD+(position.x+.5)*0.; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const FRAG = `precision highp float; varying vec3 vW,vN; varying float vD; uniform vec3 uC,uEye; uniform float uHi,uLo,uT,uFlow,uGlow,uDim;
void main(){
  if(vW.y>uHi||vW.y<uLo) discard;
  float l=.42+.58*max(dot(vN,normalize(vec3(-.35,.8,-.5))),0.)+.16*max(dot(vN,vec3(.8,0.,.6)),0.);
  vec3 c=uC*l;
  float r=length(vW.xz-vec2(-5.5,-1.5));
  float ph=uFlow<.5?0.:uFlow<1.5?r-uT*9.:uFlow<2.5?r+uT*9.:uFlow<3.5?vW.y-uT*16.:uFlow<4.5?vW.y+uT*9.:r+vW.y*.8-uT*11.;
  float w=uFlow<2.5?15.:uFlow<4.5?11.:22.;
  if(uFlow>.5){ float k=fract(ph/w); c+=mix(uC,vec3(1.),.45)*pow(k>.5?0.:1.-abs(k*4.-1.),2.)*.75; }
  c+=uC*uGlow; c+=vec3(1.,.7,.45)*smoothstep(uHi-1.4,uHi,vW.y)*.22;
  float f=smoothstep(140.,420.,distance(uEye,vW)); c=mix(c,vec3(.12,.095,.14),f*.45);
  gl_FragColor=vec4(pow(c*uDim,vec3(.92)),1.);
}`;
const ROUTE_V = `attribute float aD; varying float vD; varying float vY; void main(){ vD=aD; vY=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const ROUTE_F = `varying float vD,vY; uniform float uT,uHi,uLo; uniform vec3 uC; void main(){ if(vY>uHi||vY<uLo) discard; float k=fract((vD+uT*5.)/5.); float a=k<.55?1.:.22; gl_FragColor=vec4(uC*(a+.5*smoothstep(.35,.55,k)*step(k,.55)),1.); }`;

export async function createSystems(canvas, { parts, towerScale, lite }) {
  const meta = await (await fetch('model/systems.json')).json(), K = 1 / meta.scale;
  const r = await fetch('model/systems.bin.gz'); if (!r.ok) throw new Error('systems');
  const raw = new Int16Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .5, 1500);
  const U = { uT: { value: 0 }, uEye: { value: new THREE.Vector3() } };
  const unit = new THREE.BoxGeometry(1, 1, 1);
  const groups = {}; CHAPTERS.forEach(c => { groups[c.id] = { m: [], o: new THREE.Group() }; scene.add(groups[c.id].o); });

  const rec = (k, i, j) => raw[meta.parts[k].o + i * meta.parts[k].s + j] * K;
  function segs(name, { fat = 1, min = 0, skip = 1 } = {}) {
    const p = meta.parts[name], out = [];
    for (let i = 0; i < p.n; i += skip) {
      const q = j => rec(name, i, j), w = raw[p.o + i * 8 + 6] / 1000, h = raw[p.o + i * 8 + 7] / (name === 'st_w' ? 100 : 1000);
      out.push([q(0), q(1), q(2), q(3), q(4), q(5), Math.max(min, w * fat), Math.max(min, h * fat)]);
    }
    return out;
  }
  function pts(name, l, w, h, dy = 0) {
    const out = []; for (let i = 0; i < meta.parts[name].n; i++) { const x = rec(name, i, 0), y = rec(name, i, 1) + dy, z = rec(name, i, 2); out.push([x - T.x * l / 2, y, z - T.z * l / 2, x + T.x * l / 2, y, z + T.z * l / 2, w, h]); } return out;
  }
  function boxes(name) { /* recover the size of a turned box from its bounds */
    const out = []; for (let i = 0; i < meta.parts[name].n; i++) {
      const a = [0, 1, 2, 3, 4, 5].map(j => rec(name, i, j)), X = Math.abs(a[3] - a[0]), Z = Math.abs(a[5] - a[2]), L = Math.max(.4, (X * .866 - Z * .5) / .5), W = Math.max(.4, (Z * .866 - X * .5) / .5);
      const x = (a[0] + a[3]) / 2, z = (a[2] + a[5]) / 2, y = (a[1] + a[4]) / 2; out.push([x - T.x * L / 2, y, z - T.z * L / 2, x + T.x * L / 2, y, z + T.z * L / 2, W, Math.abs(a[4] - a[1])]);
    } return out;
  }
  const shift = (list, dys) => dys.flatMap(dy => list.map(s => { const c = s.slice(); c[1] += dy; c[4] += dy; return c; }));
  function add(ids, list, color, { flow = 0, glow = 0 } = {}) {
    const n = list.length, A = new Float32Array(n * 3), B = new Float32Array(n * 3), S = new Float32Array(n * 2);
    list.forEach((s, i) => { A.set(s.slice(0, 3), i * 3); B.set(s.slice(3, 6), i * 3); S.set(s.slice(6, 8), i * 2); });
    const g = new THREE.InstancedBufferGeometry(); g.index = unit.index; g.setAttribute('position', unit.attributes.position); g.setAttribute('normal', unit.attributes.normal);
    g.setAttribute('aA', new THREE.InstancedBufferAttribute(A, 3)); g.setAttribute('aB', new THREE.InstancedBufferAttribute(B, 3)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(S, 2)); g.instanceCount = n;
    for (const id of ids) {
      const m = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...U, uC: { value: new THREE.Color().setRGB((color >> 16) / 255, (color >> 8 & 255) / 255, (color & 255) / 255) }, uHi: { value: -9 }, uLo: { value: -9 }, uFlow: { value: flow }, uGlow: { value: glow }, uDim: { value: 1 } } });
      const me = new THREE.Mesh(g, m); me.frustumCulled = false; groups[id].o.add(me); groups[id].m.push(m);
    }
  }
  const low = Array.from({ length: 18 }, (_, i) => (i + 1) * 4.8), up = [-4.8, ...Array.from({ length: 12 }, (_, i) => (i + 1) * 4.8)];

  /* beam centre lines run past the last column in places: stop them at the slab edge */
  const trim = list => list.map(s => {
    const S = (x, z) => x * .866 - z * .5, n = -(s[0] + s[3]) * .25 - (s[2] + s[5]) * .433, y = (s[1] + s[4]) / 2, [lo, hi] = y < 14.8 ? [-48.8, 35.2] : n < -2 ? [-25.6, 15.4] : [-30, 20.4], a = S(s[0], s[2]), b = S(s[3], s[5]);
    if (Math.abs(b - a) < 1) return a < lo - .6 || a > hi + .6 ? null : s; const k = v => (clamp(v, lo, hi) - a) / (b - a), k0 = k(a), k1 = k(b); if (Math.abs(k1 - k0) < .02) return null;
    const at = q => [mix(s[0], s[3], q), s[1], mix(s[2], s[5], q)]; return [...at(k0), ...at(k1), s[6], s[7]];
  }).filter(Boolean);
  const walls = segs('st_w').filter(s => s[7] > 20);
  const ST = ['structure', 'all'];
  add(ST, trim(segs('st_b')), C.beam); add(ST, trim(segs('st_s', { skip: lite ? 2 : 1 })), C.joist); add(ST, trim(segs('st_e')), C.edge); add(ST, segs('st_c'), C.col); add(['structure'], segs('st_f'), C.col);
  add(['structure', 'hvac', 'lighting', 'fire', 'all'], walls, C.core); add(['escape'], walls, C.core); const escWalls = groups.escape.o.children[0];
  const HV = ['hvac', 'all'];
  add(HV, segs('hv_S'), C.sup, { flow: 1, glow: .12 }); add(HV, segs('hv_R'), C.ret, { flow: 2, glow: .12 }); add(HV, segs('hv_X'), C.exh, { flow: 3, glow: .12 });
  add(HV, pts('hv_ts', .6, .6, .1), C.sup); add(HV, pts('hv_tr', .6, .6, .1), C.ret); add(HV, boxes('hv_ahu'), C.ahu, { glow: .15 }); add(HV, boxes('hv_chl'), C.chl, { glow: .2 }); add(HV, boxes('hv_fan'), C.exh);
  const LI = ['lighting', 'all'];
  add(LI, [...pts('li_1', .75, .75, .1), ...pts('li_2', 1.3, .7, .1), ...pts('li_3', 1.2, .16, .1), ...pts('li_4', .34, .34, .1), ...pts('li_5', .3, .3, .2), ...pts('li_6', .4, .4, .1)], C.lamp, { glow: .75 });
  const FI = ['fire', 'all'], thick = { fat: 1.5, min: .1 };
  add(FI, segs('fp_0', { fat: 3.2, min: .3 }), C.pipe, { flow: 5, glow: .25 });
  add(FI, [...segs('fp_1', thick), ...segs('fp_2', thick), ...segs('fp_3', thick)], C.pipe, { flow: 5, glow: .15 });
  if (!lite) add(['fire'], [...shift(segs('fp_2', thick), low.slice(1)), ...shift(segs('fp_3', thick), up)], C.pipe, { flow: 5, glow: .1 });
  const spr = [...pts('fp_sp1', .28, .28, .28), ...pts('fp_sp2', .28, .28, .28), ...pts('fp_sp3', .28, .28, .28)], det = [...pts('fp_sd1', .5, .5, .14), ...pts('fp_sd2', .5, .5, .14), ...pts('fp_sd3', .5, .5, .14)];
  add(FI, spr, C.sprk, { glow: .35 }); add(FI, det, C.det, { glow: .4 });
  add(['fire'], [...shift(pts('fp_sp2', .28, .28, .28), low.slice(1)), ...shift(pts('fp_sp3', .28, .28, .28), up)], C.sprk, { glow: .3 }); add(FI, boxes('fp_pump'), C.pipe, { glow: .4 });
  add(['fire'], [[-9, -2.4, 17.5, -2.6, -2.4, 13.8, 3.4, 2.4]], C.ret, { glow: .1 });   /* water tank beside the pumps */

  /* stairs: two flights a floor, plus a landing */
  const stairs = []; for (const [cx, cz] of [[-12.54, -2.49], [1.07, .13]]) for (let y = 0; y < 172; y += 4.8) {
    const o = [.5, .866].map(v => v * .58), pt = (s, d, h) => [cx + T.x * s * 1.5 + d * o[0], y + h, cz + T.z * s * 1.5 + d * o[1]];
    stairs.push([...pt(-1, -1, 0), ...pt(1, -1, 2.4), 1.05, .22], [...pt(1, 1, 2.4), ...pt(-1, 1, 4.8), 1.05, .22], [...pt(1.18, -2, 2.4), ...pt(1.18, 2, 2.4), .9, .2]);
  }
  add(['escape'], stairs, C.stair, { flow: 4, glow: .12 });

  /* escape routes: lines that know how far they are from the way out */
  (() => {
    const p = meta.parts.es, S = []; for (let i = 0; i < p.n; i++) { const v = [0, 1, 2, 3, 4, 5].map(j => rec('es', i, j)); S.push([v.slice(0, 3), v.slice(3)]); }
    const D = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]) + Math.abs(a[1] - b[1]) * 99, cut = [];
    for (const [a, b] of S) { /* split where another route joins */
      const L = D(a, b), on = []; for (const t of S) for (const q of t) { if (Math.abs(q[1] - a[1]) > .2) continue; const k = ((q[0] - a[0]) * (b[0] - a[0]) + (q[2] - a[2]) * (b[2] - a[2])) / (L * L || 1); if (k > .02 && k < .98 && D(q, [mix(a[0], b[0], k), a[1], mix(a[2], b[2], k)]) < .35) on.push(k); }
      const ks = [0, ...on.sort((x, y) => x - y), 1]; for (let i = 1; i < ks.length; i++) if (ks[i] - ks[i - 1] > .005) cut.push([ks[i - 1], ks[i]].map(k => [mix(a[0], b[0], k), a[1], mix(a[2], b[2], k)]));
    }
    const N = [], id = q => { let i = N.findIndex(n => D(n.p, q) < .4); if (i < 0) { i = N.length; N.push({ p: q, e: [], d: 1e9 }); } return i; };
    const E = cut.map(([a, b]) => { const i = id(a), j = id(b), w = D(a, b); N[i].e.push([j, w]); N[j].e.push([i, w]); return [i, j]; });
    const st = [[-12.54, -2.49], [1.07, .13]];
    N.forEach(n => { if (n.e.length !== 1) return; if (n.p[1] < 2) { if (Math.hypot(n.p[0], n.p[2] + 2) > 46 || n.p[2] < -42) n.d = 0; } else if (st.some(s => Math.hypot(n.p[0] - s[0], n.p[2] - s[1]) < 5)) n.d = 0; });
    for (let k = 0; k < 400; k++) { let ch = false; N.forEach((n, i) => n.e.forEach(([j, w]) => { if (n.d + w < N[j].d - 1e-6) { N[j].d = n.d + w; ch = true; } })); if (!ch) break; }
    const pos = [], ds = [], quad = (a, b, da, db) => { const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, w = .17, nx = -dz / L * w, nz = dx / L * w, q = (s, g) => [s[0] + nx * g, s[1], s[2] + nz * g]; for (const [v, d] of [[q(a, 1), da], [q(a, -1), da], [q(b, 1), db], [q(a, -1), da], [q(b, -1), db], [q(b, 1), db]]) { pos.push(...v); ds.push(d); } };
    E.forEach(([i, j]) => quad(N[i].p, N[j].p, Math.min(N[i].d, 900), Math.min(N[j].d, 900)));
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aD', new THREE.Float32BufferAttribute(ds, 1));
    const m = new THREE.ShaderMaterial({ vertexShader: ROUTE_V, fragmentShader: ROUTE_F, side: THREE.DoubleSide, uniforms: { uT: U.uT, uC: { value: new THREE.Color(.5, .95, .55) }, uHi: { value: -9 }, uLo: { value: -9 } } });
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; groups.escape.o.add(me); groups.escape.m.push(m);
  })();

  /* floor outlines keep the shape of the tower in view */
  const F = { pod: [[-166,152.6],[-172.7,143.4],[-175,147.4],[-207,128.9],[-194.5,107.3],[-174.1,119.1],[-166.6,106.1],[-170.8,103.7],[-160.8,86.3],[-117.5,111.3],[-127.5,128.7],[-130.4,126.9],[-137.9,139.9],[-125.3,147.3],[-137.8,168.9]], tall: [[-184.3,127],[-141,152],[-135,141.7],[-146.5,135],[-139,122],[-158.1,111],[-165.6,124],[-178.3,116.7]], short: [[-132,126.1],[-128,119.1],[-162.6,99.1],[-166.6,106.1]] };
  const site = ([x, y]) => [x + 147, -(y - 122)], ring = (o, pts, y) => pts.forEach((p, i) => { const a = site(p), b = site(pts[(i + 1) % pts.length]); o.push(a[0], y, a[1], b[0], y, b[1]); });
  const lv = []; for (let i = 0; i < 37; i++) { const y = i * 4.8; if (i < 4 && i !== 1) ring(lv, F.pod, y); if (i > 2) ring(lv, F.tall, y); if (i > 2 && i < 24) ring(lv, F.short, y); }
  const post = (pts, a, b) => pts.forEach(p => { const s = site(p); lv.push(s[0], a, s[1], s[0], b, s[1]); }); post(F.pod, 0, 14.4); post(F.tall, 14.4, 172.8); post(F.short, 14.4, 110.4);
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lv, 3));
  const outline = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xffe6d4, transparent: true, opacity: .2, depthWrite: false })); scene.add(outline);
  const shape = p => new THREE.Shape(p.map(q => { const s = site(q); return new THREE.Vector2(s[0], -s[1]); }));
  const plateM = new THREE.MeshBasicMaterial({ color: 0x3a3040, side: THREE.DoubleSide });
  const plate = new THREE.Mesh(new THREE.ShapeGeometry([shape(F.tall), shape(F.short)]).rotateX(-Math.PI / 2), plateM); scene.add(plate);

  /* light cones for the floor in view */
  const cone = new THREE.ConeGeometry(2.1, 3, 20, 1, true), cones = []; for (let i = 0; i < meta.parts.li_1.n; i++) { const y = rec('li_1', i, 1); if (y > 54 && y < 59) cones.push([rec('li_1', i, 0), y, rec('li_1', i, 2)]); }
  const coneM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uO: { value: 0 } }, vertexShader: 'varying float h; void main(){ h=position.y/3.+.5; gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.); }', fragmentShader: 'varying float h; uniform float uO; void main(){ gl_FragColor=vec4(1.,.8,.5,uO*(.02+.2*h*h)); }' });
  const coneI = new THREE.InstancedMesh(cone, coneM, Math.max(1, cones.length)), mm = new THREE.Matrix4(); cones.forEach((c, i) => coneI.setMatrixAt(i, mm.makeTranslation(c[0], c[1] - 1.5, c[2]))); coneI.frustumCulled = false; scene.add(coneI);

  /* envelope: the real façade, then one bay pulled apart */
  scene.add(new THREE.HemisphereLight(0xcfc8e0, 0x4a3a3c, 1.5)); const sun = new THREE.DirectionalLight(0xffe6d2, 2.7); sun.position.set(-160, 120, -60); scene.add(sun);
  const clip = { hi: { value: -9 }, lo: { value: -9 } }, skin = new THREE.Group(); skin.scale.setScalar(1 / towerScale); groups.envelope.o.add(skin);
  const lit = (color, o = {}) => { const m = new THREE.MeshStandardMaterial({ color, flatShading: true, side: THREE.DoubleSide, roughness: .75, ...o }); m.onBeforeCompile = s => { s.uniforms.uHi = clip.hi; s.uniforms.uLo = clip.lo; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vYY;').replace('#include <fog_vertex>', '#include <fog_vertex>\nvYY=(modelMatrix*vec4(transformed,1.)).y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vYY; uniform float uHi,uLo;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vYY>uHi||vYY<uLo) discard;'); }; m.customProgramCacheKey = () => 'skin'; return m; };
  for (const [k, col, o] of [['ivory', 0xe9dfd2], ['glass', 0x4d6f92, { roughness: .35 }], ['clear', 0x56708a, { roughness: .35 }], ['bronze', 0x7a6658], ['spandrel', 0x39404c], ['stone', 0xb9a38f]]) { if (!parts[k]) continue; const m = new THREE.Mesh(parts[k].geometry, lit(col, o)); m.frustumCulled = false; skin.add(m); }

  const bay = new THREE.Group(); bay.rotation.y = Math.PI * 7 / 6; bay.position.set(-31.6 - NRM.x * 6, 86.4, -42 - NRM.z * 6); scene.add(bay);
  const layer = (i, build) => { const g = new THREE.Group(); g.userData.i = i; build(g); bay.add(g); return g; };
  const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .8, side: THREE.DoubleSide, flatShading: true, ...o });
  const bx = (g, m, w, h, d, x, y, z) => { const b = new THREE.Mesh(unit, m); b.scale.set(w, h, d); b.position.set(x, y, z); g.add(b); return b; };
  const steel = std(0x8b93a3, { roughness: .45 }), conc = std(0xa79c96), dark = std(0x4b4550), W5 = 7.2;
  const layers = [
    layer(0, g => { for (const y of [0, 4.8, 9.6]) { bx(g, conc, W5, .3, 3, 0, y, -1.6); bx(g, steel, W5, .3, .16, 0, y - .32, -.3); } }),
    layer(1, g => { for (let i = 0; i < 4; i++) for (const y of [2.4, 7.2]) bx(g, std(0x86b4d6, { transparent: true, opacity: .5, roughness: .1 }), 1.7, 4.4, .05, -2.7 + i * 1.8, y, 0); }),
    layer(2, g => { for (let i = 0; i < 5; i++) bx(g, dark, .08, 9.6, .16, -3.6 + i * 1.8, 4.8, 0); for (const y of [.15, 2.4, 4.65, 4.95, 7.2, 9.45]) bx(g, dark, W5, .08, .14, 0, y, 0); }),
    layer(3, g => { for (let i = 0; i < 4; i++) { const x = -2.7 + i * 1.8; bx(g, steel, .12, 9.6, .12, x, 4.8, 0); for (const y of [0, 4.8, 9.6]) bx(g, steel, .1, .12, .7, x, y, -.35); } }),
    layer(4, g => { /* folded panels: 478 tall, 120 wide at the fold, 95 at the ends */
      const ivory = std(0xe6dccf), P = [], tri = (...v) => P.push(...v.flat()), h = 2.39, a = .475, b = .6, f = .55, t = .06;
      for (const z of [0, -t]) { const A = [-a, -h, z], B = [a, -h, z], Cc = [b, 0, f + z], Dd = [-b, 0, f + z], Ee = [a, h, z], Ff = [-a, h, z]; tri(A, B, Cc); tri(A, Cc, Dd); tri(Dd, Cc, Ee); tri(Dd, Ee, Ff); }
      for (const s of [-1, 1]) { const q = (x, y, z) => [x * s, y, z]; tri(q(a, -h, 0), q(a, -h, -t), q(b, 0, f)); tri(q(a, -h, -t), q(b, 0, f - t), q(b, 0, f)); tri(q(b, 0, f), q(b, 0, f - t), q(a, h, 0)); tri(q(b, 0, f - t), q(a, h, -t), q(a, h, 0)); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.computeVertexNormals();
      for (let i = 0; i < 4; i++) for (const y of i % 2 ? [0, 4.8, 9.6] : [2.4, 7.2]) { const m = new THREE.Mesh(geo, ivory); m.position.set(-2.7 + i * 1.8, y, 0); g.add(m); } })
  ];
  const rest = [0, .12, .2, 1.0, 1.15], open = [0, 3.0, 5.6, 8.4, 11.6], bayLabels = [['Floor slab', 4], ['Low-E double glazing', 4], ['Glass support frame', 4], ['Steel rails and floor brackets', 4], ['Folded precast panels', 4]];

  let W = 1, H = 1; const v = new THREE.Vector3(), tgt = new THREE.Vector3();
  function resize(w, h, dpr) { W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); cam.aspect = w / h; }
  /* q: chapter position, 0 … number of chapters. Inside a chapter: rise, orbit, move in */
  function update(q, time, spin = 0) {
    const n = CHAPTERS.length, i = Math.min(n - 1, Math.floor(q)), t = clamp(q - i), ch = CHAPTERS[i], z = ss(.36, .6, t) * (1 - ss(.94, 1, t) * (i < n - 1 ? 1 : 0));
    U.uT.value = time; const tall = W < H, hiIn = mix(-6, 192, ss(0, .2, t)), lo = -6;
    CHAPTERS.forEach((c, j) => {
      const on = j === i; groups[c.id].o.visible = on; if (!on) return;
      const top = mix(hiIn, Math.min(hiIn, c.cut), z), floor = c.id === 'escape' ? 13.9 : c.id === 'fire' || c.id === 'all' ? 18.9 : c.id === 'hvac' || c.id === 'lighting' ? 42.5 : lo, leave = i < n - 1 && t > .965 ? mix(lo, 192, ss(.965, 1, t)) : mix(lo, floor, z); groups[c.id].m.forEach(m => { m.uniforms.uHi.value = top; m.uniforms.uLo.value = leave; });
    });
    escWalls.visible = z > .3; const env = ch.id === 'envelope'; clip.lo.value = env ? .5 : -9; clip.hi.value = env ? mix(hiIn, -6, ss(.4, .56, t) * (1 - ss(.93, .97, t))) : -9;
    bay.visible = env && z > .01; const x = ss(.52, .74, t) * (1 - ss(.9, .95, t));
    layers.forEach((l, k) => { l.position.z = mix(rest[k], open[k], x); });
    const y0 = ch.cut - (ch.id === 'escape' ? 3.9 : ch.id === 'fire' || ch.id === 'all' ? 5 : 5.3); plate.visible = !env && z > .02; plate.position.y = y0; plateM.color.setRGB(.05, .038, .06);
    outline.visible = true; outline.material.opacity = .2 * (1 - z * .75);
    coneI.visible = ch.id === 'lighting' && z > .02; coneM.uniforms.uO.value = z;
    const f = ch.far, c = ch.close, az = (mix(f[0] - 30 + t * 46, c[0] + (t - .6) * 26, z) + spin) * Math.PI / 180, el = mix(f[1], c[1], z), d = Math.exp(mix(Math.log(f[2] * (tall ? 1.75 : 1)), Math.log(c[2] * (tall ? (ch.id === 'envelope' ? 1.5 : 1.75) : 1)), z));
    tgt.set(mix(f[3], c[3], z), mix(f[4], c[4], z), mix(f[5], c[5], z));
    cam.position.set(tgt.x + Math.sin(az) * Math.cos(el) * d, tgt.y + Math.sin(el) * d, tgt.z + Math.cos(az) * Math.cos(el) * d); cam.fov = 38; cam.lookAt(tgt);
    if (tall) cam.setViewOffset(W, H, 0, H * .23, W, H); else cam.setViewOffset(W, H, -W * .17, 0, W, H);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); U.uEye.value.copy(cam.position); renderer.render(scene, cam);
    const proj = (x, y, zz) => { v.set(x, y, zz).project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; };
    const labels = env ? bayLabels.map(([s], k) => { v.set(-3.6, 9.9 + (k % 2) * .0, layers[k].position.z).applyMatrix4(bay.matrixWorld); const p = proj(v.x, v.y, v.z); return [s, ...p]; }) : ch.labels.map(l => [l[0], ...proj(l[1], l[2], l[3])]);
    return { i, t, z, labels, lab: env ? x : ss(.6, .68, t) * (1 - ss(.9, .94, t)) };
  }
  return { update, resize, renderer, scene, cam };
}
