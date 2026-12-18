/* The two stories set on the tower: lights that gather and climb the fold,
   and palm climbers who go up the west face and settle into its panels. */

/* ---------- one climber, built so every point also knows its place on a panel ---------- */
const HALF = 2.39, fold = y => .46 * (1 - Math.min(1, Math.abs(y) / HALF)), wide = y => .475 + .125 * (1 - Math.min(1, Math.abs(y) / HALF));

function climberGeo(THREE) {
  const A = [], B = [], C = [], L = [], K = [], I = [], N = 18;
  const V = (x, y, z) => new THREE.Vector3(x, y, z), ang = i => (i + .5) / N * Math.PI * 2;
  /* rings: {a: points on the body, b: points on the panel, c: colour, l: limb swing, k: 1 headcloth, -1 woven} */
  const loft = rings => {
    const s = A.length / 3;
    for (const r of rings) for (let i = 0; i < N; i++) { A.push(...r.a[i]); B.push(...r.b[i]); C.push(...r.c); L.push(r.l || 0); K.push(r.k || 0); }
    for (let k = 0; k < rings.length - 1; k++) for (let i = 0; i < N; i++) { const p = s + k * N + i, q = s + k * N + (i + 1) % N; I.push(p, q, p + N, q, q + N, p + N); }
    for (const e of [0, rings.length - 1]) for (let i = 1; i < N - 1; i++) { const o = s + e * N; e ? I.push(o, o + i, o + i + 1) : I.push(o, o + i + 1, o + i); }
  };
  const plate = (y, k = 1) => Array.from({ length: N }, (_, i) => [Math.max(-1, Math.min(1, Math.cos(ang(i)) * 1.5)) * wide(y) * k, y, fold(y) + .04 * Math.sign(Math.sin(ang(i)))]);
  const body = (rows, to) => loft(rows.map(([y, z, rx, rz, c, kind], k) => ({ c, k: kind, a: Array.from({ length: N }, (_, i) => [Math.cos(ang(i)) * rx, y, z + Math.sin(ang(i)) * rz]), b: to(k) })));
  const thobe = [.66, .63, .57], skin = [.23, .115, .06], weave = [.46, .24, .08], rope = [.36, .27, .17], red = [.8, .76, .72];
  const inside = (y0, y1, n, x = 0) => k => { const y = y0 + (y1 - y0) * k / (n - 1); return Array.from({ length: N }, (_, i) => [x + Math.cos(ang(i)) * .12, y, fold(y) + .02 * Math.sin(ang(i))]); };

  /* feet on the trunk, weight on the belt, back bent: hem to head becomes the whole panel, hips become its fold */
  body([[-1.66, 1.10, .31, .20, thobe], [-1.46, 1.27, .35, .27, thobe], [-1.1, 1.60, .38, .33, thobe], [-.72, 1.96, .42, .37, thobe], [-.40, 2.18, .45, .40, thobe], [-.36, 2.20, .485, .44, weave, -1], [.10, 2.22, .47, .42, weave, -1], [.14, 2.20, .42, .35, thobe], [.58, 2.10, .49, .34, thobe], [.92, 1.96, .53, .30, thobe], [1.08, 1.87, .36, .25, thobe], [1.18, 1.83, .15, .16, skin], [1.30, 1.80, .16, .17, skin]], k => plate(-HALF + k * HALF / 6));
  /* face, then the headcloth wrapped over it with its tail down the back */
  body([[1.18, 1.72, .08, .10, skin], [1.30, 1.69, .17, .19, skin], [1.46, 1.68, .19, .21, skin], [1.62, 1.72, .17, .18, skin]], inside(1.4, 2, 4));
  body([[.30, 2.40, .17, .035, red, 1], [.62, 2.43, .26, .06, red, 1], [.92, 2.33, .32, .12, red, 1], [1.10, 2.12, .33, .21, red, 1], [1.24, 1.97, .28, .25, red, 1], [1.42, 1.90, .265, .27, red, 1], [1.56, 1.83, .30, .33, red, 1], [1.64, 1.80, .325, .355, red, 1], [1.74, 1.80, .30, .325, red, 1], [1.84, 1.82, .20, .22, red, 1], [1.88, 1.83, .05, .06, red, 1]], k => plate(.1 + k * .2, .9).map(p => [p[0], p[1], p[2] - .02]));
  /* date basket, slung between him and the palm */
  body([[-.46, 1.36, .16, .16, weave, -1], [-.40, 1.36, .27, .25, weave, -1], [-.08, 1.36, .37, .34, weave, -1], [-.04, 1.36, .39, .36, rope], [-.02, 1.36, .34, .31, [.42, .20, .03]], [.06, 1.36, .12, .12, [.5, .25, .04]]], inside(-.6, .4, 6));

  const limb = (pts, rad, cols, side, y0, y1, swing) => {
    const P = pts.map(p => V(p[0] * side, p[1], p[2])), to = inside(y0, y1, P.length, side * .2);
    loft(P.map((p, k) => {
      const d = (P[k + 1] || p).clone().sub(P[k - 1] || p).normalize(), u = V(0, 0, 1).cross(d).normalize(), w = d.clone().cross(u);
      return { c: cols[k], l: side * swing[k], a: Array.from({ length: N }, (_, i) => p.clone().addScaledVector(u, Math.cos(ang(i)) * rad[k]).addScaledVector(w, Math.sin(ang(i)) * rad[k]).toArray()), b: to(k) };
    }));
  };
  for (const s of [1, -1]) {
    limb([[.15, -1.58, 1.16], [.17, -1.80, .98], [.18, -1.86, .88], [.18, -1.70, .82], [.18, -1.56, .80]], [.09, .085, .09, .085, .05], [skin, skin, skin, skin, skin], s, -2.1, -1.2, [0, .6, 1, 1, 1]);
    limb([[.40, .92, 1.95], [.55, .80, 1.68], [.60, .82, 1.42], [.50, 1.04, 1.14], [.45, 1.12, 1.06], [.32, 1.30, .90], [.16, 1.40, .80]], [.17, .165, .15, .13, .07, .065, .06], [thobe, thobe, thobe, thobe, skin, skin, skin], s, .3, 2.1, [0, -.1, -.4, -.8, -.8, -1, -1]);
  }
  /* the rope from belt to trunk and back */
  const ring = []; for (let k = 0; k <= 40; k++) { const t = k / 40 * Math.PI * 2, x = Math.sin(t), z = Math.cos(t), w = z < 0 ? .46 : .47, c = V(x * w * Math.min(1, 1.15 - .1 * Math.abs(z)), -.02 + (1 - z) * .14, 1.1 + z * 1.16), r = .045; ring.push({ c: rope, l: 0, a: Array.from({ length: N }, (_, i) => [c.x + x * Math.cos(ang(i)) * r, c.y + Math.sin(ang(i)) * r, c.z + z * Math.cos(ang(i)) * r]), b: Array.from({ length: N }, (_, i) => [x * .5, Math.sin(ang(i)) * .01, .44 + .01 * Math.cos(ang(i))]) }); }
  loft(ring);

  const g = new THREE.InstancedBufferGeometry();
  const F = (n, v, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, k)); F('position', A, 3); F('aPanel', B, 3); F('aTint', C, 3); F('aLimb', L, 1); F('aKind', K, 1);
  g.setIndex(I); g.computeVertexNormals();
  /* the plain panel, for every unit that grows around a climber */
  const p = [], ix = []; [-HALF, 0, HALF].forEach((y, k) => { for (const z of [.035, -.035]) for (const x of [-1, 1]) p.push(x * wide(y), y, fold(y) + z); if (k) { const o = (k - 1) * 4, n = k * 4; ix.push(o, o + 1, n + 1, o, n + 1, n, o + 3, o + 2, n + 2, o + 3, n + 2, n + 3, o + 1, o + 3, n + 3, o + 1, n + 3, n + 1, o + 2, o, n, o + 2, n, n + 2); } }); ix.push(0, 2, 3, 0, 3, 1, 8, 9, 11, 8, 11, 10);
  const q = new THREE.InstancedBufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); q.computeVertexNormals();
  return [g, q];
}
export async function createStory({ THREE, scene, parts, time, lite }) {
  const U = { uP: { value: 0 }, uTime: time };
  const face = new THREE.Group(); /* x along the wall, y up, z straight out of it */
  face.matrixAutoUpdate = false; face.matrix.makeBasis(new THREE.Vector3(-.866, 0, .5), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-.5, 0, -.866)); face.visible = false; scene.add(face);

  /* every real panel of the west façade gets one climber */
  const raw = await (await fetch('model/panels.json')).json(), P = [];
  for (const [t, a, b] of raw) { const n = Math.max(1, Math.round((b - a) / 4.8)), h = (b - a) / n; for (let i = 0; i < n; i++) P.push([-t, a + (i + .5) * h, h / 4.78]); }
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4021);
  const [g, flat] = climberGeo(THREE), due = p => .34 + .27 * (p[1] - 50) / 115;
  /* a dozen climbers; every other unit grows outward from the nearest one */
  const men = []; for (const [t, ...hs] of [[-4, 52, 101, 149], [5, 66, 122], [-13, 72, 112, 160], [14, 86, 138], [-22, 58, 128]]) {
    const x = P.map(p => p[0]).reduce((a, b) => Math.abs(b + t) < Math.abs(a + t) ? b : a), col = P.filter(p => Math.abs(p[0] - x) < .05);
    for (const h of hs) { const m = col.reduce((a, b) => Math.abs(b[1] - h) < Math.abs(a[1] - h) ? b : a); if (!men.includes(m)) men.push(m); }
  }
  const rest = P.filter(p => !men.includes(p)), inst = (geo, list, w) => { geo.instanceCount = list.length; geo.setAttribute('aAt', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(p => [...p, w(p)])), 4)); };
  inst(g, men, due); inst(flat, rest, p => Math.min(...men.map(m => due(m) + .10 + .0052 * Math.hypot(m[0] - p[0], m[1] - p[1]))) + .03 * rnd());
  const skinned = (head, move, tint) => { const m = new THREE.MeshStandardMaterial({ roughness: .85, side: THREE.DoubleSide }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec4 aAt; uniform float uP,uTime; varying vec3 vTint,vQ; varying float vM,vK; ${head}`).replace('#include <begin_vertex>', move);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTint,vQ; varying float vM,vK;').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nvec3 flatN=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))); normal=normalize(mix(normal,flatN,vM));')
      .replace('#include <color_fragment>', tint); }; m.customProgramCacheKey = () => head + 'x'; return m; };
  const STONE = 'vec3(.716,.624,.509)';
  const body = skinned('attribute vec3 aPanel,aTint; attribute float aLimb,aKind;', `
      float m=smoothstep(0.,.13,uP-aAt.w), left=max(0.,aAt.w-uP)*21.+.0001, st=left/.9, go=(floor(st)+smoothstep(.2,.8,fract(st)))*.9, sw=cos(st*3.14159)*(1.-m);
      vec3 q=position; q.y+=aLimb*sw*.16; float hip=1.-smoothstep(0.,1.3,abs(q.y)); q.z+=hip*(.05*sw-.02); q.x+=hip*sw*.04;
      float curl=sin(m*3.14159); q.y*=1.-.12*curl;
      vec3 transformed=mix(q,aPanel,smoothstep(.1,.95,m)); transformed.y*=mix(1.,aAt.z,m);
      transformed+=vec3(aAt.x,aAt.y-go,23.36);
      vM=smoothstep(.35,.8,m); vK=aKind; vQ=position; vTint=mix(aTint,${STONE},smoothstep(.25,.9,m))+vec3(.5,.24,.08)*pow(curl,3.)*.7;`,
    `diffuseColor.rgb=vTint; { float k=1.-vM;
      if(vK>.5&&vK<1.5){ vec2 c=vec2(atan(vQ.x,vQ.z-1.6)*13.,vQ.y*21.); float w=fwidth(c.y); float ck=mix(step(.5,fract(c.x+.5*floor(c.y)))*step(.28,fract(c.y)),.45,smoothstep(.3,.9,w)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.035,.035),ck*k); }
      else if(vK<-.5){ vec2 c=vec2(atan(vQ.x,vQ.z-(vQ.z>1.78?2.2:1.36))*9.,vQ.y*19.); float ck=.5+.5*sin(c.x*6.283)*sin(c.y*6.283); diffuseColor.rgb*=mix(1.,.55+.85*ck,k); }
      else if(vTint.r>.55){ diffuseColor.rgb*=1.-.16*k*pow(.5+.5*sin(vQ.x*17.+vQ.y*5.+sin(vQ.y*3.)*2.),2.); } }`);
  const unit = skinned('', `
      float m=smoothstep(0.,.075,uP-aAt.w); vec3 transformed=position; transformed.x*=m; transformed.y*=aAt.z*(.35+.65*m); transformed.z+=(1.-m)*.9; transformed*=step(.001,m);
      transformed+=vec3(aAt.x,aAt.y-(1.-m)*2.4,23.36); vM=1.; vK=0.; vQ=position; vTint=${STONE}+vec3(.6,.28,.09)*(1.-m)*m*3.;`, 'diffuseColor.rgb=vTint;');
  for (const [geo, mat] of [[g, body], [flat, unit]]) { const o = new THREE.Mesh(geo, mat); o.frustumCulled = false; face.add(o); }
  /* a short length of trunk travels with each climber and is gone once the unit is set */
  const prof = []; for (let y = -26; y < 8; y += .5) prof.push(new THREE.Vector2(.34, y), new THREE.Vector2(.46, y + .36), new THREE.Vector2(.43, y + .46));
  const tg = new THREE.LatheGeometry(prof, 11); tg.setAttribute('aDue', new THREE.InstancedBufferAttribute(new Float32Array(men.map(due)), 1));
  const bark = new THREE.MeshStandardMaterial({ color: 0x57483a, roughness: .95, flatShading: true, transparent: true });
  bark.onBeforeCompile = s => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aDue; uniform float uP; varying float vA;').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat off=position.y+max(0.,aDue-uP)*21.; vA=(1.-smoothstep(3.,6.2,abs(off)))*(1.-smoothstep(-.005,.05,uP-aDue));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA;').replace('#include <color_fragment>', '#include <color_fragment>\nif(vA<.004) discard; diffuseColor.a*=vA;'); };
  const trunk = new THREE.InstancedMesh(tg, bark, men.length), dm = new THREE.Matrix4();
  men.forEach((p, i) => trunk.setMatrixAt(i, dm.makeTranslation(p[0], p[1], 23.72))); trunk.frustumCulled = false; face.add(trunk);
  /* ---------- lights from the whole city, gathering and climbing the fold ---------- */
  const n = lite ? 2600 : 6500, a0 = new Float32Array(n * 3), r0 = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const a = rnd() * 6.283, r = 130 + 1100 * Math.pow(rnd(), .8); a0.set([Math.cos(a) * r, 4 + rnd() * 22, Math.sin(a) * r], i * 3); r0.set([rnd(), rnd(), rnd(), rnd()], i * 4); }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(a0, 3)); fg.setAttribute('aR', new THREE.BufferAttribute(r0, 4));
  const FU = { uF: { value: 0 }, uTime: time, uK: { value: 1 } };
  const glowMat = new THREE.ShaderMaterial({ uniforms: FU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute vec4 aR; uniform float uF,uTime,uK; varying float vA;
      void main(){
        float f=(uF-.06-.34*aR.x)/.5; float run=clamp(f/.5,0.,1.), rise=clamp((f-.5)/.42,0.,1.), fly=clamp((f-.92)/.5,0.,1.);
        run=run*run*(3.-2.*run); vec3 s=position; float ca=run*(1.-run)*(aR.y-.5)*2.4; vec3 p=vec3(s.x*cos(ca)-s.z*sin(ca),s.y,s.x*sin(ca)+s.z*cos(ca));
        vec3 base=vec3(13.,9.,-9.); float hold=1.-run; p=mix(base+vec3((aR.y-.5)*10.,(aR.z-.5)*6.,(aR.w-.5)*10.)*(.3+hold),p,hold); p.y+=sin(run*3.14159)*(10.+34.*aR.z);
        float y=mix(p.y,186.,rise*rise*(3.-2.*rise)); float z=abs(mod(y-10.,88.)/44.-1.); vec3 c=vec3(mix(7.5,14.,z)+ (aR.y-.5)*5.,y,mix(-7.,-9.5,z)+(aR.w-.5)*5.);
        p=mix(p,c,smoothstep(0.,.12,rise)); p.y+=fly*(60.+260.*aR.z); p.xz+=fly*fly*(aR.yw-.5)*50.;
        p+=vec3(sin(uTime*1.3+aR.x*40.),sin(uTime*1.1+aR.y*40.),cos(uTime*1.2+aR.z*40.))*.45;
        vA=smoothstep(0.,.08,uF)*(1.-fly)*(1.-smoothstep(.86,.98,uF))*(.45+.55*sin(uTime*3.+aR.w*50.)*.5+.25);
        vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv; gl_PointSize=clamp((1.1+1.5*aR.w*aR.w)*uK*projectionMatrix[1][1]/-mv.z,1.6*uK/900.,uK*.016);
      }`,
    fragmentShader: `varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=pow(max(0.,1.-d),2.2)*vA; gl_FragColor=vec4(mix(vec3(1.,.55,.2),vec3(1.,.9,.7),a)*a*1.5,a); }` });
  const lights = new THREE.Points(fg, glowMat); lights.frustumCulled = false; lights.visible = false; scene.add(lights);

  /* the crown keeps going: one quiet line of light into the sky */
  const BU = { uK: { value: 0 }, uTime: time };
  const beam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.ShaderMaterial({ uniforms: BU, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec2 vU; void main(){ vU=uv; vec3 c=vec3(9.5,184.5+position.y*900.,-9.); vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-c)); gl_Position=projectionMatrix*viewMatrix*vec4(c+r*position.x*26.,1.); }`,
    fragmentShader: `varying vec2 vU; uniform float uK,uTime; void main(){ float x=abs(vU.x-.5)*2.; float a=exp(-x*x*700.)*1.1+exp(-x*9.)*.28; a*=(1.-smoothstep(0.,.95,vU.y))*smoothstep(0.,.03,uK*1.05-vU.y)*uK*(.92+.08*sin(uTime*1.7-vU.y*30.)); a*=1.-smoothstep(.7,1.,x); gl_FragColor=vec4(vec3(1.,.74,.45)*a,a); }` }));
  beam.frustumCulled = false; beam.visible = false; scene.add(beam);

  const size = new THREE.Vector2();
  lights.onBeforeRender = r => { FU.uK.value = r.getDrawingBufferSize(size).y / 2; };
  return { update(s) {
    const c = s.climb ?? -1; face.visible = c >= 0; parts.ivory.visible = c < 0;
    if (c >= 0) { U.uP.value = c; trunk.visible = c < .72; }
    lights.visible = s.flow > 0; FU.uF.value = s.flow; beam.visible = s.beam > .002; BU.uK.value = s.beam || 0;
  } };
}
