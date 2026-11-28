// Battle: autonomous machines, per-part damage, projectiles, debris and effects.
const Battle = { on: false, robots: [], proj: [], debris: [], scorch: [], wells: [], bolts: [], zones: [], mines: [], pools: [], smokes: [], sentries: [], walls: [], dk: '', chase: null, paid: false, time: 0, count: 0, over: 0, ended: false, shown: false, winner: null, timeout: false, speed: 1, slow: 0, sdt: 0, limit: 150, cardT: 0 };
const _a = V(), _b = V(), _c = V(), _d = V(), _e = V(), _sd = V(), _q = new T.Quaternion(), _q2 = new T.Quaternion(), _rq = new T.Quaternion();

function shieldMat(color) {
  return new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { col: { value: new T.Color(color).lerp(new T.Color(0x9fd8ff), .6) }, a: { value: .3 } },
    vertexShader: 'varying vec3 vN,vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform vec3 col;uniform float a;varying vec3 vN,vV;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),2.4);gl_FragColor=vec4(col,(f*.85+.05)*a);}' });
}
function makeRobot(entry, idx) {
  const D = entry.design, r = { idx, name: D.name, owner: entry.owner, design: D, alive: true, root: new T.Group(), tilt: new T.Group(), parts: [], pos: V(), vel: V(), yaw: 0, dealt: 0, lost: 0,
    shield: 0, shieldMax: 0, shieldCd: 0, shieldFlash: 0, target: null, retarget: 0, orbit: idx % 2 ? 1 : -1, alt: 6 + idx * 1.3, center: V(), throttle: 0, fspeed: 0, push: V(), stun: 0, pilot: !!entry.pilot, local: !!entry.local, human: !!entry.human, keys: entry.keys | 0, pid: entry.pid || null, inp: { f: 0, t: 0, fire: false, u: 0, g: false, a: false, rl: 0, p: false }, grav: 1, jam: 0, over: 0, chill: 0, regen: 0, cloak: 0, pin: 0, scr: 0, beacon: null, wall: null, wallCd: 0, slide: 0, slideYaw: 0, slideAge: 0, slideBox: null, slideSign: 1, noLos: 0, fling: null, air: false, roped: false, tnCd: 0, up: V(0, 1, 0), stepping: 0, maxStep: 1, aiAnchor: null, hex: '#' + new T.Color(D.paint).getHexString() };
  r.root.add(r.tilt);
  for (const p of D.parts) {
    const def = PARTS[p.t], node = makePartNode(p.t, D); node.quaternion.copy(DIR_Q[p.d]); r.tilt.add(node);
    const q = { t: p.t, x: p.x, y: p.y, z: p.z, d: p.d, hp: def.hp, def, node, cd: Math.random() * .6, aimT: 0, aimPart: null, wpos: V(), beam: null, chg: 0, heat: 0, cutOn: null }; r.parts.push(q); if (p.t === 'core') r.core = q;
  }
  r.pivotY = r.core.y; restat(r); r.hp0 = r.stats.hp; r.n0 = r.parts.length; r.shield = r.shieldMax;
  if (!GEO.bubble) GEO.bubble = new T.SphereGeometry(1, 36, 22);
  r.bubble = new T.Mesh(GEO.bubble, shieldMat(D.paint)); r.bubble.visible = false; r.bubble.renderOrder = 9; scene.add(r.bubble, r.root);
  return r;
}
function restat(r) {
  const S = computeStats(r.parts, r.design.doctrine); if (!S) return; r.stats = S;
  const off = -S.low; r.tilt.position.y = off + r.pivotY; r.coreH = off + r.core.y;
  for (const p of r.parts) if (!p.dead) p.node.position.set(p.x, p.y - r.pivotY, p.z);
  r.shieldMax = S.shield; if (r.shield > r.shieldMax) r.shield = r.shieldMax;
}
function robotWorld(r) {
  r.root.position.copy(r.pos); r.root.rotation.y = r.yaw; r.root.updateMatrixWorld(true);
  for (const p of r.parts) if (!p.dead) p.wpos.setFromMatrixPosition(p.node.matrixWorld);
  r.center.copy(r.core.wpos);
}
function battleClear() {
  for (const r of Battle.robots) { scene.remove(r.root, r.bubble); for (const p of r.parts) if (p.beam) scene.remove(p.beam); }
  for (const z of Battle.zones) scene.remove(z.m); Battle.zones = []; for (const m of Battle.mines) scene.remove(m.m); Battle.mines = []; for (const q of Battle.pools) scene.remove(q.m); Battle.pools = []; for (const q of Battle.sentries) scene.remove(q.n); Battle.sentries = []; Battle.smokes = []; Battle.walls = []; Battle.dk = '';
  for (const g of Battle.wells) scene.remove(g.m); for (const b of Battle.bolts) { scene.remove(b.m); b.m.geometry.dispose(); } Battle.wells = []; Battle.bolts = []; Battle.chase = null;
  for (const p of Battle.proj) scene.remove(p.m); for (const d of Battle.debris) scene.remove(d.n); for (const s of Battle.scorch) scene.remove(s);
  Battle.robots = []; Battle.proj = []; Battle.debris = []; Battle.scorch = []; Battle.on = false; flash.intensity = 0; $('#count').textContent = '';
}
function battleStart(entries) {
  battleClear(); buildArena(Game.arenaNow || 'ground'); Object.assign(Battle, { on: true, time: 0, count: 3.6, over: 0, ended: false, shown: false, winner: null, timeout: false, slow: 0, cardT: 0, paid: false }); Net.ev = []; Net.cpT = 0; Net.lastIn = '';
  const n = entries.length;
  entries.forEach((e, i) => {
    const r = makeRobot(e, i), a = i / n * 2 * PI + PI / 2; r.pos.set(Math.cos(a) * 17, 0, Math.sin(a) * 17); r.yaw = Math.atan2(-r.pos.x, -r.pos.z);
    if (World.kind === 'foundry' && !r.pilot) r.alt += 5;   // AI flyers cruise above the rooftops
    robotWorld(r); Battle.robots.push(r);
  });
  $('#cards').innerHTML = Battle.robots.map(r => `<div class="rc glass" id="rc${r.idx}"><div class="rc-top"><i class="dot" style="background:${r.hex}"></i><b>${esc(r.name)}</b><small>${esc(r.owner)}</small></div>
    <div class="lbl"><span>Core</span><span class="num c">100%</span></div><div class="bar"><i class="cb" style="background:${r.hex};width:100%"></i></div>
    <div class="lbl" style="margin-top:6px"><span>Hull</span><span class="num h">100%</span></div><div class="bar hull"><i class="hb" style="width:100%"></i></div></div>`).join('');
  for (const r of Battle.robots) r.card = $('#rc' + r.idx);
}
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- effects ----------
function fxExplosion(p, s, quiet) {
  const n = Math.round(8 * s + 5), q = Math.sqrt(s);
  for (let i = 0; i < n; i++) { const a = rnd(2 * PI), sp = rnd(1, 4) * s; PA.emit(p.x + rnd(-.3, .3) * s, p.y + rnd(-.2, .4) * s, p.z + rnd(-.3, .3) * s, Math.cos(a) * sp, rnd(-.3, 1) * sp + 1, Math.sin(a) * sp, .25 + rnd(.4), 1.3 * s, 3.4 * s, 1, .5 + rnd(.3), .14, .85, 2, 2); }
  for (let i = 0; i < n * 1.6; i++) { const a = rnd(2 * PI), sp = rnd(4, 13) * q; PA.emit(p.x, p.y, p.z, Math.cos(a) * sp, rnd(2, 11) * q, Math.sin(a) * sp, .4 + rnd(.7), .24, .04, 1, .82, .45, 1, -20, .4); }
  for (let i = 0; i < n * .7; i++) { const a = rnd(2 * PI), sp = rnd(.5, 2) * s; PS.emit(p.x + rnd(-.4, .4) * s, p.y + rnd(.2, .8) * s, p.z + rnd(-.4, .4) * s, Math.cos(a) * sp, rnd(1, 3), Math.sin(a) * sp, 1.4 + rnd(1.6), 1.6 * s, 5 * s, .1, .1, .11, .5, .8, 1); }
  if (!quiet) { flash.position.set(p.x, p.y + 1, p.z); flash.intensity = Math.max(flash.intensity, 90 * s * s); cam.shake = Math.max(cam.shake, Math.min(1.1, s * .28)); if (p.y < 2.5 && s > .6) addScorch(p, s * 1.3); }
}
function fxSparks(p, n, r = 1, g = .8, b = .4) { for (let i = 0; i < n; i++) { const a = rnd(2 * PI), sp = rnd(3, 9); PA.emit(p.x, p.y, p.z, Math.cos(a) * sp, rnd(1, 7), Math.sin(a) * sp, .2 + rnd(.35), .17, .03, r, g, b, 1, -18, .5); } }
function fxMuzzle(p, d, s) {
  for (let i = 0; i < 3; i++) { const k = rnd(3, 9) * s; PA.emit(p.x, p.y, p.z, d.x * k + rnd(-1, 1), d.y * k + rnd(-1, 1), d.z * k + rnd(-1, 1), .06 + rnd(.07), .9 * s, .3 * s, 1, .8, .45, .9); }
  PS.emit(p.x, p.y, p.z, d.x * 2, d.y * 2 + .6, d.z * 2, .6 + rnd(.5), .5 * s, 1.6 * s, .2, .2, .2, .3, .5, 1.5);
}
function addScorch(p, rad) {
  if (!GEO.disc) { GEO.disc = new T.CircleGeometry(1, 24); MAT.scorch = new T.MeshBasicMaterial({ map: TEX.soft, color: 0x060606, transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }
  const m = new T.Mesh(GEO.disc, MAT.scorch); m.rotation.x = -PI / 2; m.position.set(p.x, .025 + Battle.scorch.length * .001, p.z); m.scale.setScalar(rad); scene.add(m); Battle.scorch.push(m);
  if (Battle.scorch.length > 40) scene.remove(Battle.scorch.shift());
}
function showBeam(p, a, b, r) {
  if (!p.beam) {
    if (!GEO.beam) { GEO.beam = new T.CylinderGeometry(.045, .045, 1, 6).rotateX(PI / 2).translate(0, 0, .5); MAT.beamCore = new T.MeshBasicMaterial({ color: new T.Color().setRGB(4, 3.4, 3) }); }
    const g = new T.Group(), halo = new T.Mesh(GEO.beam, new T.MeshBasicMaterial({ color: new T.Color(r.design.paint).lerp(new T.Color(0xff5030), .5), transparent: true, opacity: .45, blending: T.AdditiveBlending, depthWrite: false }));
    halo.scale.set(3.4, 3.4, 1); g.add(new T.Mesh(GEO.beam, MAT.beamCore), halo); scene.add(g); p.beam = g;
  }
  _e.subVectors(b, a); const L = _e.length() || .01, k = 1 + Math.random() * .35;
  p.beam.visible = true; p.beam.position.copy(a); p.beam.quaternion.setFromUnitVectors(ZV, _e.divideScalar(L)); p.beam.scale.set(k, k, L);
}

// ---------- damage ----------
function hurt(r, p, dmg, dir, by) {
  if (Net.role === 'client' || !r.alive || p.dead || !(dmg > 0)) return; dmg = scaleDamage(r, p, dmg, by); p.hp -= dmg; if (by && by !== r) by.dealt += dmg;
  if (p.hp <= 0) { breakPart(r, p, dir, true); settle(r); }
}
function shieldHit(r, dmg, pt) {
  if (Net.role === 'client') { r.shieldFlash = 1; return; }
  r.shield -= dmg; r.shieldCd = Math.max(1, 4 - r.stats.x.shDelay); r.shieldFlash = 1; Sfx.play('shield', 90); if (Math.random() < .5) fxSparks(pt, 2, .5, .8, 1);
  if (r.shield <= 0) { r.shield = 0; fxSparks(r.center, 26, .5, .8, 1); Sfx.play('pop', 100); }
}
function breakPart(r, p, dir, boom, kick = 0) {
  if (Net.role === 'host' && !Net.mute) Net.ev.push(['b', r.idx, r.parts.indexOf(p), boom ? 1 : 0]);
  p.dead = true; r.lost++; const n = p.node; scene.attach(n);
  if (n.userData.flame) n.userData.flame.visible = false; if (n.userData.blur) n.userData.blur.visible = false; if (p.beam) { scene.remove(p.beam); p.beam = null; }
  const v = r.vel.clone().add(V(rnd(-3, 3), rnd(3, 8), rnd(-3, 3))); if (dir) v.addScaledVector(dir, 4);
  if (kick) { _e.subVectors(p.wpos, r.center); if (_e.lengthSq() < .01) _e.set(rnd(-1, 1), 1, rnd(-1, 1)); v.addScaledVector(_e.normalize(), kick); v.y += kick * .5; }
  Battle.debris.push({ n, v, w: V(rnd(-6, 6), rnd(-6, 6), rnd(-6, 6)), life: 7 + rnd(4), rest: false, smoke: 1.5 + rnd(2) });
  if (Battle.debris.length > 230) { const d = Battle.debris.shift(); scene.remove(d.n); }
  if (boom) { fxExplosion(p.wpos, .75); Sfx.play('pop', 70); }
  if (boom && p.def.boom && Net.role !== 'client') { const k = Battle.dk; Battle.dk = 'bomb'; blast(p.wpos.clone(), p.def.boom[0], p.def.boom[1], null, null, null); Battle.dk = k; }   // volatile parts go up, and take neighbours with them
}
function settle(r) {
  if (!r.alive) return; if (r.core.dead) { destroyRobot(r); return; }
  const map = new Map(); for (const p of r.parts) if (!p.dead) map.set(cellKey(p.x, p.y, p.z), p);
  const seen = new Set([r.core]), st = [r.core];
  while (st.length) { const p = st.pop(); for (const v of DIRS) { const q = map.get(cellKey(p.x + v.x, p.y + v.y, p.z + v.z)); if (q && !seen.has(q)) { seen.add(q); st.push(q); } } }
  for (const p of r.parts) if (!p.dead && !seen.has(p)) breakPart(r, p, null, false);
  restat(r);
}
function destroyRobot(r) {
  r.alive = false; const c = r.center.clone();
  Net.mute = true; for (const p of r.parts) if (!p.dead) breakPart(r, p, null, false, rnd(6, 15)); Net.mute = false;
  if (Net.role === 'host') Net.ev.push(['d', r.idx]); Music.duck();
  r.bubble.visible = false; fxExplosion(c, 3.4); fxExplosion(V(c.x + rnd(-1, 1), c.y + 1, c.z + rnd(-1, 1)), 2); Sfx.play('boom'); Battle.slow = 1.3; cam.shake = 1.2;
}

// ---------- queries ----------
function segSphere(a, d, len2, c, rad) {
  const fx = a.x - c.x, fy = a.y - c.y, fz = a.z - c.z, B = fx * d.x + fy * d.y + fz * d.z, C = fx * fx + fy * fy + fz * fz - rad * rad;
  if (C <= 0) return 0; if (B > 0) return -1; const disc = B * B - len2 * C; if (disc < 0) return -1; const t = (-B - Math.sqrt(disc)) / len2; return t <= 1 ? t : -1;
}
function segHit(owner, a, b) {
  _sd.subVectors(b, a); const l2 = _sd.lengthSq() || 1e-9; let best = null, bt = 2;
  for (const r of Battle.robots) {
    if (r === owner || !r.alive) continue; const sr = r.stats.radius + .6; if (segSphere(a, _sd, l2, r.center, sr + .2) < 0) continue;
    if (r.shield > 0 && a.distanceTo(r.center) > sr) { const t = segSphere(a, _sd, l2, r.center, sr); if (t >= 0 && t < bt) { bt = t; best = { robot: r, shield: true }; } continue; }
    for (const p of r.parts) { if (p.dead) continue; const t = segSphere(a, _sd, l2, p.wpos, .62); if (t >= 0 && t < bt) { bt = t; best = { robot: r, part: p }; } }
  }
  if (best) { best.point = a.clone().addScaledVector(_sd, bt); best.t = bt; } return best;
}
function partNear(owner, pt, rad) {
  let best = null, bd = rad;
  for (const r of Battle.robots) {
    if (r === owner || !r.alive || r.center.distanceTo(pt) > r.stats.radius + rad + .3) continue;
    for (const q of r.parts) { if (q.dead) continue; const d = q.wpos.distanceTo(pt); if (d < bd) { bd = d; best = { robot: r, part: q }; } }
  }
  return best;
}
function pickAlive(r) { const l = r.parts.filter(p => !p.dead); return l.length ? pick(l) : r.core; }

// ---------- machine brain and motion ----------
function robotStep(r, dt) {
  const S = r.stats, P = r.pilot ? r.inp : null;
  if (r.stun > 0) r.stun -= dt; if (r.jam > 0) r.jam -= dt;
  const stag = r.stun > 0 ? .4 : 1, sp = S.speed * stag * (1 - .7 * r.chill) * (r.over > 0 ? 1.6 : 1) * (r.pin > 0 ? 0 : 1) * (S.x.berserk && r.core.hp < r.core.def.hp * .35 ? 1.25 : 1), tn = S.turn * stag * (1 - .5 * r.chill);
  r.push.multiplyScalar(Math.exp(-3 * dt)); r.retarget -= dt; r.wallCd -= dt; if ((r.slideAge += dt) > 2.5) r.slideBox = null;
  if (!r.target || !r.target.alive || r.retarget <= 0) {
    let best = null, bd = 1e9; const hx = Math.sin(r.yaw), hz = Math.cos(r.yaw);
    for (const o of Battle.robots) if (o !== r && o.alive) {
      let d = o.pos.distanceTo(r.pos) * (o === r.target ? .75 : 1);
      if (P) { const dx = o.pos.x - r.pos.x, dz = o.pos.z - r.pos.z; d *= 1.6 - (dx * hx + dz * hz) / (Math.hypot(dx, dz) || 1); }
      if (d < bd) { bd = d; best = o; }
    }
    r.target = best; r.retarget = P ? .5 : 2;
  }
  const t = r.target;
  if (!P) aiLimbs(r, t);
  if (r.wall && wallStep(r, dt, P, sp, t)) return;
  let wx = 0, wz = 0, throttle = 0;
  if (P) {
    // Direct control: the pilot steers and throttles; weapons still track on their own mounts.
    r.yaw += P.t * Math.min(tn, 1.9) * dt; throttle = P.f; wx = Math.sin(r.yaw) * P.f * sp; wz = Math.cos(r.yaw) * P.f * sp;
    if (S.mode === 'fly') r.alt = clamp(r.alt + P.u * 7 * dt, 1.2, 26);
  } else {
    let wantYaw = r.yaw; const ax = Math.sin(r.yaw), az = Math.cos(r.yaw);
    if (t) {
      const dx = t.center.x - r.center.x, dz = t.center.z - r.center.z, dist = Math.hypot(dx, dz) || .001, bearing = Math.atan2(dx, dz), inR = S.maxRange > 0 && dist <= S.maxRange * 1.02;
      wantYaw = bearing - (inR ? S.wYaw : 0);
      const pref = r.noLos > 1 ? 0 : (S.mode === 'fly' && S.pref > 0) ? Math.max(S.pref, 11) : S.pref;   // nothing to shoot at from here: close in and get round the cover
      if (S.mode === 'ground' || S.mode === 'static') {
        const al = Math.max(0, Math.cos(angDiff(r.yaw, bearing)));
        if (pref === 0 || r.aiAnchor) throttle = Math.max(.3, al);
        else if (inR && Math.abs(S.wYaw) > .6) throttle = .7;
        else if (dist > pref + 1.5) throttle = al; else if (dist < pref - 3) throttle = -.7 * al;
        if (r.slide > 0) { r.slide -= dt; wantYaw = r.slideYaw; throttle = Math.max(0, Math.cos(angDiff(r.yaw, wantYaw))); }   // feeling its way round a building
        wx = ax * throttle * sp; wz = az * throttle * sp;
      } else {
        const rx = dx / dist, rz = dz / dist, k = pref === 0 ? 1 : clamp((dist - pref) / 4, -1, 1), o = pref > 0 ? .55 * r.orbit : 0;
        wx = rx * k - rz * o; wz = rz * k + rx * o; const l = Math.hypot(wx, wz); if (l > 1) { wx /= l; wz /= l; }
        throttle = Math.min(1, l); wx *= sp; wz *= sp;
      }
    }
    r.yaw += clamp(angDiff(r.yaw, wantYaw), -tn * dt, tn * dt);
  }
  wx += r.push.x * S.x.gripK; wz += r.push.z * S.x.gripK;
  const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw), grounded = S.mode === 'ground' || S.mode === 'static', y0 = r.pos.y, fl = floorAt(r.pos.x, r.pos.z, y0);
  r.air = grounded && y0 > fl + .05;
  let vy = r.vel.y;
  if (S.mode === 'fly') { const altT = Math.max(fl + 1.2, P || !t || S.pref !== 0 ? r.alt : Math.max(.4, t.center.y + .2 - r.coreH)); vy = lerp(vy, clamp((altT - r.pos.y) * 1.6, -7, 2 + 6 * (S.lift / S.mass - 1)) + r.push.y, damp(3, dt)); }
  else if (S.mode === 'hover') { const altT = fl + .7 + Math.sin(Battle.time * 2 + r.idx) * .12; vy = lerp(vy, clamp((altT - r.pos.y) * 4, -8, 4), damp(5, dt)); }
  else vy -= 28 * dt * r.grav;
  if (!r.air) { const k = damp(S.mode === 'ground' ? S.accel * 1.6 : S.accel, dt); r.vel.x = lerp(r.vel.x, wx, k); r.vel.z = lerp(r.vel.z, wz, k); }
  else if (P && r.roped) { r.vel.x += fx * P.f * 10 * dt; r.vel.z += fz * P.f * 10 * dt; }   // pump the swing
  if (r.fling) { if (!r.air) r.fling = null; else if (r.pos.y >= r.fling.y) { r.vel.x = r.fling.x; r.vel.z = r.fling.z; r.fling = null; } }
  r.roped = false; r.vel.y = vy; r.pos.addScaledVector(r.vel, dt);
  const f2 = floorAt(r.pos.x, r.pos.z, y0);
  if (r.pos.y <= f2) {
    r.pos.y = f2;
    if (r.vel.y < -9) {
      const dm = (-r.vel.y - 9) * 11 * S.x.fallK, hard = -r.vel.y; r.vel.y = 0; cam.shake = Math.max(cam.shake, .5); Sfx.play('thump'); for (let i = 0; i < 8; i++) PS.emit(r.pos.x + rnd(-2, 2), f2 + .3, r.pos.z + rnd(-2, 2), rnd(-3, 3), rnd(.5, 2), rnd(-3, 3), 1 + rnd(1), 1, 3.5, .32, .3, .27, .4, .3, 1.5);
      if (f2 > 0) for (const b of World.boxes) if (b.hp && !b.dead && b.y1 === f2 && r.pos.x > b.x0 && r.pos.x < b.x1 && r.pos.z > b.z0 && r.pos.z < b.z1) hurtBox(b, S.mass * hard * 2.5);
      if (!S.climb) for (const p of r.parts.filter(p => !p.dead).sort((a, b) => a.y - b.y).slice(0, 4)) hurt(r, p, dm, null, null);   // legs soak up a fall
    } else if (r.vel.y < 0) r.vel.y = 0;
  }
  if (World.boxes.length) {
    const hit = worldCollide(r.pos, clamp(S.radius * .65, 1.1, 2.8), 2.6);
    if (hit) {
      const vn = -(r.vel.x * hit.nx + r.vel.z * hit.nz); if (vn > 0) { if (hit.b.hp && vn > 8) hurtBox(hit.b, S.mass * vn * 3); r.vel.x += hit.nx * vn; r.vel.z += hit.nz * vn; }
      const into = -(fx * hit.nx + fz * hit.nz), tall = r.pos.y < hit.b.y1 - 1;
      if (S.climb && tall && !r.air && r.wallCd <= 0 && (P ? P.f > .2 && into > .35 : t && t.pos.y > r.pos.y + 3)) r.wall = hit;
      else if (!P && t && grounded) {
        // pick a way round once and keep to it, so the machine circles the building instead of dithering
        if (r.slideBox !== hit.b) { const dot = -hit.nz * (t.pos.x - r.pos.x) + hit.nx * (t.pos.z - r.pos.z); r.slideSign = (Math.abs(dot) < 1.5 ? r.orbit : dot) < 0 ? -1 : 1; r.slideBox = hit.b; }
        r.slideAge = 0; r.slide = .7; r.slideYaw = Math.atan2(-hit.nz * r.slideSign + hit.nx * .25, hit.nx * r.slideSign + hit.nz * .25);
      }
    }
  }
  const rr = Math.hypot(r.pos.x, r.pos.z), lim = RA - 1 - Math.min(S.radius, 4); if (rr > lim) { r.pos.x *= lim / rr; r.pos.z *= lim / rr; }
  r.throttle = throttle; r.fspeed = r.vel.x * fx + r.vel.z * fz;
  const fly = !grounded, lat = r.vel.x * fz - r.vel.z * fx;
  r.tilt.rotation.x = lerp(r.tilt.rotation.x, fly ? clamp(r.fspeed * .028, -.3, .3) : 0, damp(4, dt));
  r.tilt.rotation.z = lerp(r.tilt.rotation.z, fly ? clamp(-lat * .028, -.3, .3) : 0, damp(4, dt));
}
function robotAnim(r, dt) {
  limbAnim(r, dt);
  const air = r.stats.mode === 'fly' || r.pos.y > .4;
  for (const p of r.parts) {
    if (p.dead) continue; const u = p.node.userData;
    if (u.spin) { const w = p.def.drive ? r.fspeed / .72 * DIRS[p.d].x : p.def.pull ? (air ? 44 : 9) : 34; u.spin.rotation[p.def.spinAxis || 'z'] += w * dt; }
    if (u.blur) u.blur.visible = air;
    if (u.flame) { const on = r.throttle > .15 || r.stats.mode === 'fly'; u.flame.visible = on; if (on) { const k = u.flame.userData.k || 1; u.flame.scale.set(k, k, k * (.45 + Math.random() * .5 + r.throttle * .4)); } }
  }
  if (r.core.hp < r.core.def.hp * .5 && Math.random() < dt * 9) PS.emit(r.center.x, r.center.y + .4, r.center.z, rnd(-.5, .5), rnd(1.5, 3), rnd(-.5, .5), 1.2 + rnd(1.2), .7, 2.6, .09, .09, .1, .5, .6, .6);
  r.shieldCd -= dt; if (r.shieldMax > 0 && r.shieldCd <= 0 && r.shield < r.shieldMax) r.shield = Math.min(r.shieldMax, r.shield + (60 + r.stats.x.shRegen) * dt);
  r.shieldFlash = Math.max(0, r.shieldFlash - dt * 3); const b = r.bubble; b.visible = r.shield > 0;
  if (b.visible) { b.position.copy(r.center); b.scale.setScalar(r.stats.radius + .6); b.material.uniforms.a.value = .28 + r.shieldFlash * 1.2; }
}
function collisions() {
  const R = Battle.robots;
  for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
    const a = R[i], b = R[j]; if (!a.alive || !b.alive || a.center.distanceTo(b.center) > a.stats.radius + b.stats.radius) continue;
    let bd = 1.04, pa = null, pb = null;
    for (const p of a.parts) { if (p.dead) continue; for (const q of b.parts) { if (q.dead) continue; const d = p.wpos.distanceToSquared(q.wpos); if (d < bd) { bd = d; pa = p; pb = q; } } }
    if (!pa) continue;
    const fa = a.stats.mode === 'fly', fb = b.stats.mode === 'fly', n = V().subVectors(pb.wpos, pa.wpos); if (!fa && !fb) n.y = 0;
    if (n.lengthSq() < 1e-5) n.set(b.pos.x - a.pos.x, 0, b.pos.z - a.pos.z); if (n.lengthSq() < 1e-5) n.set(1, 0, 0); n.normalize();
    const pen = 1.02 - Math.sqrt(bd), ma = a.stats.mass, mb = b.stats.mass, M = ma + mb, ay = a.pos.y, by = b.pos.y;
    a.pos.addScaledVector(n, -pen * mb / M); b.pos.addScaledVector(n, pen * ma / M); if (!fa) a.pos.y = ay; if (!fb) b.pos.y = by;
    const vc = V().subVectors(a.vel, b.vel).dot(n);
    if (vc > 0) {
      a.vel.addScaledVector(n, -vc * mb / M * 1.3); b.vel.addScaledVector(n, vc * ma / M * 1.3);
      if (vc > 5) { const dm = (vc - 5) * 12; fxSparks(pa.wpos, 6); Sfx.play('thump', 150); cam.shake = Math.max(cam.shake, .35); hurt(b, pb, dm * 2 * ma / M, n, a); if (a.alive) hurt(a, pa, dm * 2 * mb / M, null, b); }
    }
  }
}

