'use strict';
// Core: helpers, procedural textures, materials, geometry tools, scene, particles, sound, camera.
const T = THREE, PI = Math.PI;
const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const damp = (rate, dt) => 1 - Math.exp(-rate * dt);
const angDiff = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return d; };
const qE = (x, y, z) => new T.Quaternion().setFromEuler(new T.Euler(x, y, z));
// Six facings. Index: 0 +x (left), 1 -x (right), 2 up, 3 down, 4 forward (+z), 5 back.
const DIRS = [V(1, 0, 0), V(-1, 0, 0), V(0, 1, 0), V(0, -1, 0), V(0, 0, 1), V(0, 0, -1)];
const DIR_Q = [qE(0, PI / 2, 0), qE(0, -PI / 2, 0), qE(-PI / 2, 0, 0), qE(PI / 2, 0, 0), qE(0, 0, 0), qE(0, PI, 0)];
const DIR_NAME = ['Left', 'Right', 'Up', 'Down', 'Forward', 'Back'];
const MIRROR = [1, 0, 2, 3, 4, 5];
const ZV = V(0, 0, 1), QI = new T.Quaternion();
const cellKey = (x, y, z) => x + ',' + y + ',' + z;
const RA = 34;                                   // arena radius, metres
const SUN_DIR = V(-.62, .22, .5).normalize();   // a low, warm sun: about 15 degrees up

