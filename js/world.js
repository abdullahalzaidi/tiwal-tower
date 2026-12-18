import * as THREE from './three.module.min.js';
import { createStory } from './story.js';

/* Tower coordinates are metres, taken from the architectural model.
   x = east, y = height above street, z = south. */

const FOOT = {
  podium: [[-166,152.6],[-172.7,143.4],[-175,147.4],[-207,128.9],[-194.5,107.3],[-174.1,119.1],[-166.6,106.1],[-170.8,103.7],[-160.8,86.3],[-117.5,111.3],[-127.5,128.7],[-130.4,126.9],[-137.9,139.9],[-125.3,147.3],[-137.8,168.9]],
  tall: [[-184.3,127],[-141,152],[-135,141.7],[-146.5,135],[-139,122],[-158.1,111],[-165.6,124],[-178.3,116.7]],
  short: [[-132,126.1],[-128,119.1],[-162.6,99.1],[-166.6,106.1]]
};

const shared = {
  uBuild: { value: 400 }, uNight: { value: 0 }, uTime: { value: 0 }, uEdge: { value: 0 }, uRise: { value: -1 }, uGlow: { value: 0 }
};

const HASH = `float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;

/* adds the rising-build clip and the window lights to a standard material */
function inject(mat, { clip = false, windows = 0, glow = 0, fold = false, stone = false } = {}) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <fog_vertex>', `#include <fog_vertex>
      vec4 wq = vec4(transformed,1.);
      #ifdef USE_INSTANCING
      wq = instanceMatrix * wq;
      #endif
      vW = (modelMatrix*wq).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vW; uniform float uBuild,uNight,uTime,uEdge,uRise,uGlow; ${HASH}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
      ${clip ? 'if(vW.y>uBuild) discard;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${stone ? `{ vec3 sn=normalize(cross(dFdx(vW),dFdy(vW))); float nr=1.-smoothstep(90.,420.,length(vW-cameraPosition));
        vec2 st=normalize(vec2(-sn.z,sn.x)+1e-5); vec2 sc=abs(sn.y)>.6?vW.xz/1.6:vec2(dot(vW.xz,st)/1.6,vW.y/2.4);
        vec2 sf=abs(fract(sc)-.5), sw=fwidth(sc)+1e-5; float joint=max(1.-smoothstep(0.,sw.x*1.4+.008,.5-sf.x),1.-smoothstep(0.,sw.y*1.4+.006,.5-sf.y));
        float slab=h21(floor(sc)+3.); diffuseColor.rgb*=1.+nr*((slab-.5)*.13-.38*joint*step(sw.x,.5)); }` : ''}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      ${windows ? `{
        vec3 fn = normalize(cross(dFdx(vW),dFdy(vW)));
        if(abs(fn.y)<.4){
          vec2 tn = normalize(vec2(-fn.z,fn.x)+1e-5);
          float run = dot(vW.xz,tn);
          vec2 cell = vec2(floor(run/${windows === 2 ? '4.0' : '3.0'}), floor(vW.y/${windows === 2 ? '3.6' : '4.8'}));
          vec2 f = vec2(fract(run/${windows === 2 ? '4.0' : '3.0'}), fract(vW.y/${windows === 2 ? '3.6' : '4.8'}));
          float r = h21(cell+floor(tn*7.));
          float bank = h21(vec2(cell.y*1.7, floor(run/18.)));
          float on = ${windows === 2 ? 'smoothstep(.72,.74,r*.6+bank*.4)' : '(.16+.84*smoothstep(.35,.75,bank*.62+r*.38))'};
          float shape = ${windows === 2
            ? 'step(.3,f.x)*step(f.x,.72)*step(.3,f.y)*step(f.y,.75)'
            : 'smoothstep(.02,.1,f.y)*(1.-smoothstep(.8,.9,f.y))*(.45+.55*smoothstep(.2,.85,f.y))'};
          vec3 warm = mix(vec3(1.,.56,.24),vec3(1.,.78,.5),h21(cell+3.));
          ${windows === 2 ? 'float wd=step(.25,f.x)*step(f.x,.7)*step(.3,f.y)*step(f.y,.78)*step(.25,r); diffuseColor.rgb*=1.-.6*wd*(1.-smoothstep(350.,900.,length(vW.xz-cameraPosition.xz)));' : ''}
          totalEmissiveRadiance += warm*on*shape*uNight*${windows === 2 ? '.75' : '.62'}*(.5+.7*h21(cell+9.));
        }
      }` : ''}
      ${glow ? `totalEmissiveRadiance += vec3(1.,.62,.32)*${glow.toFixed(2)}*(.25+uNight)*(1.-smoothstep(0.,17.,vW.y));` : ''}
      ${fold ? 'if(abs(normalize(cross(dFdx(vW),dFdy(vW))).y)<.9&&vW.y>1.)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.66,.4)*uNight*(.16+.5*exp(-vW.y*.05)+.35*exp(-max(0.,184.-vW.y)*.09));' : ''}
      ${fold ? 'if(uGlow>.001&&vW.y>8.&&vW.x>3.&&vW.x<13.&&vW.z>-12.&&vW.z<-4.){float fr=exp(-abs(uRise-vW.y)*.12);vec3 gn=normalize(cross(dFdx(vW),dFdy(vW)));float fc=.12+.88*pow(abs(dot(gn,normalize(vec3(.95,0.,.1)))),3.);totalEmissiveRadiance+=uGlow*step(vW.y,uRise)*(vec3(1.,.42,.13)*fc*(.46+.1*sin(vW.y*.16-uTime*2.4))+vec3(1.,.6,.3)*fr*.8);}' : ''}
      ${clip ? 'totalEmissiveRadiance += vec3(1.,.66,.38)*uEdge*2.4*smoothstep(uBuild-2.2,uBuild,vW.y)*smoothstep(1.5,9.,vW.y);' : ''}`);
  };
  mat.customProgramCacheKey = () => `${clip}${windows}${glow}${fold}${stone}`;
  return mat;
}