// ---------- weapons ----------
const LOS_KIND = { bullet: 1, shell: 1, beam: 1, flame: 1, arc: 1, cut: 1, rail: 1, cryo: 1 }, FREE_FIRE = { bullet: 1, shell: 1, beam: 1, flame: 1, cut: 1, piston: 1, emp: 1, mine: 1, rail: 1, blink: 1, repulse: 1, overdrive: 1, repair: 1, cryo: 1, jump: 1, dash: 1, cloak: 1, jam: 1, smoke: 1, recall: 1, sentry: 1, wall: 1 };
function fireWeapons(r, dt) {
  r.tilt.getWorldQuaternion(_rq); const trigger = r.pilot ? r.inp.fire : true; let sawClear = false, sawBlocked = false; const X = r.stats.x, rate = (r.over > 0 ? 1.5 : 1) * (1 - .4 * r.chill) * X.rate * (X.berserk && r.core.hp < r.core.def.hp * .35 ? 1.4 : 1);
  for (const p of r.parts) {
    if (p.dead) continue; const w = p.def.w; if (!w) continue; if (p.beam) p.beam.visible = false; Battle.dk = w.cls || w.kind;
    const t = r.target && r.target.alive && canSee(r, r.target, p.wpos) ? r.target : null, fw = _a.copy(DIRS[p.d]).applyQuaternion(_rq), u = p.node.userData;
    if (p.chg > 0) {   // a piston winding up: sparks gather at the ram, then it fires whether or not the trigger is still held
      p.chg -= dt; if (w.kind === 'rail' && p.aimDir) { showBeam(p, p.wpos, _b.copy(p.wpos).addScaledVector(p.aimDir, w.range), r); p.beam.scale.x = p.beam.scale.y = .22; }   // the sight line you can see coming
      PA.emit(p.wpos.x + rnd(-1, 1), p.wpos.y + rnd(-1, 1), p.wpos.z + rnd(-1, 1), 0, 0, 0, .12, .5, .1, 1, .8, .4, .9);
      if (p.chg <= 0) { p.cd = 1 / w.rof; (CHARGED[w.kind] || pistonFire)(r, p, fw.clone()); } continue;
    }
    if (w.kind === 'melee' || w.kind === 'ram') {
      const melee = w.kind === 'melee', h = partNear(r, _b.copy(p.wpos).addScaledVector(fw, w.reach || (melee ? .8 : .85)), w.rad || (melee ? 1 : .9));
      if (h) { let dm = w.dps; if (!melee) dm += (w.ramK || 15) * _c.subVectors(r.vel, h.robot.vel).length(); if (Math.random() < dt * 28) fxSparks(h.part.wpos, 3); Sfx.play('grind', 75); hurt(h.robot, h.part, dm * dt, fw, r); }
      continue;
    }
    if (r.jam > 0) { if (Math.random() < dt * 5) fxSparks(p.wpos, 1, .6, .8, 1); continue; }   // jammed by an EMP
    p.cd -= dt * rate; let aimed = false, onTarget = false;
    if (t) {
      p.aimT -= dt; if (!p.aimPart || p.aimPart.dead || p.aimT <= 0) { p.aimT = 2 + Math.random() * 2; p.aimPart = w.kind === 'cut' ? pickLimb(t) : Math.random() < .35 ? t.core : pickAlive(t); if (w.kind === 'cut') p.aimT = 6; }
      const tp = _c.copy(p.aimPart.wpos); let dist = tp.distanceTo(p.wpos);
      if (w.speed && w.kind !== 'missile') { tp.addScaledVector(t.vel, dist / w.speed); dist = tp.distanceTo(p.wpos); }
      const dir = _d.subVectors(tp, p.wpos).divideScalar(dist || 1), inCone = fw.dot(dir) >= Math.cos(Math.min(180, w.cone + X.cone) * PI / 180) - 1e-6, inRange = dist <= w.range * X.rangeK && dist >= (w.minRange || 0);
      if (inCone && u.aim) { aimed = true; _q.copy(_rq).multiply(DIR_Q[p.d]).invert(); _e.copy(dir).applyQuaternion(_q); _q2.setFromUnitVectors(ZV, _e); u.aim.quaternion.slerp(_q2, damp(12, dt)); }
      if (inCone && inRange) { onTarget = true; const los = r.pilot || !World.boxes.length || !LOS_KIND[w.kind] ? null : worldRay(p.wpos, tp); if (los && !los.b.hp) sawBlocked = true; else sawClear = true; if ((w.auto || (w.power ? (r.pilot ? r.inp.p : !w.noai) : trigger)) && (!los || los.b.hp)) shoot(r, p, w, t, V().copy(p.wpos).addScaledVector(dir, p.def.muzzle || .8), dir.clone(), fw.clone(), dist, dt); }
    }
    // A pilot holding the trigger fires straight ahead even with nothing in the arc: that is how a rear-facing flame jet becomes a booster.
    if (!onTarget && r.pilot && (w.power ? r.inp.p : r.inp.fire) && FREE_FIRE[w.kind]) { const f = fw.clone(); shoot(r, p, w, null, V().copy(p.wpos).addScaledVector(f, p.def.muzzle || .8), f, f, w.range, dt); }
    if (!aimed && u.aim) u.aim.quaternion.slerp(QI, damp(3, dt));
  }
  Battle.dk = '';
  r.noLos = sawClear ? 0 : sawBlocked ? r.noLos + dt : Math.max(0, r.noLos - dt * .5);
}
function shoot(r, p, w, t, mz, dir, fw, dist, dt) {
  const reload = () => { p.cd = (1 / w.rof) * (.88 + Math.random() * .24) * (w.power ? r.stats.x.cdK : 1); };
  switch (w.kind) {
    case 'bullet': case 'shell': {
      if (p.cd > 0) return; reload();
      const sp = w.spread * r.stats.x.spreadK * (r.scr > 0 ? 3 : 1);
      for (let i = 0; i < (w.pellets || 1); i++) addProj(w.kind, r, mz, V(dir.x + rnd(-1, 1) * sp, dir.y + rnd(-1, 1) * sp, dir.z + rnd(-1, 1) * sp).normalize().multiplyScalar(w.speed), w);
      if (w.kind === 'shell') { fxMuzzle(mz, dir, 1.8); Sfx.play('cannon', 60); r.push.addScaledVector(dir, -Math.min(6, 30 / r.stats.mass)); cam.shake = Math.max(cam.shake, .28); }
      else { fxMuzzle(mz, dir, .55); Sfx.play('shot', 45); }
      break;
    }
    case 'bomb': case 'napalm': {
      if (p.cd > 0 || t.center.y > 3.2) return; reload();
      const tt = clamp(dist / 17, 1, 2.6), start = V(p.wpos.x, p.wpos.y + .6, p.wpos.z), v = V().copy(t.center).addScaledVector(t.vel, tt * .85); v.y = Math.max(.4, t.center.y);
      v.sub(start).divideScalar(tt); v.y += 11 * tt; addProj('bomb', r, start, v, w); fxMuzzle(start, V(0, 1, 0), 1.3);   // napalm flies the same arc and leaves a pool where it lands Sfx.play('thump', 60);
      break;
    }
    case 'missile': {
      if (p.cd > 0) return; reload();
      const start = V().copy(p.wpos).addScaledVector(fw, .5); start.y += .3;
      const pr = addProj('missile', r, start, V(fw.x * .6, .8, fw.z * .6).normalize().multiplyScalar(9), w); pr.target = t; Sfx.play('whoosh', 90);
      break;
    }
    case 'beam': {
      const end = V().copy(mz).addScaledVector(dir, w.range); let h = segHit(r, mz, end); const wh = World.boxes.length ? worldRay(mz, end) : null;
      if (wh && (!h || wh.t < h.t)) { end.copy(wh.point); hurtBox(wh.b, w.dps * dt); h = null; if (Math.random() < dt * 40) fxSparks(end, 2); }
      if (h) { end.copy(h.point); if (Math.random() < dt * 40) fxSparks(end, 2); }
      showBeam(p, mz, end, r); Sfx.play('laser', 130);
      if (h) { if (h.shield) shieldHit(h.robot, w.dps * dt, end); else hurt(h.robot, h.part, w.dps * dt, dir, r); }
      break;
    }
    case 'flame': {
      for (let i = 0; i < 2; i++) { const sp = 13 + rnd(4); PA.emit(mz.x, mz.y, mz.z, dir.x * sp + rnd(-1.6, 1.6) + r.vel.x, dir.y * sp + rnd(-1.6, 1.6), dir.z * sp + rnd(-1.6, 1.6) + r.vel.z, w.range / 14 * (.8 + rnd(.4)), .35, 2, 1, .5 + rnd(.3), .12, .8, 3, .8); }
      Sfx.play('flame', 160);
      // The jet kicks back along its own axis, so where it is mounted decides where it shoves the machine.
      r.push.x -= fw.x * w.kick * 10 / r.stats.mass * dt; r.push.z -= fw.z * w.kick * 10 / r.stats.mass * dt; if (r.stats.mode === 'fly') r.push.y -= fw.y * w.kick * 6 / r.stats.mass * dt;
      if (!t) break;
      const sr = t.stats.radius + .6, dc = mz.distanceTo(t.center);
      if (t.shield > 0 && dc > sr) { if (dc - sr < w.range) shieldHit(t, w.dps * dt * .6, V().copy(mz).addScaledVector(dir, dc - sr)); break; }
      const cosC = Math.cos(w.cone * .6 * PI / 180), cand = [];
      for (const q of t.parts) { if (q.dead) continue; const dx = q.wpos.x - mz.x, dy = q.wpos.y - mz.y, dz = q.wpos.z - mz.z, d = Math.hypot(dx, dy, dz); if (d < w.range && (dx * dir.x + dy * dir.y + dz * dir.z) / (d || 1) > cosC) cand.push([d, q]); }
      cand.sort((x, y) => x[0] - y[0]); for (const c of cand.slice(0, 3)) hurt(t, c[1], w.dps * dt * .5, dir, r);
      break;
    }
    case 'arc': {
      // Lightning: strikes the aimed part, then jumps to the nearest parts within reach. Shields do not stop it.
      if (p.cd > 0 || !p.aimPart || p.aimPart.dead) return; reload();
      const hit = [p.aimPart], pts = [mz.clone(), p.aimPart.wpos.clone()];
      for (let n = 0; n < w.chain; n++) {
        const last = hit[hit.length - 1]; let best = null, bd = 3.2;
        for (const o of Battle.robots) { if (o === r || !o.alive) continue; for (const q of o.parts) { if (q.dead || hit.includes(q)) continue; const d = q.wpos.distanceTo(last.wpos); if (d < bd) { bd = d; best = q; } } }
        if (!best) break; hit.push(best); pts.push(best.wpos.clone());
      }
      fxBolt(pts); Sfx.play('zap', 60); t.stun = Math.max(t.stun, w.stun);
      hit.forEach((q, i) => { const o = Battle.robots.find(o => o.parts.includes(q)); if (o) hurt(o, q, w.dmg * (i ? .6 : 1), dir, r); });
      break;
    }
    case 'piston': case 'emp': case 'rail': case 'blink': { if (p.cd > 0 || p.chg > 0) return; p.chg = w.charge || .45; p.aimDir = dir.clone(); Sfx.play('charge', 100); break; }
    case 'mine': { if (p.cd > 0) return; reload(); addMine(r, p); break; }
    case 'cut': { cutFire(r, p, w, mz, dir, dt); break; }
    case 'mag': { if (p.cd > 0 || !t) return; reload(); magFire(r, p, w, t); break; }
    case 'flip': {
      if (p.cd > 0 || !t || t.stats.mode === 'hover') return; reload();
      const start = V(p.wpos.x, p.wpos.y + .8, p.wpos.z), dest = V(t.pos.x, floorAt(t.pos.x, t.pos.z, t.pos.y + 1) + 1, t.pos.z);
      const pr = addProj('well', r, start, V().subVectors(dest, start).setLength(18), w); pr.dest = dest; Sfx.play('whoosh', 90);
      break;
    }
    case 'tesla': { if (p.cd > 0) return; const h = partNear(r, p.wpos, w.range); if (!h) return; reload(); fxBolt([p.wpos.clone(), h.part.wpos.clone()]); Sfx.play('zap', 120); hurt(h.robot, h.part, w.dmg, dir, r); break; }
    case 'repulse': { if (p.cd > 0) return; reload(); repulseFire(r, p, w); break; }
    case 'overdrive': { if (p.cd > 0 || r.over > 0) return; reload(); r.over = 4; Sfx.play('charge', 100); break; }
    case 'repair': { if (p.cd > 0 || r.regen > 0 || (!r.pilot && hullFrac(r) > .75)) return; reload(); r.regen = 4; Sfx.play('buy', 100); break; }
    case 'cryo': { cryoFire(r, p, w, t, mz, dir, dt); break; }
    case 'orb': { if (p.cd > 0 || !t) return; reload(); orbFire(r, p, w, t); break; }
    default: { const f = ITEM_FIRE[w.kind]; if (f) f(r, p, w, t, mz, dir, fw, dt, reload); break; }   // triggers from the content pack
    case 'well': {
      if (p.cd > 0) return; reload();
      const start = V(p.wpos.x, p.wpos.y + .8, p.wpos.z), dest = V(t.center.x, Math.max(1.6, t.center.y), t.center.z);
      const pr = addProj('well', r, start, V().subVectors(dest, start).setLength(17), w); pr.dest = dest; Sfx.play('whoosh', 90);
      break;
    }
  }
}
function fxBolt(pts) {
  for (let pass = 0; pass < 2; pass++) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = 7; for (let k = i ? 1 : 0; k <= n; k++) { const u = k / n, j = k === 0 || k === n ? 0 : .38; out.push(V(lerp(a.x, b.x, u) + rnd(-j, j), lerp(a.y, b.y, u) + rnd(-j, j), lerp(a.z, b.z, u) + rnd(-j, j))); } }
    const m = new T.Line(new T.BufferGeometry().setFromPoints(out), MAT.bolt); m.frustumCulled = false; scene.add(m); Battle.bolts.push({ m, life: .14 + pass * .05 });
  }
  for (let i = 1; i < pts.length; i++) fxSparks(pts[i], 6, .6, .8, 1);
  flash.position.copy(pts[1]); flash.intensity = Math.max(flash.intensity, 60);
}
function addWell(pos, owner, w) {
  const m = new T.Mesh(GEO.bomb, MAT.well); m.position.copy(pos); m.scale.setScalar(.1); scene.add(m);
  Battle.wells.push({ pos: pos.clone(), owner, w, life: w.life, m }); Sfx.play('well', 200);
}
function wellTick(dt) {
  const W = Battle.wells;
  for (let i = W.length - 1; i >= 0; i--) {
    const g = W[i], R = g.w.radius; g.life -= dt; const k = clamp(Math.min(g.life * 2, (g.w.life - g.life) * 3), 0, 1);
    g.m.scale.setScalar((1 + Math.sin(Battle.time * 14) * .08) * k * 4.5);
    for (let j = 0; j < 3; j++) { const a = rnd(2 * PI), e = rnd(-.5, .5), d = R * rnd(.45, 1), x = Math.cos(a) * d, y = e * d * .5, z = Math.sin(a) * d; PA.emit(g.pos.x + x, Math.max(.2, g.pos.y + y), g.pos.z + z, -x * 1.7, -y * 1.7, -z * 1.7, .55, .55, .08, .55, .4, 1, .8 * k); }
    for (const r of Battle.robots) {
      if (!r.alive || r === g.owner) continue; _a.subVectors(g.pos, r.center); const d = _a.length(); if (d > R || d < .01) continue;
      r.push.addScaledVector(_a.divideScalar(d), g.w.pull * k * (1 - .5 * d / R) * Math.min(1, 14 / r.stats.mass) * dt);
      if (d < 2.4) for (const q of r.parts) if (!q.dead && q.wpos.distanceTo(g.pos) < 1.7) hurt(r, q, 40 * dt, null, g.owner);
    }
    for (const p of Battle.proj) { if (p.k === 'well') continue; _a.subVectors(g.pos, p.pos); const d = _a.length(); if (d < R && d > .5) p.vel.addScaledVector(_a.divideScalar(d), 45 * dt * k); }
    for (const d of Battle.debris) { _a.subVectors(g.pos, d.n.position); const l = _a.length(); if (l < R && l > .5) { d.v.addScaledVector(_a.divideScalar(l), 40 * dt * k); d.rest = false; } }
    if (g.life <= 0) { fxSparks(g.pos, 22, .6, .45, 1); scene.remove(g.m); W.splice(i, 1); }
  }
}

