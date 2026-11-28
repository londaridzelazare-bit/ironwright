// Second batch of powers: Tesla Coil, Repulsor, Blink Drive, Napalm Lobber, Overdrive, Nanite Repair, Railgun, Cryo Beam, Ball Lightning.
Object.assign(PARTS, {
  tesla: { name: 'Tesla Coil', cat: 'Weapons', cost: 95, mass: 2, hp: 55, orient: 'none', w: { kind: 'tesla', auto: 1, range: 6.5, cone: 180, rof: 2, dmg: 16 }, desc: 'Zaps the nearest enemy part within 6 m twice a second, straight through shields. No aiming and no trigger: it punishes anything that gets close.' },
  rail: { name: 'Railgun', cat: 'Weapons', cost: 150, mass: 3.6, hp: 70, orient: 'forward', muzzle: 1.6, w: { kind: 'rail', range: 60, cone: 14, rof: .2, dmg: 240, charge: 1.1 }, desc: 'Charges for a second behind a visible sight line, then drives a slug through up to three parts in a row. The aim locks when the charge starts, so it can be dodged.' },
  cryo: { name: 'Cryo Beam', cat: 'Weapons', cost: 90, mass: 2, hp: 50, orient: 'forward', muzzle: .9, w: { kind: 'cryo', range: 12, cone: 40, dps: 10 }, desc: 'A freezing spray. Little damage, but the longer it stays on a machine the slower that machine moves, turns and fires: up to 70% slower.' },
  napalm: { name: 'Napalm Lobber', cat: 'Weapons', cost: 95, mass: 2.4, hp: 55, orient: 'forward', muzzle: .7, w: { kind: 'napalm', range: 36, minRange: 7, cone: 180, rof: .22, dmg: 20, splash: 2, pool: 4.2, burn: 38, life: 6 }, desc: 'Lobs a canister that leaves a burning pool for six seconds. Anything that stands in it cooks, you included. Cannot reach flyers.' },
  orb: { name: 'Ball Lightning', cat: 'Weapons', cost: 125, mass: 2.4, hp: 50, orient: 'none', w: { kind: 'orb', range: 40, cone: 180, rof: .14, dmg: 26, speed: 9, life: 7, zap: 4.5 }, desc: 'Releases a slow, hunting ball of lightning that burns every enemy part within 4 m as it drifts, shields or not. Outrun it or lead it away.' },
  blink: { name: 'Blink Drive', cat: 'Mobility', cost: 120, mass: 1.8, hp: 45, orient: 'forward', w: { kind: 'blink', power: 1, range: 24, minRange: 9, cone: 180, rof: .2, dmg: 0, charge: .22 }, desc: 'Teleports the machine 11 m the way the drive points and shakes off anything grabbing it. Point it forward to pounce, backward to escape, upward to drop in.' },
  repulse: { name: 'Repulsor', cat: 'Support', cost: 110, mass: 2, hp: 55, orient: 'none', w: { kind: 'repulse', power: 1, range: 6, cone: 180, rof: .17, dmg: 25 }, desc: 'A burst that throws back everything within 7 m: machines, mines and shots in flight. Shots it deflects become yours.' },
  overdrive: { name: 'Overdrive', cat: 'Support', cost: 100, mass: 1.5, hp: 45, orient: 'none', w: { kind: 'overdrive', power: 1, range: 32, cone: 180, rof: .09, dmg: 0 }, desc: 'Four seconds of 60% more speed and 50% faster weapons. It burns the whole time: your own core takes the damage.' },
  repair: { name: 'Nanite Repair', cat: 'Support', cost: 120, mass: 1.8, hp: 50, orient: 'none', w: { kind: 'repair', power: 1, range: 999, cone: 180, rof: .07, dmg: 0 }, desc: 'Mends about a third of the damage on every surviving part over four seconds. A stagger cuts it short, and lost parts stay lost.' },
});
const BATCH2 = ['tesla', 'rail', 'cryo', 'napalm', 'orb', 'blink', 'repulse', 'overdrive', 'repair'];
for (const k of BATCH2) PARTS[k].hp = Math.round(PARTS[k].hp * HP_SCALE / 5) * 5;
PARTS.emp.w.charge = .6;
Object.assign(UNLOCK, { tesla: 550, cryo: 500, napalm: 550, orb: 800, rail: 950, blink: 750, repulse: 650, overdrive: 600, repair: 700 });
const BASE = A => A('dark', tr(rbox(.84, .3, .84, .05), 0, -.34, 0));
Object.assign(MODELS, {
  tesla(A) { BASE(A); A('dark', tr(new T.CylinderGeometry(.09, .13, .6, 12), 0, .1, 0)); for (const y of [-.1, .05, .2, .35]) A('trim', tr(new T.TorusGeometry(.2 - y * .15, .035, 6, 20), 0, y, 0, PI / 2, 0, 0)); A('glow', tr(new T.SphereGeometry(.17, 14, 10), 0, .5, 0)); },
  rail(A, S, M) {
    BASE(A); A('steel', tr(new T.CylinderGeometry(.3, .36, .12, 20), 0, -.14, 0)); M('paint', tr(rbox(.52, .42, .76, .06), 0, .16, -.06));
    for (const sx of [-.1, .1]) M('steel', tr(new T.BoxGeometry(.07, .12, 1.6), sx, .16, 1.05)); M('glow', tr(new T.BoxGeometry(.05, .05, 1.5), 0, .16, 1.05));
    for (const z of [.5, 1, 1.5]) M('trim', tr(new T.TorusGeometry(.17, .03, 6, 18), 0, .16, z));
    return { aimPivot: V(0, .16, 0) };
  },
  cryo(A, S, M) {
    BASE(A); A('steel', tr(new T.CylinderGeometry(.24, .3, .14, 18), 0, -.12, 0));
    M('paint', tr(rbox(.36, .34, .56, .05), .1, .14, -.05)); M('trim', tr(new T.SphereGeometry(.2, 14, 10), -.22, .16, -.05)); M('steel', tr(zcyl(.16, .06, .5, 14), .1, .14, .5)); M('glow', tr(zcyl(.13, .13, .03, 14), .1, .14, .76));
    return { aimPivot: V(0, .14, 0) };
  },
  napalm(A) { BASE(A); A('trim', tr(zcyl(.2, .2, .5, 14), 0, -.02, -.2, 0, PI / 2, 0)); A('steel', tr(zcyl(.22, .24, .8, 16), 0, .16, .14, -.9, 0, 0)); A('paint', tr(new T.TorusGeometry(.25, .05, 8, 20), 0, .45, .37, -.9, 0, 0)); A('glow', tr(zcyl(.16, .16, .02, 12), 0, .47, .385, -.9, 0, 0)); },
  orb(A) { BASE(A); A('steel', tr(new T.CylinderGeometry(.12, .26, .26, 14), 0, -.08, 0)); A('glow', tr(new T.SphereGeometry(.24, 18, 12), 0, .26, 0)); for (const r of [[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]]) A('trim', tr(new T.TorusGeometry(.33, .022, 6, 26), 0, .26, 0, r[0], r[1], r[2])); },
  blink(A) { A('paint', tr(rbox(.74, .74, .6, .06), 0, 0, -.14)); A('dark', tr(zcyl(.34, .3, .2, 20), 0, 0, .22)); A('trim', tr(new T.TorusGeometry(.3, .04, 8, 24), 0, 0, .33)); A('glow', tr(zcyl(.24, .24, .03, 20), 0, 0, .33)); },
  repulse(A) { BASE(A); A('paint', tr(new T.CylinderGeometry(.42, .2, .22, 24), 0, -.06, 0)); A('trim', tr(new T.TorusGeometry(.42, .03, 6, 28), 0, .05, 0, PI / 2, 0, 0)); A('glow', tr(new T.SphereGeometry(.16, 14, 10), 0, .1, 0)); },
  overdrive(A) { BASE(A); A('paint', tr(rbox(.5, .44, .5, .05), 0, .05, 0)); for (const sx of [-.3, 0, .3]) A('glow', tr(new T.BoxGeometry(.04, .5, .56), sx, .08, 0)); A('trim', tr(rbox(.6, .06, .6, .02), 0, .3, 0)); },
  repair(A) { BASE(A); A('steel', tr(new T.SphereGeometry(.34, 20, 12, 0, PI * 2, 0, PI / 2), 0, -.2, 0)); A('glow', tr(new T.BoxGeometry(.5, .06, .14), 0, .17, 0)); A('glow', tr(new T.BoxGeometry(.14, .06, .5), 0, .17, 0)); A('trim', tr(new T.TorusGeometry(.34, .03, 6, 26), 0, -.19, 0, PI / 2, 0, 0)); },
});
const hullFrac = r => { let a = 0, b = 0; for (const p of r.parts) if (!p.dead) { a += Math.max(0, p.hp); b += p.def.hp; } return b ? a / b : 0; };