// ---------- textures ----------
const TEX = {};
function canvasTex(w, h, draw, srgb) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
}
function initTextures() {
  TEX.rough = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#c4c4c4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) { const v = 140 + Math.random() * 115 | 0; g.fillStyle = `rgba(${v},${v},${v},${.05 + Math.random() * .12})`; g.fillRect(Math.random() * w, Math.random() * h, 20 + Math.random() * 120, 1); }
    for (let i = 0; i < 200; i++) { const v = Math.random() * 255 | 0; g.fillStyle = `rgba(${v},${v},${v},.07)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 6 + Math.random() * 30, 0, 7); g.fill(); }
  });
  TEX.blotch = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#b4b4b4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 520; i++) { const v = 70 + Math.random() * 185 | 0; g.fillStyle = `rgba(${v},${v},${v},.07)`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 8 + Math.random() * 44, 0, 7); g.fill(); }
  });
  TEX.blotch.repeat.set(7, 7);
  TEX.ground = canvasTex(2048, 2048, (g, w, h) => {
    const c = w / 2, u = c / (RA + 3);
    g.fillStyle = '#8d8a84'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { const v = 90 + Math.random() * 90 | 0, s = 2 + Math.random() * 26; g.fillStyle = `rgba(${v},${v},${v + 5},.05)`; g.fillRect(Math.random() * w, Math.random() * h, s, s * (.4 + Math.random())); }
    g.strokeStyle = 'rgba(30,30,34,.42)'; g.lineWidth = 2.5; g.beginPath();
    for (let i = c % (u * 6); i <= w; i += u * 6) { g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); } g.stroke();
    const ring = (r, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(c, c, r * u, 0, 7); g.stroke(); };
    ring(RA - 1.5, 'rgba(244,240,230,.85)', u * .34); ring(RA - 3.2, 'rgba(176,128,52,.8)', u * .13);
    ring(13, 'rgba(244,240,230,.6)', u * .16); ring(4.6, 'rgba(176,128,52,.85)', u * .22);
    g.strokeStyle = 'rgba(244,240,230,.7)'; g.lineWidth = u * .14; g.beginPath();
    for (let a = 0; a < 24; a++) { const s = Math.sin(a * PI / 12), k = Math.cos(a * PI / 12); g.moveTo(c + k * (RA - 3.2) * u, c + s * (RA - 3.2) * u); g.lineTo(c + k * (RA - 1.5) * u, c + s * (RA - 1.5) * u); } g.stroke();
    for (let i = 0; i < 70; i++) { g.strokeStyle = `rgba(14,14,17,${.05 + Math.random() * .1})`; g.lineWidth = 2 + Math.random() * 8; g.beginPath(); const a = Math.random() * 7; g.arc(c + rnd(-1, 1) * c * .7, c + rnd(-1, 1) * c * .7, 20 + Math.random() * 200, a, a + .3 + Math.random()); g.stroke(); }
  }, true);
  TEX.soft = canvasTex(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.6, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
}

// ---------- materials ----------
const PAINTS = [['Signal Red', 0xc5302a], ['Cobalt', 0x1d4fb0], ['Saffron', 0xe0a11f], ['Racing Green', 0x1c5b40], ['Oxblood', 0x6f1a22],
  ['Glacier', 0x7db6cc], ['Ivory', 0xe6e0cf], ['Graphite', 0x3a3e46], ['Violet', 0x5a3c92], ['Tangerine', 0xe2642a]];
const TRIMS = { brass: [0xc9a45a, .3], steel: [0xcfd3d8, .26], copper: [0xc37648, .3], onyx: [0x2c2f35, .32] };
const MAT = {}, GEO = {}, _matCache = {};
function initMaterials() {
  MAT.steel = new T.MeshStandardMaterial({ color: 0xb9bdc4, metalness: 1, roughness: .46, roughnessMap: TEX.rough });
  MAT.dark = new T.MeshStandardMaterial({ color: 0x2b2e34, metalness: .85, roughness: .62, roughnessMap: TEX.rough });
  MAT.rubber = new T.MeshStandardMaterial({ color: 0x131416, metalness: 0, roughness: .93 });
  MAT.chrome = new T.MeshStandardMaterial({ color: 0xf2f4f7, metalness: 1, roughness: .06 });
  MAT.ceramic = new T.MeshStandardMaterial({ color: 0xe9e4d8, metalness: 0, roughness: .38 });
  MAT.glass = new T.MeshStandardMaterial({ color: 0xbfe2ff, metalness: .2, roughness: .05, transparent: true, opacity: .34 });
  MAT.blur = new T.MeshBasicMaterial({ color: 0x1a1c20, transparent: true, opacity: .16, side: T.DoubleSide, depthWrite: false });
  MAT.flame = new T.MeshBasicMaterial({ color: new T.Color().setRGB(2.6, 1.2, .35), transparent: true, opacity: .7, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  MAT.tracer = new T.MeshBasicMaterial({ color: new T.Color().setRGB(3.2, 2.1, .7) });
  MAT.shell = new T.MeshBasicMaterial({ color: new T.Color().setRGB(3.4, 1.4, .4) });
  MAT.ghost = new T.MeshBasicMaterial({ color: 0x9fe0b5, transparent: true, opacity: .5, depthWrite: false });
  MAT.well = new T.MeshBasicMaterial({ color: 0x08040f }); MAT.bolt = new T.LineBasicMaterial({ color: new T.Color().setRGB(2.4, 3.2, 4.6) });
  GEO.blur = new T.CircleGeometry(1.55, 40);
  GEO.flame = new T.ConeGeometry(.26, 1.5, 14, 1, true).rotateX(PI / 2).translate(0, 0, .75);
  GEO.tracer = new T.SphereGeometry(.07, 6, 4).scale(1, 1, 8);
  GEO.shell = new T.SphereGeometry(.17, 8, 6).scale(1, 1, 2.2);
  GEO.bomb = new T.SphereGeometry(.26, 12, 8);
  GEO.rocket = new T.CylinderGeometry(.03, .1, .8, 8).rotateX(PI / 2);
}
function mats(L) {
  const k = L.paint + '|' + L.trim; if (_matCache[k]) return _matCache[k];
  const tr = TRIMS[L.trim] || TRIMS.brass, gl = new T.Color(L.paint).lerp(new T.Color(0xffffff), .3);
  return _matCache[k] = {
    paint: new T.MeshPhysicalMaterial({ color: L.paint, metalness: .28, roughness: .55, roughnessMap: TEX.rough, clearcoat: 1, clearcoatRoughness: .2 }),
    trim: new T.MeshStandardMaterial({ color: tr[0], metalness: 1, roughness: tr[1] + .16, roughnessMap: TEX.rough }),
    glow: new T.MeshStandardMaterial({ color: 0x0a0a0a, emissive: gl, emissiveIntensity: 2.4, roughness: .3 }),
    steel: MAT.steel, dark: MAT.dark, rubber: MAT.rubber, chrome: MAT.chrome, ceramic: MAT.ceramic, glass: MAT.glass,
  };
}

// ---------- geometry tools (all part models are authored facing +Z inside a unit cell) ----------
const _m4 = new T.Matrix4(), _eu = new T.Euler();
function tr(g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { if (rx || ry || rz) g.applyMatrix4(_m4.makeRotationFromEuler(_eu.set(rx, ry, rz))); return g.translate(x, y, z); }
function face(g, d, dist = 0) { g.translate(0, 0, dist); g.applyQuaternion(DIR_Q[d]); return g; }
const zcyl = (rFront, rBack, len, seg = 18) => new T.CylinderGeometry(rFront, rBack, len, seg).rotateX(PI / 2);
const lathe = (pts, seg = 22) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), seg);
function prism(shape, depth, bevel = 0) {
  const g = new T.ExtrudeGeometry(shape, { depth: depth - 2 * bevel, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 4, steps: 1 });
  return g.translate(0, 0, -(depth - 2 * bevel) / 2);
}
function rbox(w, h, d, r = .05) {
  const b = Math.min(r, w / 2 - .002, h / 2 - .002, d / 2 - .002), hw = w / 2 - b, hh = h / 2 - b, c = Math.min(b, hw, hh) * .98, s = new T.Shape();
  s.moveTo(-hw + c, -hh); s.lineTo(hw - c, -hh); s.quadraticCurveTo(hw, -hh, hw, -hh + c); s.lineTo(hw, hh - c); s.quadraticCurveTo(hw, hh, hw - c, hh);
  s.lineTo(-hw + c, hh); s.quadraticCurveTo(-hw, hh, -hw, hh - c); s.lineTo(-hw, -hh + c); s.quadraticCurveTo(-hw, -hh, -hw + c, -hh);
  return prism(s, d, b);
}
function merge(geos) {
  let n = 0; const gs = geos.map(g => { const q = g.index ? g.toNonIndexed() : g; n += q.attributes.position.count; return q; });
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
  for (const g of gs) {
    const c = g.attributes.position.count; pos.set(g.attributes.position.array.subarray(0, c * 3), o * 3);
    nor.set(g.attributes.normal.array.subarray(0, c * 3), o * 3); if (g.attributes.uv) uv.set(g.attributes.uv.array.subarray(0, c * 2), o * 2); o += c;
  }
  const out = new T.BufferGeometry();
  out.setAttribute('position', new T.BufferAttribute(pos, 3)); out.setAttribute('normal', new T.BufferAttribute(nor, 3)); out.setAttribute('uv', new T.BufferAttribute(uv, 2));
  out.computeBoundingSphere(); return out;
}

// ---------- scene ----------
let renderer, scene, camera, sun, hemi, plinth, flash, canvas, PA, PS;
const SKY = [], Stage = {};
function skyMaterial() {
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: SUN_DIR }, dim: { value: 1 }, time: { value: 0 }, hor: { value: V(1, .76, .52) }, mid: { value: V(.5, .63, .8) }, zen: { value: V(.13, .24, .46) }, low: { value: V(.42, .38, .35) } },
    vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d;uniform vec3 sun;uniform float dim,time;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
      float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+7.;a*=.5;}return s;}
      void main(){vec3 n=normalize(d);float ay=abs(n.y),up=step(0.,n.y),mu=max(dot(n,sun),0.),vis=1.;
      // open sky in every direction: deep blue straight up and straight down, bright clear blue toward the horizon
      vec3 c=mix(vec3(.30,.58,.98),vec3(.03,.19,.66),pow(ay,.6));
      c=mix(c,vec3(1.,.72,.44),pow(1.-ay,9.)*.55*mu*mu);                      // a little warmth in the haze, only near the sun
      c+=vec3(1.,.62,.28)*(pow(mu,14.)*.10+pow(mu,70.)*.40);
      // a cloud deck above and another below, so the arena hangs between them
      vec2 uv=n.xz/(ay+.085)*.85+time*vec2(.006,.0025)+(1.-up)*vec2(31.,17.);
      float den=fbm(uv*1.25)+fbm(uv*3.3+5.)*.28;
      float cov=smoothstep(.58,.84,den)*(1.-pow(mu,10.)*.94*up);               // the clouds part around the sun
      vec2 sd=normalize(sun.xz+vec2(1e-4))*.16;
      float toward=fbm((uv+sd)*1.25)+fbm((uv+sd)*3.3+5.)*.28;
      float lit=clamp((den-toward)*3.2+.6,0.,1.);
      lit=mix(max(lit,.72),lit,up);                                           // from above we see the sunlit tops of the lower deck
      vec3 cc=mix(vec3(.58,.66,.82),vec3(1.,.97,.92),lit);                     // soft blue shadow side, bright white lit side
      cc+=vec3(1.,.62,.30)*pow(mu,6.)*.45*(1.-cov*.6);
      float wisp=smoothstep(.6,.95,fbm(uv*vec2(.55,2.4)+11.))*.14;
      float fade=smoothstep(.0,.07,ay);
      c=mix(c,vec3(1.,.98,.96),wisp*fade*(1.-cov));
      c=mix(c,cc,cov*fade*.95);
      vis=1.-cov*fade*.9;
      c+=(vec3(1.,.80,.50)*(smoothstep(.9989,.9996,mu)*30.+pow(mu,420.)*2.2)+vec3(1.,.58,.24)*pow(mu,110.)*.7)*vis*up;
      gl_FragColor=vec4(c*dim,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });
  SKY.push(m); return m;
}
function initScene() {
  canvas = $('#gl');
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .98;
  scene = new T.Scene(); scene.fog = new T.Fog(new T.Color().setRGB(.32, .58, .96), 140, 800);
  camera = new T.PerspectiveCamera(46, 1, .3, 1500);
  initTextures(); initMaterials();
  scene.add(new T.Mesh(new T.SphereGeometry(900, 32, 16), skyMaterial()));
  const pm = new T.PMREMGenerator(renderer), es = new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(50, 32, 16), skyMaterial()));
  Stage.pm = pm; Stage.es = es; Stage.env = pm.fromScene(es, .03); scene.environment = Stage.env.texture;

  sun = new T.DirectionalLight(0xffc98c, 4.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 10; sun.shadow.camera.far = 220; sun.shadow.bias = -.0004; sun.shadow.normalBias = .05;
  hemi = new T.HemisphereLight(0xa8c2ec, 0x6a5847, .8); scene.add(sun, sun.target, hemi);
  flash = new T.PointLight(0xffb060, 0, 60, 2); scene.add(flash);

  const ground = new T.Mesh(new T.CircleGeometry(RA + 3, 96), new T.MeshStandardMaterial({ map: TEX.ground, roughness: .66, roughnessMap: TEX.blotch, metalness: 0 }));
  ground.rotation.x = -PI / 2; ground.receiveShadow = true; scene.add(ground); Stage.ground = ground;
  const outer = new T.Mesh(new T.RingGeometry(RA + 2.5, 900, 96, 1), new T.MeshStandardMaterial({ color: 0x8c8274, roughness: .96 }));
  outer.rotation.x = -PI / 2; outer.position.y = -.02; outer.receiveShadow = true; scene.add(outer); Stage.outer = outer;
  const wall = new T.Mesh(lathe([[RA + 3.4, 0], [RA + 3, 1.25], [RA + 1.3, 1.25], [RA + 1, 1], [RA + .9, 0]], 96), new T.MeshStandardMaterial({ color: 0x3a3d43, roughness: .7, metalness: .3, roughnessMap: TEX.blotch }));
  wall.castShadow = wall.receiveShadow = true; scene.add(wall); Stage.edge = [wall];
  const rail = new T.Mesh(new T.TorusGeometry(RA + 1.15, .09, 8, 128), new T.MeshStandardMaterial({ color: 0xc9a45a, metalness: 1, roughness: .35 }));
  rail.rotation.x = PI / 2; rail.position.y = 1.3; scene.add(rail); Stage.edge.push(rail);
  const pyl = [], lamp = [];
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * 2 * PI + PI / 12, x = Math.cos(a) * (RA + 2.2), z = Math.sin(a) * (RA + 2.2);
    pyl.push(tr(rbox(.9, 9, .9, .12), x, 4.5, z, 0, -a, 0)); lamp.push(tr(rbox(.5, 1.6, .5, .1), x, 9.3, z, 0, -a, 0));
  }
  const pm2 = new T.Mesh(merge(pyl), MAT.dark); pm2.castShadow = true; scene.add(pm2); Stage.edge.push(pm2);
  const lm = new T.Mesh(merge(lamp), new T.MeshStandardMaterial({ color: 0x111111, emissive: 0xffd9a0, emissiveIntensity: 3 })); scene.add(lm); Stage.edge.push(lm);

  // Build plinth: a 9 x 9 bench with the front marked by a brass arrow.
  plinth = new T.Group();
  const base = new T.Mesh(new T.CylinderGeometry(7.3, 7.7, .3, 72), new T.MeshStandardMaterial({ color: 0x23262b, metalness: .6, roughness: .5, roughnessMap: TEX.blotch }));
  base.position.y = .15; base.receiveShadow = true; plinth.add(base);
  const pr = new T.Mesh(new T.TorusGeometry(7.32, .05, 8, 96), rail.material); pr.rotation.x = PI / 2; pr.position.y = .3; plinth.add(pr);
  const grid = new T.GridHelper(9, 9, 0xd2ab63, 0xb9bdc4); grid.position.y = .305; grid.material.transparent = true; grid.material.opacity = .32; plinth.add(grid);
  const ar = new T.Shape(); ar.moveTo(-.55, 0); ar.lineTo(.55, 0); ar.lineTo(0, 1.1); ar.closePath();
  const arrow = new T.Mesh(new T.ShapeGeometry(ar), new T.MeshStandardMaterial({ color: 0xd2ab63, metalness: 1, roughness: .35, side: T.DoubleSide }));
  arrow.rotation.x = PI / 2; arrow.position.set(0, .31, 5.2); plinth.add(arrow);
  scene.add(plinth);

  PA = new Particles(2600, true); PS = new Particles(1400, false); scene.add(PS.mesh, PA.mesh);
  addEventListener('resize', resize); resize();
}
let viewShift = 0;   // fraction of the width the scene is pushed right (menu leaves room for the text column)
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  if (viewShift && w > 860) camera.setViewOffset(w, h, -w * viewShift, 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  const s = renderer.domElement.height / (2 * Math.tan(camera.fov * PI / 360));
  PA.mat.uniforms.uScale.value = s; PS.mat.uniforms.uScale.value = s;
}
let _shadowHalf = 0;
function aimSun(focus, half) {
  sun.target.position.copy(focus); sun.position.copy(focus).addScaledVector(SUN_DIR, 90);
  if (Math.abs(half - _shadowHalf) > _shadowHalf * .08) { const c = sun.shadow.camera; c.left = c.bottom = -half; c.right = c.top = half; c.updateProjectionMatrix(); _shadowHalf = half; }
}

// ---------- particles ----------
class Particles {
  constructor(n, additive) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n);
    this.v = new Float32Array(n * 3); this.life = new Float32Array(n); this.max = new Float32Array(n); this.s0 = new Float32Array(n); this.s1 = new Float32Array(n);
    this.a0 = new Float32Array(n); this.g = new Float32Array(n); this.dr = new Float32Array(n); this.smoke = !additive;
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', this.bp = new T.BufferAttribute(this.p, 3).setUsage(T.DynamicDrawUsage));
    geo.setAttribute('aColor', this.bc = new T.BufferAttribute(this.c, 4).setUsage(T.DynamicDrawUsage));
    geo.setAttribute('aSize', this.bs = new T.BufferAttribute(this.s, 1).setUsage(T.DynamicDrawUsage));
    this.mat = new T.ShaderMaterial({
      uniforms: { uScale: { value: 500 } }, transparent: true, depthWrite: false, blending: additive ? T.AdditiveBlending : T.NormalBlending,
      vertexShader: 'attribute vec4 aColor;attribute float aSize;varying vec4 vC;uniform float uScale;void main(){vC=aColor;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=aSize*uScale/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'varying vec4 vC;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.15,d)*vC.a;if(a<.004)discard;gl_FragColor=vec4(vC.rgb,a);}' });
    this.mesh = new T.Points(geo, this.mat); this.mesh.frustumCulled = false; this.mesh.renderOrder = additive ? 11 : 10;
  }
  emit(x, y, z, vx, vy, vz, life, s0, s1, r, g, b, a, grav = 0, drag = 0) {
    const i = this.i; this.i = (i + 1) % this.n; const j = i * 3, k = i * 4;
    this.p[j] = x; this.p[j + 1] = y; this.p[j + 2] = z; this.v[j] = vx; this.v[j + 1] = vy; this.v[j + 2] = vz;
    this.life[i] = this.max[i] = life; this.s0[i] = s0; this.s1[i] = s1; this.c[k] = r; this.c[k + 1] = g; this.c[k + 2] = b; this.a0[i] = a; this.g[i] = grav; this.dr[i] = drag;
  }
  update(dt) {
    const { p, v, c, s, life, max, n } = this;
    for (let i = 0; i < n; i++) {
      if (life[i] <= 0) continue; life[i] -= dt; const j = i * 3;
      if (life[i] <= 0) { s[i] = 0; c[i * 4 + 3] = 0; continue; }
      const k = 1 - life[i] / max[i], dr = Math.max(0, 1 - this.dr[i] * dt);
      v[j] *= dr; v[j + 1] = v[j + 1] * dr + this.g[i] * dt; v[j + 2] *= dr;
      p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt;
      if (p[j + 1] < .05) { p[j + 1] = .05; v[j + 1] *= -.3; }
      s[i] = lerp(this.s0[i], this.s1[i], k);
      c[i * 4 + 3] = this.a0[i] * (this.smoke ? Math.min(1, k * 7) * (1 - k) : (1 - k) * (1 - k));
    }
    this.bp.needsUpdate = this.bc.needsUpdate = this.bs.needsUpdate = true;
  }
}

// ---------- sound (synthesised, no assets) ----------
const UI_SFX = new Set(['place', 'remove', 'deny', 'tick', 'go', 'buy']);
const Sfx = {
  on: true, ctx: null, last: {},
  init() {
    if (this.ctx) return;
    try {
      const C = window.AudioContext || window.webkitAudioContext; this.ctx = new C(); const c = this.ctx, mk = v => { const g = c.createGain(); g.gain.value = v; return g; }, trim = mk(.42);
      this.gMaster = mk(.8); this.gMusic = mk(.5); this.gSfx = mk(.8); this.gUi = mk(.7); this.out = this.gSfx;
      this.gSfx.connect(trim); this.gUi.connect(trim); trim.connect(this.gMaster); this.gMusic.connect(this.gMaster); this.gMaster.connect(c.destination);
      const n = this.ctx.sampleRate, b = this.ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; this.nb = b; applyAudio(); Music.start();
    } catch (e) { this.ctx = null; }
  },
  noise(dur, f0, f1, vol, type = 'lowpass') {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    s.buffer = this.nb; s.loop = true; f.type = type; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(g); g.connect(this.out); s.start(t, Math.random() * .5); s.stop(t + dur);
  },
  tone(dur, f0, f1, vol, type = 'sine') {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime;
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g); g.connect(this.out); o.start(t); o.stop(t + dur);
  },
  play(k, gap = 0) {
    if (!this.on || !this.ctx) return; const now = performance.now(); if (now - (this.last[k] || 0) < gap) return; this.last[k] = now; this.out = UI_SFX.has(k) ? this.gUi : this.gSfx;
    switch (k) {
      case 'shot': this.noise(.07, 2800, 700, .22, 'bandpass'); break;
      case 'cannon': this.noise(.4, 900, 80, .7); this.tone(.3, 130, 40, .5); break;
      case 'thump': this.noise(.25, 500, 90, .4); this.tone(.18, 220, 70, .3); break;
      case 'whoosh': this.noise(.5, 500, 2400, .2, 'bandpass'); break;
      case 'laser': this.tone(.16, 1500, 900, .06, 'sawtooth'); break;
      case 'flame': this.noise(.22, 900, 500, .16, 'bandpass'); break;
      case 'grind': this.noise(.09, 3600, 2200, .14, 'bandpass'); break;
      case 'pop': this.noise(.3, 1200, 120, .45); break;
      case 'boom': this.noise(1.3, 700, 40, 1); this.tone(.8, 90, 28, .8); break;
      case 'shield': this.tone(.14, 900, 1500, .08); break;
      case 'place': this.tone(.07, 520, 820, .14, 'triangle'); break;
      case 'remove': this.tone(.09, 380, 200, .12, 'triangle'); break;
      case 'deny': this.tone(.12, 160, 120, .14, 'square'); break;
      case 'zap': this.noise(.16, 6000, 1500, .5, 'highpass'); this.tone(.14, 1900, 240, .12, 'square'); break;
      case 'well': this.tone(1.6, 70, 34, .6); this.noise(1.4, 200, 1200, .14, 'bandpass'); break;
      case 'buy': this.tone(.12, 660, 660, .16, 'triangle'); this.tone(.3, 990, 1320, .14, 'triangle'); break;
      case 'step': this.tone(.035, 1500 + Math.random() * 1400, 500, .08, 'square'); this.noise(.03, 5000, 2500, .07, 'highpass'); break;
      case 'latch': this.tone(.08, 300, 900, .14, 'triangle'); this.noise(.05, 3000, 900, .2, 'bandpass'); break;
      case 'strain': this.tone(.3, 170 + Math.random() * 30, 270, .06, 'sawtooth'); break;
      case 'snap': this.noise(.25, 4000, 300, .6); this.tone(.2, 900, 80, .2, 'square'); break;
      case 'crash': this.noise(1.6, 900, 50, 1); this.tone(.9, 70, 25, .7); break;
      case 'charge': this.tone(.45, 120, 900, .12, 'sawtooth'); break;
      case 'slam': this.noise(.7, 800, 45, 1); this.tone(.5, 110, 30, .8); break;
      case 'mag': this.tone(.3, 90, 520, .16, 'square'); this.noise(.18, 2500, 600, .25, 'bandpass'); break;
      case 'cut': this.noise(.2, 5200, 3600, .12, 'bandpass'); this.tone(.2, 2300, 2500, .03, 'sawtooth'); break;
      case 'tick': this.tone(.06, 880, 880, .12); break;
      case 'go': this.tone(.5, 660, 1320, .2, 'triangle'); break;
    }
  }
};

// ---------- camera rig ----------
const cam = { tgt: V(0, 3, 0), dist: 20, th: .8, ph: 1.12, gtgt: V(0, 3, 0), gdist: 20, gth: .8, gph: 1.12, zoom: 1, user: 0, shake: 0 };
function cameraTick(dt) {
  const k = damp(5, dt); cam.tgt.lerp(cam.gtgt, k); cam.dist = lerp(cam.dist, cam.gdist * cam.zoom, k); cam.th = lerp(cam.th, cam.gth, damp(9, dt)); cam.ph = lerp(cam.ph, cam.gph, damp(9, dt));
  cam.user = Math.max(0, cam.user - dt); cam.shake = Math.max(0, cam.shake - dt * 1.8);
  const s = Math.sin(cam.ph), q = cam.shake * cam.shake;
  camera.position.set(cam.tgt.x + cam.dist * s * Math.sin(cam.th) + rnd(-1, 1) * q, Math.max(.6, cam.tgt.y + cam.dist * Math.cos(cam.ph) + rnd(-1, 1) * q), cam.tgt.z + cam.dist * s * Math.cos(cam.th) + rnd(-1, 1) * q);
  camera.lookAt(cam.tgt.x, cam.tgt.y + cam.dist * .11, cam.tgt.z);   // aim a little above the subject so the horizon and sky stay in frame
}