// ---------- projectiles ----------
function addProj(kind, owner, pos, vel, w) {
  const geo = kind === 'bullet' ? GEO.tracer : kind === 'shell' ? GEO.shell : kind === 'bomb' || kind === 'well' ? GEO.bomb : GEO.rocket, mat = kind === 'bullet' ? MAT.tracer : kind === 'shell' ? MAT.shell : kind === 'bomb' ? MAT.dark : kind === 'well' ? MAT.well : MAT.steel;
  const m = new T.Mesh(geo, mat); m.position.copy(pos); m.castShadow = kind === 'bomb'; m.quaternion.setFromUnitVectors(ZV, _e.copy(vel).normalize()); scene.add(m);
  const p = { k: kind, owner, pos: pos.clone(), vel: vel.clone(), w, life: kind === 'bomb' ? 7 : kind === 'missile' ? 5.5 : kind === 'well' ? 4 : w.range / w.speed * 1.15, m, target: null, age: 0 };
  Battle.proj.push(p); return p;
}
function blast(pt, rad, dmg, owner, direct, dir) {
  for (const b of World.boxes) if (b.hp && !b.dead && Math.hypot(pt.x - clamp(pt.x, b.x0, b.x1), pt.y - clamp(pt.y, b.y0, b.y1), pt.z - clamp(pt.z, b.z0, b.z1)) < rad) hurtBox(b, dmg);
  fxExplosion(pt, rad * .42); Sfx.play(rad > 3 ? 'cannon' : 'thump', 50);
  for (const r of Battle.robots) {
    if (r === owner || !r.alive) continue; const sr = r.stats.radius + .6, dc = r.center.distanceTo(pt); if (dc > sr + rad) continue;
    if (r.shield > 0 && dc > sr) { shieldHit(r, dmg * .6, pt); continue; }
    for (const q of r.parts.filter(q => !q.dead && q.wpos.distanceTo(pt) < rad + .5)) { if (!r.alive) break; if (q.dead) continue; hurt(r, q, q === direct ? dmg : dmg * .45 * (1 - q.wpos.distanceTo(pt) / (rad + .5)), dir, owner); }
  }
}
function projStep(dt) {
  const L = Battle.proj;
  for (let i = L.length - 1; i >= 0; i--) {
    const p = L[i], w = p.w; let dead = false; p.age += dt; Battle.dk = w.cls || p.k;
    if (w.prox && proxFuse(p)) { scene.remove(p.m); L.splice(i, 1); continue; }
    if (p.k === 'orb') { orbStep(p, dt); if (p.life <= 0) { fxSparks(p.pos, 14, .6, .8, 1); scene.remove(p.m); L.splice(i, 1); } continue; }
    if (p.k === 'well') {
      p.pos.addScaledVector(p.vel, dt); p.m.position.copy(p.pos); p.life -= dt; PA.emit(p.pos.x, p.pos.y, p.pos.z, rnd(-.6, .6), rnd(-.6, .6), rnd(-.6, .6), .3, .6, .1, .55, .4, 1, .9);
      if (p.pos.distanceTo(p.dest) < 1.3 || p.life <= 0) { (w.kind === 'flip' ? addZone : addWell)(p.pos, p.owner, w); scene.remove(p.m); L.splice(i, 1); }
      continue;
    }
    if (p.k === 'slug') p.vel.y -= 5 * dt;
    if (p.k === 'bomb') { p.vel.y -= 22 * dt; if (Math.random() < dt * 30) PS.emit(p.pos.x, p.pos.y, p.pos.z, 0, .3, 0, .5 + rnd(.4), .3, .9, .25, .25, .25, .3); }
    else if (p.k === 'missile') {
      const t = p.target, sp = Math.min(w.speed * 1.25, p.vel.length() + 30 * dt);
      if (t && t.alive) { _a.subVectors(t.center, p.pos); const near = _a.length(); _a.multiplyScalar(sp / (near || 1)); p.vel.lerp(_a, damp(p.age > .3 ? 4.5 + 70 / Math.max(3, near) : .4, dt)); }   // steers harder the closer it gets, so it does not circle a nearby target
      p.vel.setLength(sp);
      PA.emit(p.pos.x, p.pos.y, p.pos.z, rnd(-.5, .5), rnd(-.5, .5), rnd(-.5, .5), .12, .5, .15, 1, .7, .3, .9);
      PS.emit(p.pos.x, p.pos.y, p.pos.z, rnd(-.3, .3), rnd(0, .5), rnd(-.3, .3), .7 + rnd(.5), .35, 1.3, .75, .75, .76, .32);
    }
    _b.copy(p.pos).addScaledVector(p.vel, dt); _d.copy(p.vel).normalize();
    let h = segHit(p.owner, p.pos, _b); if (h && h.part && h.part === p.last) h = null; const wh = World.boxes.length ? worldRay(p.pos, _b) : null;
    if (wh && (!h || wh.t < h.t)) { dead = true; h = null; if (w.splash) blast(wh.point, w.splash, w.dmg, p.owner, null, null); else { fxSparks(wh.point, 3); hurtBox(wh.b, w.dmg); } }
    else if (h) {
      dead = true; const dir = _d.clone(); if (w.pool) addPool(h.point, p.owner, w);
      if (h.shield) { shieldHit(h.robot, w.dmg, h.point); if (w.splash) fxExplosion(h.point, w.splash * .3, true); }
      else if (w.splash) blast(h.point, w.splash, w.dmg, p.owner, h.part, dir);
      else { fxSparks(h.point, 4); hurt(h.robot, h.part, w.dmg, dir, p.owner); onHit(p, h); if (w.pierce && (p.pc = (p.pc || 0) + 1) <= w.pierce) { dead = false; p.last = h.part; p.pos.copy(_b); p.m.position.copy(_b); } }
    } else if (_b.y <= .05) {
      dead = true; _b.y = .05;
      if (w.pool) addPool(_b, p.owner, w);
      if (w.splash) blast(_b.clone(), w.splash, w.dmg, p.owner, null, null); else PS.emit(_b.x, .15, _b.z, rnd(-1, 1), rnd(1, 2), rnd(-1, 1), .5 + rnd(.4), .3, 1.1, .34, .32, .3, .35, .3, 1.5);
    } else {
      p.pos.copy(_b); p.m.position.copy(_b); p.m.quaternion.setFromUnitVectors(ZV, _d); p.life -= dt;
      if (p.life <= 0 || Math.hypot(_b.x, _b.z) > RA + 30) { dead = true; if (p.k === 'missile') blast(_b.clone(), w.splash, w.dmg, p.owner, null, null); }
    }
    if (dead) { projDie(p); scene.remove(p.m); L.splice(i, 1); }
  }
  Battle.dk = '';
}
function debrisTick(dt) {
  for (let i = Battle.bolts.length - 1; i >= 0; i--) { const b = Battle.bolts[i]; b.life -= dt; if (b.life <= 0) { scene.remove(b.m); b.m.geometry.dispose(); Battle.bolts.splice(i, 1); } }
  const L = Battle.debris;
  for (let i = L.length - 1; i >= 0; i--) {
    const d = L[i], n = d.n; d.life -= dt; d.smoke -= dt;
    if (!d.rest) {
      d.v.y -= 26 * dt; n.position.addScaledVector(d.v, dt); n.rotation.x += d.w.x * dt; n.rotation.y += d.w.y * dt; n.rotation.z += d.w.z * dt;
      if (n.position.y < .45) { n.position.y = .45; if (d.v.y < -2.5) { d.v.y *= -.35; d.v.x *= .6; d.v.z *= .6; d.w.multiplyScalar(.5); } else d.rest = true; }
      const rr = Math.hypot(n.position.x, n.position.z); if (rr > RA) { n.position.x *= RA / rr; n.position.z *= RA / rr; d.v.x *= -.4; d.v.z *= -.4; }
    }
    if (d.smoke > 0 && Math.random() < dt * 7) PS.emit(n.position.x, n.position.y + .3, n.position.z, rnd(-.3, .3), rnd(1, 2), rnd(-.3, .3), 1 + rnd(1), .5, 1.9, .1, .1, .11, .4, .5, .8);
    if (d.life < 1) n.scale.setScalar(Math.max(.001, d.life));
    if (d.life <= 0) { scene.remove(n); L.splice(i, 1); }
  }
}