function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSky: { value: 0 }, uSun: { value: new THREE.Vector3() }, uTime: shared.uTime },
    vertexShader: `varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.99999; }`,
    fragmentShader: `varying vec3 vD; uniform float uSky,uTime; uniform vec3 uSun; ${HASH}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
      float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
      vec3 ramp(vec3 a,vec3 b,vec3 c,vec3 d,float h){return h<.12?mix(a,b,h/.12):h<.42?mix(b,c,(h-.12)/.3):mix(c,d,clamp((h-.42)/.58,0.,1.));}
      void main(){
        vec3 d=normalize(vD); float h=max(d.y,0.);
        vec3 day=ramp(vec3(1.,.79,.58),vec3(.74,.66,.64),vec3(.34,.44,.60),vec3(.13,.24,.43),h);
        vec3 dusk=ramp(vec3(1.,.50,.25),vec3(.50,.32,.38),vec3(.17,.20,.36),vec3(.05,.08,.20),h);
        vec3 night=ramp(vec3(.36,.22,.22),vec3(.14,.12,.2),vec3(.045,.055,.115),vec3(.018,.024,.06),h);
        vec3 c=uSky<1.?mix(day,dusk,uSky):mix(dusk,night,uSky-1.);
        float s=max(dot(d,normalize(uSun)),0.);
        c+=vec3(1.,.5,.26)*(pow(s,5.)*.22+pow(s,48.)*.5)*(1.-smoothstep(1.,1.8,uSky));
        if(d.y>.005){
          vec2 q=d.xz/(d.y+.16);
          float k=fbm(q*vec2(1.1,2.6)+vec2(uTime*.006,0.));
          float m=smoothstep(.5,.78,k)*smoothstep(.0,.1,d.y)*(1.-smoothstep(.45,.85,d.y));
          vec3 lit=mix(vec3(1.,.72,.58),vec3(.98,.5,.42),clamp(uSky,0.,1.));
          lit=mix(lit,vec3(.1,.09,.15),clamp(uSky-1.,0.,1.));
          c=mix(c,lit,m*.55);
          vec2 sq=d.xz/(d.y+.4)*210.; float st=h21(floor(sq)); c+=step(.9972,st)*smoothstep(.34,.08,length(fract(sq)-.5))*(.5+900.*(st-.9972)*.5)*smoothstep(1.3,2.,uSky)*smoothstep(.1,.4,d.y)*.65;
        }
        gl_FragColor=vec4(c*mix(.62,.8,clamp(uSky-1.,0.,1.)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
}

function palmGeo() {
  const pos = [], col = [];
  const tri = (a, b, c, k) => { pos.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) col.push(...k); };
  const trunk = [.30, .22, .15], leaf = [.20, .25, .11], leaf2 = [.28, .32, .15];
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * 6.283, b = (i + 1) / 6 * 6.283, p = (r, t, y) => [Math.cos(t) * r, y, Math.sin(t) * r];
    tri(p(.034, a, 0), p(.022, b, .72), p(.034, b, 0), trunk); tri(p(.034, a, 0), p(.022, a, .72), p(.022, b, .72), trunk);
  }
  for (let f = 0; f < 15; f++) {
    const a = f * 2.4, up = .12 + .2 * ((f * 7) % 5) / 5, L = .36 + .05 * (f % 3), dx = Math.cos(a), dz = Math.sin(a);
    const P = t => [dx * L * t, .72 + up * Math.sin(t * 2.5) - .22 * t * t, dz * L * t];
    for (let s = 0; s < 5; s++) {
      const t0 = s / 5, t1 = (s + 1) / 5, w0 = .055 * Math.sin(Math.min(1, t0 * 1.6 + .2) * 3), w1 = t1 === 1 ? 0 : .055 * Math.sin(Math.min(1, t1 * 1.6 + .2) * 3);
      const A = P(t0), B = P(t1), side = (q, w, v) => [q[0] - dz * w * v, q[1] - .03 * Math.abs(v), q[2] + dx * w * v];
      for (const v of [1, -1]) { const k = v > 0 ? leaf : leaf2; tri(A, B, side(B, w1, v), k); tri(A, side(B, w1, v), side(A, w0, v), k); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  return g;
}

async function bytes(url, onProgress) {
  const r = await fetch(url); if (!r.ok) throw new Error(url);
  const total = +r.headers.get('content-length') || 1454000; let got = 0;
  const chunks = [], rd = r.body.getReader();
  for (;;) { const { done, value } = await rd.read(); if (done) break; chunks.push(value); got += value.length; onProgress?.(Math.min(1, got / total)); }
  return new Blob(chunks);
}

export async function createWorld(canvas, { lite = false, onProgress } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xd9a68c, 420, 2500);
  const camera = new THREE.PerspectiveCamera(35, 1, 1, 6000);

  const sunDir = new THREE.Vector3(.62, .40, -.68).normalize();
  const skyMat = skyMaterial(); skyMat.uniforms.uSun.value.set(.62, .06, -.68);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(4000, 40, 24), skyMat); scene.add(sky);

  /* reflections come from the same sky */
  const pm = new THREE.PMREMGenerator(renderer), es = new THREE.Scene(), eSky = skyMaterial();
  eSky.uniforms.uSun.value.set(.62, .06, -.68); eSky.toneMapped = false;
  es.add(new THREE.Mesh(new THREE.SphereGeometry(100, 40, 24), eSky));
  const floorE = new THREE.Mesh(new THREE.CircleGeometry(99, 32), new THREE.MeshBasicMaterial({ color: 0x4c3d38 })); floorE.rotation.x = -Math.PI / 2; floorE.position.y = -1; es.add(floorE);
  const envs = [0, 1, 2].map(v => { eSky.uniforms.uSky.value = v; floorE.material.color.set(v < 2 ? 0x4c3d38 : 0x0e0c10); return pm.fromScene(es, .01).texture; });

  const sun = new THREE.DirectionalLight(0xffc9a0, 3.1); sun.castShadow = true;
  sun.shadow.mapSize.set(lite ? 2048 : 4096, lite ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 160, bottom: -110, near: 50, far: 900 });
  sun.shadow.bias = -.0006; sun.shadow.normalBias = .35; scene.add(sun, sun.target); sun.target.position.set(0, 60, 0);
  sun.position.copy(sunDir).multiplyScalar(450).add(sun.target.position);
  const hemi = new THREE.HemisphereLight(0xaab0cc, 0x5d5048, .75); scene.add(hemi);

  /* tower */
  const meta = await (await fetch('model/tower.json')).json();
  const blob = await bytes('model/tower.bin.gz', onProgress);
  const buf = await new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const M = o => new THREE.MeshStandardMaterial({ flatShading: true, side: THREE.DoubleSide, ...o });
  const mats = {
    glass: inject(M({ color: 0x7c8794, metalness: .95, roughness: .12 }), { clip: true, windows: 1 }),
    clear: inject(M({ color: 0x6a6d72, metalness: .9, roughness: .1 }), { clip: true, windows: 1, glow: .55 }),
    spandrel: inject(M({ color: 0x41454c, metalness: .6, roughness: .35 }), { clip: true }),
    mullion: inject(M({ color: 0x5b4c42, metalness: .5, roughness: .45 }), { clip: true }),
    bronze: inject(M({ color: 0xa39080, metalness: .2, roughness: .5 }), { clip: true }),
    ivory: inject(M({ color: 0xdccfbd, roughness: .78 }), { clip: true }),
    stone: inject(M({ color: 0xd0c2b0, roughness: .82 }), { clip: true, fold: true, stone: true }),
    plain: inject(M({ color: 0xb0a598, roughness: .85 }), { clip: true }),
    paving: inject(M({ color: 0xa39a8f, roughness: .9 }), { clip: true }),
    asphalt: inject(M({ color: 0x3a3536, roughness: .85 })),
    marking: inject(M({ color: 0xe8dccb, roughness: .9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })),
    lawn: inject(M({ color: 0x55602f, roughness: 1 })),
    water: inject(M({ color: 0x3f6673, metalness: .75, roughness: .06 }))
  };
  const tower = new THREE.Group(); tower.scale.setScalar(1 / meta.scale); scene.add(tower);
  const parts = {};
  for (const p of meta.parts) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Int16Array(buf, p.po, p.n * 3), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(buf, p.io, p.t), 1));
    const m = new THREE.Mesh(g, mats[p.k]); m.castShadow = !['asphalt', 'marking', 'water', 'lawn'].includes(p.k); m.receiveShadow = true; m.frustumCulled = false;
    tower.add(m); parts[p.k] = m;
  }

  /* the four moves of the form */
  const massMat = new THREE.MeshStandardMaterial({ color: 0xe9d5c1, roughness: .9, transparent: true, opacity: 1 });
  const lineMat = new THREE.LineBasicMaterial({ color: 0x6b4a36, transparent: true });
  const mass = (pts, y0, y1, inset = 1) => {
    const sh = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x + 147, y - 122)));
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
    const grp = new THREE.Group(), me = new THREE.Mesh(g, massMat); me.castShadow = me.receiveShadow = true;
    grp.add(me, new THREE.LineSegments(new THREE.EdgesGeometry(g), lineMat)); grp.position.y = y0; grp.userData = { h: y1 - y0 }; scene.add(grp); return grp;
  };
  const crownPts = [[-141, 152], [-135, 141.7], [-146.5, 135], [-139, 122], [-158.1, 111], [-165.6, 124], [-171, 134.6]];
  const masses = [mass(FOOT.podium, .2, 14.4), mass(FOOT.short, 14.4, 110.4), mass(FOOT.tall, 14.4, 172.8), mass(crownPts, 172.8, 184.8)];
  masses[3].children.forEach(o => { /* inclined head */
    const a = o.geometry.attributes.position; for (let i = 0; i < a.count; i++) if (a.getY(i) > .5) a.setY(i, .25 + .75 * THREE.MathUtils.clamp((a.getX(i) - a.getZ(i) + 26) / 60, 0, 1)); a.needsUpdate = true; o.geometry.computeVertexNormals?.();
  });

  /* city: abstract massing, so the tower stays the only detailed building */
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261);
  const ground = new THREE.Mesh(new THREE.CircleGeometry(3800, 48), new THREE.MeshStandardMaterial({ color: 0x6b6259, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -1.2; ground.receiveShadow = true; scene.add(ground);
  const roadMat = new THREE.MeshStandardMaterial({ color: 0x3b3536, roughness: .85 });
  const road = (w, l, x, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, l), roadMat); m.rotation.x = -Math.PI / 2; m.position.set(x, -.6, z); m.receiveShadow = true; scene.add(m); };
  road(6400, 46, 0, -78); road(34, 6400, 57, 0);
  const dash = [], dm = new THREE.Matrix4();
  for (let x = -1500; x < 1500; x += 14) for (const z of [-88, -72]) if (x < 38 || x > 76) dash.push([x, z, 5, .22]);
  for (let z = -1500; z < 1500; z += 14) if (z < -104 || z > -52) dash.push([57, z, .22, 5]);
  const dashes = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xb9a795 }), dash.length);
  dash.forEach((d, i) => dashes.setMatrixAt(i, dm.makeScale(d[2], 1, d[3]).setPosition(d[0], -.5, d[1]))); scene.add(dashes);

  const blocks = [], R = lite ? 1300 : 1900;
  for (let x = -R; x < R; x += 46) for (let z = -R; z < R; z += 46) {
    if (Math.hypot(x, z) > R) continue;
    if ((Math.round(x / 46) % 5) === 0 || (Math.round(z / 46) % 4) === 0) continue;
    const n = rnd() < .45 ? 1 : 2;
    for (let i = 0; i < n; i++) {
      const w = (n === 1 ? 26 : 15) + rnd() * 12, d = 18 + rnd() * 16, bx = x + (n === 1 ? 0 : i ? 12 : -12) + rnd() * 4, bz = z + rnd() * 6;
      if (bx > -82 - w / 2 && bx < 84 + w / 2 && bz > -116 - d / 2 && bz < 84 + d / 2) continue;
      if (Math.abs(bz + 78) < 30 + d / 2 || Math.abs(bx - 57) < 22 + w / 2) continue;
      const far = Math.hypot(bx, bz), spine = Math.abs(bz + 78) < 110 && far > 260;
      const hgt = spine && rnd() < .3 ? 34 + rnd() * 80 : 6 + rnd() * rnd() * 20;
      blocks.push([bx, bz, Math.min(w, 38), d, hgt]);
      if (rnd() < .4) blocks.push([bx + rnd() * 5 - 2, bz + rnd() * 5 - 2, w * .5, d * .45, hgt + 3.4]);
    }
  }
  const box = new THREE.BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
  const city = new THREE.InstancedMesh(box, inject(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .95 }), { windows: 2 }), blocks.length);
  const cc = new THREE.Color();
  blocks.forEach((b, i) => { city.setMatrixAt(i, dm.makeScale(b[2], b[4], b[3]).setPosition(b[0], -1.2, b[1])); city.setColorAt(i, cc.setHSL(.075 + rnd() * .03, .06 + rnd() * .12, .30 + rnd() * .20)); });
  city.receiveShadow = true; scene.add(city);

  const bush = []; for (let i = 0; i < (lite ? 900 : 2200); i++) { const b = blocks[Math.floor(rnd() * blocks.length)]; bush.push([b[0] + (rnd() < .5 ? -1 : 1) * (b[2] / 2 + 2.5), b[1] + (rnd() - .5) * b[3], 1.6 + rnd() * 1.8]); }
  const shrubs = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x4b5430, roughness: 1, flatShading: true }), bush.length);
  bush.forEach((b, i) => shrubs.setMatrixAt(i, dm.makeScale(b[2], b[2] * 1.2, b[2]).setPosition(b[0], 1.2, b[1]))); scene.add(shrubs);

  /* planting */
  const spots = meta.palms.map(p => [p[0], p[2], p[3]]);
  for (let x = -900; x < 900; x += 24) { if (x > -70 && x < 90) continue; spots.push([x, -51, 8 + rnd() * 2], [x + 8, -105, 8 + rnd() * 2]); }
  for (let z = -900; z < 900; z += 26) if (z < -116 || z > 78) spots.push([77, z, 8 + rnd() * 2]);
  const palms = new THREE.InstancedMesh(palmGeo(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, side: THREE.DoubleSide }), spots.length);
  const q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3();
  spots.forEach((p, i) => palms.setMatrixAt(i, dm.compose(v1.set(p[0], i < meta.palms.length ? 0 : -1, p[1]), q.setFromAxisAngle(up, rnd() * 6), v2.setScalar(p[2] * 1.08))));
  palms.castShadow = true; scene.add(palms);
  const leafG = new THREE.IcosahedronGeometry(1, 2); { const a = leafG.attributes.position; for (let i = 0; i < a.count; i++) { v1.fromBufferAttribute(a, i); v1.multiplyScalar(.82 + .3 * Math.abs(Math.sin(v1.x * 5.1 + v1.y * 7.3) * Math.cos(v1.z * 6.2))); a.setXYZ(i, v1.x, v1.y * .55, v1.z); } leafG.computeVertexNormals(); }
  const trees = new THREE.InstancedMesh(leafG, new THREE.MeshStandardMaterial({ color: 0x566033, roughness: 1, flatShading: true }), meta.trees.length * 3);
  const trunks = new THREE.InstancedMesh(new THREE.CylinderGeometry(.1, .16, 1, 6).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: 0x5a4434 }), meta.trees.length);
  meta.trees.forEach((t, i) => { for (let k = 0; k < 3; k++) trees.setMatrixAt(i * 3 + k, dm.compose(v1.set(t[0] + (k - 1) * 1.1, 3.9 + (k === 1 ? .9 : 0), t[2] + (k - 1) * .7), q.setFromAxisAngle(up, k * 2), v2.setScalar(1.7 + .3 * k))); trunks.setMatrixAt(i, dm.makeScale(1, 4, 1).setPosition(t[0], -.1, t[2])); });
  trees.castShadow = true; scene.add(trees, trunks);

  /* traffic */
  const lanes = [[0, -66, 1], [0, -71, 1], [0, -84, -1], [0, -90, -1], [1, 50, 1], [1, 63, -1]], cars = [];
  for (let i = 0; i < (lite ? 70 : 130); i++) { const l = lanes[i % 6]; cars.push({ l, p: rnd() * 1600 - 800, v: 13 + rnd() * 9 }); }
  const carBody = new THREE.InstancedMesh(new THREE.BoxGeometry(4.4, 1.2, 1.8).translate(0, .35, 0), new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: .4, roughness: .35 }), cars.length);
  cars.forEach((c, i) => carBody.setColorAt(i, cc.setHSL(.08, .05, [.8, .72, .12, .3][i % 4])));
  const lampG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const beam = (hex, o) => new THREE.InstancedMesh(lampG, new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }), cars.length);
  const head = beam(0xffd9a8, .5), tail = beam(0xff3a1e, .6);
  [carBody, head, tail].forEach(m => { m.frustumCulled = false; scene.add(m); });
  const Q0 = new THREE.Quaternion(), QF = new THREE.Quaternion().setFromAxisAngle(up, Math.PI), Q1 = new THREE.Quaternion().setFromAxisAngle(up, -Math.PI / 2), Q2 = new THREE.Quaternion().setFromAxisAngle(up, Math.PI / 2);
  function traffic(t) {
    cars.forEach((c, i) => {
      const s = c.l[2], p = ((c.p + c.v * t * s) % 1600 + 2400) % 1600 - 800, rot = c.l[0] ? (s > 0 ? Q1 : Q2) : (s > 0 ? Q0 : QF);
      const at = o => c.l[0] ? v1.set(c.l[1], -.2, p + s * o) : v1.set(p + s * o, -.2, c.l[1]);
      carBody.setMatrixAt(i, dm.compose(at(0), rot, v2.set(1, 1, 1)));
      head.setMatrixAt(i, dm.compose(at(6.5), rot, v2.set(8, 1, 2.1))); tail.setMatrixAt(i, dm.compose(at(-5), rot, v2.set(5, 1, 1.7)));
    });
    carBody.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = tail.instanceMatrix.needsUpdate = true;
  }

  const story = await createStory({ THREE, scene, parts, time: shared.uTime, lite });

  const fogC = [new THREE.Color().setRGB(.62,.49,.36), new THREE.Color().setRGB(.62,.31,.155), new THREE.Color().setRGB(.22,.135,.14)];
  const sunC = [new THREE.Color(0xffdfc0), new THREE.Color(0xffb27c), new THREE.Color(0x7f8fc0)];
  const mix3 = (a, t, out) => t < 1 ? out.copy(a[0]).lerp(a[1], t) : out.copy(a[1]).lerp(a[2], t - 1);
  let shadowKey = '', lastEnv = -1;

  /* s: {pos,tgt,fov,sky 0..2,build,edge,mass[4],massFade} */
  function update(s, time) {
    shared.uTime.value = time; shared.uBuild.value = s.build; shared.uEdge.value = s.edge; shared.uRise.value = s.rise ?? -1; shared.uGlow.value = s.glow || 0; story.update(s);
    shared.uNight.value = THREE.MathUtils.smoothstep(s.sky, .75, 1.8);
    skyMat.uniforms.uSky.value = s.sky; mix3(fogC, s.sky, scene.fog.color); mix3(sunC, s.sky, sun.color);
    sun.intensity = s.sky < 1 ? 3.6 - 1.2 * s.sky : 2.4 - 1.9 * (s.sky - 1);
    hemi.intensity = s.sky < 1 ? .8 - .25 * s.sky : .55 - .35 * (s.sky - 1);
    const e = Math.min(2, Math.round(s.sky)); if (e !== lastEnv) { scene.environment = envs[e]; lastEnv = e; }
    scene.environmentIntensity = e === 2 ? 1.3 : 1;
    const showMass = s.massFade > .001;
    masses.forEach((m, i) => { const k = s.mass[i]; m.visible = showMass && k > .002; m.scale.set(.985, Math.max(.001, k) * m.userData.h * .995, .985); });
    massMat.opacity = s.massFade; lineMat.opacity = s.massFade * .8; massMat.depthWrite = s.massFade > .5;
    const lamp = THREE.MathUtils.smoothstep(s.sky, .3, 1.2); head.material.opacity = .5 * lamp; tail.material.opacity = .6 * lamp;
    const key = `${Math.round(Math.min(s.build, 200))}|${s.mass.map(m => Math.round(m * 40))}|${showMass}|${s.climb >= 0}`;
    if (key !== shadowKey) { const full = s.build > 60; for (const k in parts) if (!['asphalt', 'marking', 'water', 'lawn', 'paving'].includes(k)) parts[k].castShadow = full; renderer.shadowMap.needsUpdate = true; shadowKey = key; }
    traffic(time);
    if (s.sx || s.sy) camera.setViewOffset(W, H, -s.sx * W, s.sy * H, W, H); else camera.clearViewOffset();
    camera.position.copy(s.pos); camera.fov = s.fov; camera.lookAt(s.tgt); camera.updateProjectionMatrix(); sky.position.copy(s.pos);
    renderer.render(scene, camera);
  }
  let W = 1, H = 1; function resize(w, h, dpr) { W = w; H = h; renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
  return { update, resize, camera, renderer, scene, THREE, parts, towerScale: meta.scale };
}