// Timed states every machine can be in: overdriven, chilled, mending.
function statusTick(r, dt) {
  itemTick(r, dt);
  if (r.over > 0) { r.over -= dt; hurt(r, r.core, 14 * dt, null, null); if (Math.random() < dt * 30) PA.emit(r.center.x + rnd(-1, 1), r.center.y + rnd(-.5, 1), r.center.z + rnd(-1, 1), -r.vel.x * .3, 2, -r.vel.z * .3, .4, .5, .1, 1, .55, .15, .8); }
  if (r.chill > 0) { r.chill = Math.max(0, r.chill - .3 * dt); if (Math.random() < dt * 22 * r.chill) PA.emit(r.center.x + rnd(-1.5, 1.5), r.center.y + rnd(-.5, 1.5), r.center.z + rnd(-1.5, 1.5), 0, -.6, 0, .7, .35, .1, .7, .9, 1, .7); }
  if (r.regen > 0) {
    if (r.stun > 0) { r.regen = 0; return; } r.regen -= dt;
    if (Net.role !== 'client') for (const p of r.parts) if (!p.dead) p.hp = Math.min(p.def.hp, p.hp + (p.def.hp - p.hp) * .108 * dt);
    if (Math.random() < dt * 30) PA.emit(r.center.x + rnd(-1.6, 1.6), r.center.y + rnd(-.8, .6), r.center.z + rnd(-1.6, 1.6), 0, 2.4, 0, .6, .3, .05, .4, 1, .55, .8);
  }
}
function railFire(r, p) {
  const dir = p.aimDir || V(0, 0, 1), a = V().copy(p.wpos).addScaledVector(dir, 1.6), end = V().copy(a).addScaledVector(dir, p.def.w.range), from = a.clone(), share = [.5, .3, .2]; let stop = end;
  for (let i = 0; i < 3; i++) {
    const h = segHit(r, a, end); if (!h) break; stop = h.point; fxSparks(h.point, 8);
    if (h.shield) { shieldHit(h.robot, Math.min(h.robot.shield, 110), h.point); a.copy(h.point).addScaledVector(dir, .3); continue; }   // a shield takes the edge off, no more
    hurt(h.robot, h.part, p.def.w.dmg * share[i], dir, r); a.copy(h.part.wpos).addScaledVector(dir, .7); stop = end;
  }
  const L = from.distanceTo(stop), m = new T.Mesh(new T.CylinderGeometry(.1, .1, 1, 6).rotateX(PI / 2).translate(0, 0, .5), MAT.beamCore); m.position.copy(from); m.quaternion.setFromUnitVectors(ZV, dir); m.scale.set(1, 1, L); scene.add(m); Battle.bolts.push({ m, life: .16 });
  fxMuzzle(from, dir, 2.4); Sfx.play('cannon', 60); cam.shake = Math.max(cam.shake, .5); r.push.addScaledVector(dir, -Math.min(10, 60 / r.stats.mass)); flash.position.copy(from); flash.intensity = Math.max(flash.intensity, 60);
}
function blinkFire(r, p, fw) {
  const from = r.center.clone(); r.pos.addScaledVector(fw, 11); r.pos.y = Math.max(0, r.pos.y); r.wall = null;
  const rr = Math.hypot(r.pos.x, r.pos.z), lim = RA - 2 - Math.min(r.stats.radius, 4); if (rr > lim) { r.pos.x *= lim / rr; r.pos.z *= lim / rr; }
  for (const o of Battle.robots) for (const q of o.parts) if (q.tn && q.tn.mode && (o === r || q.tn.robot === r)) tnRelease(o, q.tn);   // nothing keeps hold through a blink
  const to = V(from.x + (r.pos.x - (from.x - (r.center.x - r.pos.x))), from.y + fw.y * 11, from.z + (r.pos.z - (from.z - (r.center.z - r.pos.z))));
  fxBolt([from, to]); fxSparks(from, 14, .6, .7, 1); fxSparks(to, 14, .6, .7, 1); Sfx.play('whoosh', 60);
}
function repulseFire(r, p, w) {
  const c = r.center; Sfx.play('slam', 80); cam.shake = Math.max(cam.shake, .4);
  for (let i = 0; i < 36; i++) { const a = i / 36 * 2 * PI; PA.emit(c.x, c.y, c.z, Math.cos(a) * 18, rnd(-1, 1), Math.sin(a) * 18, .35, .5, .08, .7, .85, 1, 1, 0, 1); }
  for (const o of Battle.robots) {
    if (o === r || !o.alive) continue; _a.subVectors(o.center, c); const d = _a.length(); if (d > 7.5 + Math.min(2, o.stats.radius * .5)) continue; _a.divideScalar(d || 1);
    const k = Math.min(1.5, 18 / o.stats.mass); o.push.x += _a.x * 22 * k; o.push.z += _a.z * 22 * k; if (o.stats.mode !== 'fly') o.vel.y = Math.max(o.vel.y, 5 * k); if (o.wall) { o.wall = null; o.wallCd = 1.2; }
    for (const q of o.parts) if (q.tn && q.tn.mode === 1 && q.tn.robot === r) tnRelease(o, q.tn);
    const h = partNear(r, c, 9); if (h && h.robot === o) hurt(o, h.part, w.dmg, _a.clone(), r);
  }
  for (const q of Battle.proj) { if (q.owner === r || q.pos.distanceTo(c) > 8.5) continue; const s = q.vel.length(); q.vel.subVectors(q.pos, c).setLength(Math.max(s, 12)); if (q.k === 'missile' || q.k === 'orb') q.target = q.owner; q.owner = r; }   // deflected shots change sides
  for (const mn of Battle.mines) { if (mn.owner === r) continue; _a.subVectors(mn.pos, c); _a.y = 0; const d = _a.length(); if (d < 8 && d > .01) { mn.pos.addScaledVector(_a.divideScalar(d), 6); mn.owner = r; } }
}
function cryoFire(r, p, w, t, mz, dir, dt) {
  for (let i = 0; i < 2; i++) { const sp = 15 + rnd(4); PA.emit(mz.x, mz.y, mz.z, dir.x * sp + rnd(-1.2, 1.2) + r.vel.x, dir.y * sp + rnd(-1.2, 1.2), dir.z * sp + rnd(-1.2, 1.2) + r.vel.z, w.range / 16 * (.8 + rnd(.4)), .3, 1.6, .7, .9, 1, .7, -1, .8); }
  Sfx.play('cut', 170); if (!t) return;
  const sr = t.stats.radius + .6, dc = mz.distanceTo(t.center);
  if (t.shield > 0 && dc > sr) { if (dc - sr < w.range) shieldHit(t, w.dps * dt, V().copy(mz).addScaledVector(dir, dc - sr)); return; }
  t.chill = Math.min(1, t.chill + .6 * dt); if (p.aimPart && !p.aimPart.dead) hurt(t, p.aimPart, w.dps * dt, dir, r);
}
function orbFire(r, p, w, t) {
  if (!MAT.orb) MAT.orb = new T.MeshBasicMaterial({ color: new T.Color().setRGB(1.6, 2.4, 4) });
  const m = new T.Mesh(GEO.bomb, MAT.orb), pos = V(p.wpos.x, p.wpos.y + .9, p.wpos.z); m.position.copy(pos); scene.add(m);
  Battle.proj.push({ k: 'orb', owner: r, pos, vel: V().subVectors(t.center, pos).setLength(w.speed), w, life: w.life, m, target: t, age: 0, zt: 0 }); Sfx.play('zap', 100);
}
function orbStep(p, dt) {
  const w = p.w, t = p.target && p.target.alive ? p.target : Battle.robots.find(o => o.alive && o !== p.owner); p.life -= dt; p.zt -= dt;
  if (t) { _a.subVectors(t.center, p.pos).setLength(w.speed); p.vel.lerp(_a, damp(1.6, dt)); }
  p.pos.addScaledVector(p.vel, dt); p.pos.y = Math.max(1.2, p.pos.y); p.m.position.copy(p.pos); p.m.scale.setScalar(2.2 + Math.sin(Battle.time * 22) * .35);
  PA.emit(p.pos.x + rnd(-.5, .5), p.pos.y + rnd(-.5, .5), p.pos.z + rnd(-.5, .5), rnd(-2, 2), rnd(-2, 2), rnd(-2, 2), .25, .5, .05, .55, .8, 1, .9);
  if (p.zt > 0) return; p.zt = .25;
  for (const o of Battle.robots) {
    if (o === p.owner || !o.alive || o.center.distanceTo(p.pos) > o.stats.radius + w.zap) continue;
    const near = o.parts.filter(q => !q.dead && q.wpos.distanceTo(p.pos) < w.zap).sort((a, b) => a.wpos.distanceTo(p.pos) - b.wpos.distanceTo(p.pos)).slice(0, 2);
    for (const q of near) { fxBolt([p.pos.clone(), q.wpos.clone()]); hurt(o, q, w.dmg * .25, null, p.owner); } if (near.length) Sfx.play('zap', 200);
  }
}
function addPool(pt, owner, w) {
  if (!GEO.pool) { GEO.pool = new T.CircleGeometry(1, 28); MAT.pool = new T.MeshBasicMaterial({ color: new T.Color().setRGB(1.6, .5, .08), transparent: true, opacity: .38, blending: T.AdditiveBlending, depthWrite: false }); }
  const m = new T.Mesh(GEO.pool, MAT.pool), y = floorAt(pt.x, pt.z, pt.y + 1); m.rotation.x = -PI / 2; m.position.set(pt.x, y + .07, pt.z); m.scale.setScalar(w.pool); scene.add(m);
  Battle.pools.push({ x: pt.x, y, z: pt.z, r: w.pool, life: w.life, owner, w, m }); if (y < .5) addScorch(V(pt.x, 0, pt.z), w.pool * 1.1);
}
function poolTick(dt) {
  const L = Battle.pools; Battle.dk = 'flame';
  for (let i = L.length - 1; i >= 0; i--) {
    const f = L[i]; f.life -= dt; const k = Math.min(1, f.life);
    for (let j = 0; j < 3; j++) { const a = rnd(2 * PI), d = f.r * Math.sqrt(Math.random()); PA.emit(f.x + Math.cos(a) * d, f.y + .2, f.z + Math.sin(a) * d, rnd(-.4, .4), rnd(2, 5) * k, rnd(-.4, .4), .4 + rnd(.4), .9, 1.8, 1, .45 + rnd(.3), .1, .75 * k, 1, .5); }
    if (Math.random() < dt * 5) PS.emit(f.x + rnd(-f.r, f.r) * .6, f.y + 1.5, f.z + rnd(-f.r, f.r) * .6, 0, 2.5, 0, 1.6, 1.2, 3.4, .09, .09, .1, .4, .5, .6);
    for (const r of Battle.robots) { if (!r.alive || r.pos.y > f.y + 1.6 || Math.hypot(r.pos.x - f.x, r.pos.z - f.z) > f.r + Math.min(1.6, r.stats.radius * .4)) continue; Sfx.play('flame', 200); for (const p of lowest(r, 4)) hurt(r, p, f.w.burn * dt * .5, null, f.owner === r ? null : f.owner); }
    if (f.life <= 0) { scene.remove(f.m); L.splice(i, 1); }
  }
}
const CHARGED = { emp: empFire, rail: railFire, blink: blinkFire };