// ---------- loop ----------
function simStep(dt) {
  Battle.time += dt; const R = Battle.robots, client = Net.role === 'client'; Battle.dk = ''; zoneTick(dt);
  for (const r of R) if (r.alive) { statusTick(r, dt); if (r.alive) robotStep(r, dt); }
  for (const r of R) if (r.alive) robotWorld(r);
  for (const r of R) if (r.alive) tentacles(r, dt);
  collisions();
  for (const r of R) if (r.alive) { fireWeapons(r, dt); if (r.alive) robotAnim(r, dt); }
  projStep(dt); wellTick(dt); mineTick(dt); poolTick(dt); Battle.dk = ''; itemsTick(dt);
  if (Net.role === 'host') netHostTick(dt);
  const alive = R.filter(r => r.alive);
  if (!client && !Battle.ended && (alive.length <= 1 || Battle.time >= Battle.limit)) {
    Battle.ended = true; Battle.timeout = alive.length > 1; Battle.over = Battle.timeout ? .6 : 3;
    const score = r => r.parts.reduce((s, p) => s + (p.dead ? 0 : Math.max(0, p.hp)), 0) / r.hp0;
    Battle.winner = alive.length ? alive.reduce((a, b) => score(b) > score(a) ? b : a) : null;
  }
  if (!client && Battle.ended && !Battle.shown) { Battle.over -= dt; if (Battle.over <= 0) { Battle.shown = true; showResults(); } }
}
function battleTick(dt) {
  if (Battle.slow > 0) Battle.slow -= dt;
  if (Battle.count > 0) {
    const before = Math.ceil(Battle.count - .6); Battle.count -= dt; const n = Math.ceil(Battle.count - .6);
    $('#count').textContent = Battle.count <= 0 ? '' : n <= 0 ? 'Fight' : n; if (n !== before) Sfx.play(n <= 0 ? 'go' : 'tick');
    Battle.sdt = dt;
  } else {
    const k = Battle.slow > 0 ? .3 : 1, steps = Game.mode === 'online' ? 1 : Battle.speed; Battle.sdt = dt * k * steps;
    for (let i = 0; i < steps; i++) simStep(dt * k);
  }
  const c = Battle.chase;
  if (c && c.alive) {
    // chase camera sits behind the machine you are driving
    cam.gtgt.set(c.center.x, c.center.y + 1.6, c.center.z); cam.gdist = 11 + c.stats.radius * 2.1;
    if (cam.user <= 0) cam.gth = cam.th + angDiff(cam.th, c.yaw + PI);
  } else {
    let list = Battle.robots.filter(r => r.alive); if (!list.length) list = Battle.robots;
    _a.set(0, 0, 0); for (const r of list) _a.add(r.center); _a.divideScalar(list.length || 1);
    let spread = 0; for (const r of list) spread = Math.max(spread, r.center.distanceTo(_a) + r.stats.radius);
    cam.gtgt.set(_a.x, Math.max(1.5, _a.y * .8 + .5), _a.z); cam.gdist = clamp((spread * 1.9 + 11) * Math.max(1, 1.25 / camera.aspect), 16, 95); if (cam.user <= 0) cam.gth += dt * .07;
  }
  Battle.cardT -= dt;
  if (Battle.cardT <= 0) {
    Battle.cardT = .12; const tl = Math.max(0, Math.ceil(Battle.limit - Battle.time)); $('#bTimer').textContent = (tl / 60 | 0) + ':' + String(tl % 60).padStart(2, '0'); let worst = 100;
    for (const r of Battle.robots) {
      const cp = Math.round(clamp(r.core.hp / r.core.def.hp, 0, 1) * 100), h = Math.round(clamp(r.parts.reduce((s, p) => s + (p.dead ? 0 : Math.max(0, p.hp)), 0) / r.hp0, 0, 1) * 100), el = r.card; if (r.alive) worst = Math.min(worst, h);
      $('.cb', el).style.width = cp + '%'; $('.hb', el).style.width = h + '%'; $('.c', el).textContent = r.alive ? cp + '%' : 'Destroyed'; $('.h', el).textContent = h + '%'; el.classList.toggle('dead', !r.alive);
    }
    Music.heat = 1 - worst / 100;
  }
}
