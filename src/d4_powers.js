// Powers: Seismic Piston, Plasma Cutter, Magnetic Claw, Gravity Flip.
// Each one has more than one use, and where it is mounted (or what it is pointed at) changes what it does.
Object.assign(PARTS, {
  piston: { name: 'Seismic Piston', cat: 'Weapons', cost: 70, mass: 2.2, hp: 70, orient: 'normal', w: { kind: 'piston', power: 1, range: 7, cone: 180, rof: .2, dmg: 45 }, desc: 'A charged ram. Facing down it jumps the machine and slams a shockwave; facing sideways it punches whatever is there and kicks you the other way.' },
  cutter: { name: 'Plasma Cutter', cat: 'Weapons', cost: 100, mass: 1.8, hp: 45, orient: 'forward', muzzle: .95, w: { kind: 'cut', range: 9, cone: 45, dps: 18 }, desc: 'A beam that burns hotter the longer it holds one part. Severs limbs and cuts bridges. Stagger the user and the cut is lost.' },
  mag: { name: 'Magnetic Claw', cat: 'Support', cost: 120, mass: 2.2, hp: 55, orient: 'none', w: { kind: 'mag', power: 1, range: 13, cone: 180, rof: .3, dmg: 35 }, desc: 'Yanks the target toward you, or you toward it if it is the heavier one. Tears off badly damaged parts and hurls nearby wreckage.' },
  flip: { name: 'Gravity Flip', cat: 'Support', cost: 160, mass: 2.6, hp: 50, orient: 'none', w: { kind: 'flip', power: 1, range: 30, cone: 180, rof: .09, dmg: 0, radius: 7.5, life: 4.2, top: 13 }, desc: 'Reverses gravity in a column. Machines inside fall upward, climbers lose the wall, and everything drops when it ends. Hover pads ignore it.' },
});
for (const k of ['piston', 'cutter', 'mag', 'flip']) PARTS[k].hp = Math.round(PARTS[k].hp * HP_SCALE / 5) * 5;
Object.assign(UNLOCK, { piston: 650, cutter: 700, mag: 800, flip: 1000 });
Object.assign(MODELS, {
  piston(A) { A('dark', tr(rbox(.8, .8, .5, .06), 0, 0, -.25)); A('paint', tr(zcyl(.3, .34, .3, 18), 0, 0, .05)); A('steel', tr(zcyl(.16, .16, .5, 14), 0, 0, .35)); A('trim', tr(zcyl(.36, .3, .1, 18), 0, 0, .62)); A('dark', tr(zcyl(.4, .4, .05, 18), 0, 0, .69)); },
  cutter(A, S, M) {
    A('dark', tr(rbox(.8, .3, .8, .05), 0, -.34, 0)); A('steel', tr(new T.CylinderGeometry(.22, .28, .14, 18), 0, -.12, 0));
    M('paint', tr(rbox(.34, .34, .56, .05), 0, .14, -.08)); M('dark', tr(zcyl(.05, .09, .7, 10), 0, .14, .5)); M('trim', tr(zcyl(.11, .11, .08, 12), 0, .14, .3)); M('glow', tr(zcyl(.02, .05, .12, 8), 0, .14, .9));
    return { aimPivot: V(0, .14, 0) };
  },
  mag(A) {
    A('dark', tr(rbox(.84, .3, .84, .05), 0, -.34, 0)); A('steel', tr(new T.CylinderGeometry(.2, .26, .2, 16), 0, -.1, 0));
    for (const sx of [-1, 1]) { A('paint', tr(rbox(.2, .2, .7, .04), sx * .24, .1, .1)); A('trim', tr(rbox(.22, .22, .16, .03), sx * .24, .1, .5)); }
    A('paint', tr(rbox(.68, .2, .2, .04), 0, .1, -.25)); A('glow', tr(new T.SphereGeometry(.09, 10, 8), 0, .1, .1));
  },
  flip(A) {
    A('dark', tr(rbox(.84, .3, .84, .05), 0, -.34, 0)); A('paint', tr(new T.CylinderGeometry(.28, .34, .18, 20), 0, -.11, 0)); A('glow', tr(new T.OctahedronGeometry(.22), 0, .24, 0));
    A('trim', tr(new T.TorusGeometry(.36, .03, 8, 28), 0, .24, 0)); A('trim', tr(new T.TorusGeometry(.36, .03, 8, 28), 0, .24, 0, 0, PI / 2, 0));
  },
});

const LIMB = { leg: 1, tentacle: 1, wheel: 1, tread: 1, rotor: 1, hover: 1, jet: 1, wing: 1 }, SLUG = { dmg: 38 };
const lowest = (o, n) => o.parts.filter(q => !q.dead).sort((a, b) => a.y - b.y).slice(0, n);
function pickLimb(t) { const l = t.parts.filter(q => !q.dead && LIMB[q.t]); return l.length ? pick(l) : pickAlive(t); }

// ---------- Seismic Piston ----------
function shockwave(r, c, R, dmg) {
  for (let i = 0; i < 30; i++) { const a = i / 30 * 2 * PI; PS.emit(c.x + Math.cos(a) * 1.2, c.y + .2, c.z + Math.sin(a) * 1.2, Math.cos(a) * 13, 1.2, Math.sin(a) * 13, .55 + rnd(.2), 1, 3, .45, .42, .38, .45, 0, 2.2); }
  fxSparks(c, 14); if (c.y < 1) addScorch(c, 2.2);
  for (const o of Battle.robots) {
    if (o === r || !o.alive) continue; const dx = o.pos.x - c.x, dz = o.pos.z - c.z, d = Math.hypot(dx, dz); if (d > R || (Math.abs(o.pos.y - c.y) > 4 && !o.wall)) continue;
    const k = (1 - d / R) * Math.min(1.5, 18 / o.stats.mass), l = d || 1;
    if (o.wall) { o.wall = null; o.wallCd = 1.5; }                 // footing broken: climbers come off the wall
    if (o.stats.mode !== 'fly') o.vel.y = Math.max(o.vel.y, 10 * k);
    o.push.x += dx / l * 14 * k; o.push.z += dz / l * 14 * k; o.stun = Math.max(o.stun, .2 + .9 * (1 - d / R));
    for (const q of lowest(o, 3)) hurt(o, q, dmg * (1 - d / R), null, r);
  }
  for (const d of Battle.debris) { const dx = d.n.position.x - c.x, dz = d.n.position.z - c.z, l = Math.hypot(dx, dz); if (l < R) { d.v.x += dx / (l || 1) * 12; d.v.z += dz / (l || 1) * 12; d.v.y += 9; d.rest = false; } }
  for (const b of World.boxes) if (b.hp && !b.dead && c.x > b.x0 - 2 && c.x < b.x1 + 2 && c.z > b.z0 - 2 && c.z < b.z1 + 2 && Math.abs(b.y1 - c.y) < 1.5) hurtBox(b, 420);   // slamming on a bridge cracks it
}
function pistonFire(r, p, fw) {
  const S = r.stats, kick = clamp(280 / S.mass, 7, 23), tip = V().copy(p.wpos).addScaledVector(fw, .9);
  cam.shake = Math.max(cam.shake, .6); Sfx.play('slam');
  if (fw.y < -.6) {             // facing down: jump, and a shockwave where you stood
    if (!r.air && !r.wall && S.mode !== 'fly') r.vel.y = Math.max(r.vel.y, kick);
    shockwave(r, V(r.pos.x, r.pos.y + .2, r.pos.z), 8, 45);
  } else if (fw.y > .6) {       // facing up: a column that swats whatever is overhead
    for (const o of Battle.robots) {
      if (o === r || !o.alive) continue; const d = Math.hypot(o.center.x - tip.x, o.center.z - tip.z), h = o.center.y - tip.y; if (d > 4.5 || h < -1 || h > 13) continue;
      o.vel.y += 12 * Math.min(1.5, 16 / o.stats.mass); o.stun = Math.max(o.stun, .8); for (const q of lowest(o, 3)) hurt(o, q, 55, null, r);
    }
    for (let i = 0; i < 16; i++) PS.emit(tip.x + rnd(-1, 1), tip.y, tip.z + rnd(-1, 1), rnd(-1, 1), rnd(8, 20), rnd(-1, 1), .5 + rnd(.4), .8, 2.4, .7, .7, .72, .35, 0, 1);
  } else {                      // facing sideways: punch, and get kicked the other way (harder if braced on a wall)
    const braced = World.boxes.length ? worldRay(p.wpos, V().copy(p.wpos).addScaledVector(fw, 2.4)) : null, k = kick * (braced ? 1.7 : .8);
    r.push.x -= fw.x * k; r.push.z -= fw.z * k; if (braced) { hurtBox(braced.b, 380); fxSparks(braced.point, 10); }
    const h = partNear(r, tip.addScaledVector(fw, .9), 2.6);
    if (h) { const o = h.robot; fxSparks(h.part.wpos, 12); o.push.addScaledVector(fw, 15 * Math.min(1.6, 18 / o.stats.mass)); o.stun = Math.max(o.stun, .7); if (o.wall) { o.wall = null; o.wallCd = 1.4; } hurt(o, h.part, p.def.w.punch || 95, fw, r); }
    fxMuzzle(tip, fw, 2.2);
  }
}
// ---------- Plasma Cutter ----------
function cutFire(r, p, w, mz, dir, dt) {
  if (r.stun > 0) { p.heat = 0; return; }   // staggered: the cut is interrupted
  const end = V().copy(mz).addScaledVector(dir, w.range); let h = segHit(r, mz, end), on = null; const wh = World.boxes.length ? worldRay(mz, end) : null;
  if (wh && (!h || wh.t < h.t)) { end.copy(wh.point); on = wh.b; h = null; } else if (h) { end.copy(h.point); on = h.shield ? h.robot : h.part; }
  p.heat = on ? Math.min(2.2, (p.cutOn === on ? p.heat : p.heat * .3) + dt) : Math.max(0, p.heat - dt * 2); p.cutOn = on;
  const dm = (w.dps + 60 * p.heat) * dt;
  showBeam(p, mz, end, r); p.beam.scale.x = p.beam.scale.y = .45 + p.heat * .55;
  if (on && Math.random() < dt * (15 + p.heat * 40)) fxSparks(end, 2, 1, .9, .8); Sfx.play('cut', 140);
  if (on && on === (wh && wh.b)) hurtBox(wh.b, dm * 5); else if (h) { if (h.shield) shieldHit(h.robot, dm, end); else hurt(h.robot, h.part, dm * (LIMB[h.part.t] ? 1.5 : 1), dir, r); }
}
// ---------- Magnetic Claw ----------
function magFire(r, p, w, t) {
  const q = p.aimPart && !p.aimPart.dead ? p.aimPart : t.core, n = V().subVectors(r.center, t.center).normalize();
  fxBolt([p.wpos.clone(), q.wpos.clone()]); Sfx.play('mag', 80);
  let thrown = 0;   // wreckage nearby is flung at the target
  for (let i = Battle.debris.length - 1; i >= 0 && thrown < 4; i--) {
    const d = Battle.debris[i]; if (d.life < 1.5 || d.n.position.distanceTo(r.center) > 12) continue; Battle.debris.splice(i, 1); d.n.position.y = Math.max(d.n.position.y, .8);
    Battle.proj.push({ k: 'slug', owner: r, pos: d.n.position.clone(), vel: V().subVectors(t.center, d.n.position).setLength(34), w: SLUG, life: 1.6, m: d.n, target: null, age: 0 }); thrown++;
  }
  if (q !== t.core && q.hp < q.def.hp * .45) { hurt(t, q, q.hp + 1, n, r); return; }   // already hanging off: tear it away
  const fa = footing(r), fb = footing(t), ka = fb / (fa + fb), kb = fa / (fa + fb);
  t.push.addScaledVector(n, 20 * kb); r.push.addScaledVector(n, -20 * ka); if (t.stats.mode === 'fly' || t.air) t.vel.y += n.y * 14 * kb;
  if (t.wall && kb > .45) { t.wall = null; t.wallCd = 1.2; }
  hurt(t, q, w.dmg, n, r);
}
// ---------- Gravity Flip ----------
function addZone(pos, owner, w) {
  if (!GEO.zone) GEO.zone = new T.CylinderGeometry(1, 1, 1, 36, 1, true);
  const m = new T.Mesh(GEO.zone, new T.MeshBasicMaterial({ color: 0x9a6bff, transparent: true, opacity: .05, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide })), y0 = Math.max(0, pos.y - 1);
  m.position.set(pos.x, y0 + w.top / 2, pos.z); m.scale.set(w.radius, w.top, w.radius); scene.add(m);
  Battle.zones.push({ x: pos.x, z: pos.z, y0, owner, w, life: w.life + .7, arm: .7, m }); Sfx.play('well', 200);
}
function zoneTick(dt) {
  for (const r of Battle.robots) r.grav = 1;
  const Z = Battle.zones;
  for (let i = Z.length - 1; i >= 0; i--) {
    const z = Z[i], w = z.w; z.life -= dt; z.arm -= dt; const on = z.arm <= 0, top = z.y0 + w.top;   // a faint column shows first, then it switches on
    z.m.material.opacity = on ? .13 + Math.sin(Battle.time * 9) * .03 : .05;
    for (let j = 0; j < (on ? 4 : 1); j++) { const a = rnd(2 * PI), d = w.radius * Math.sqrt(Math.random()); PA.emit(z.x + Math.cos(a) * d, z.y0 + rnd(0, on ? w.top * .6 : 1), z.z + Math.sin(a) * d, 0, on ? rnd(7, 12) : 1.5, 0, .7, .3, .06, .6, .42, 1, .7); }
    if (on) {
      for (const r of Battle.robots) {
        if (!r.alive || r === z.owner || r.stats.mode === 'hover' || Math.hypot(r.pos.x - z.x, r.pos.z - z.z) > w.radius || r.pos.y > top || r.pos.y < z.y0 - 1) continue;
        if (r.wall) { r.wall = null; r.wallCd = 1.2; }
        if (r.stats.mode === 'fly') r.push.y -= 22 * dt;
        else { r.grav = -.75; if (r.pos.y > top - 2.5) { r.pos.y = top - 2.5; if (r.vel.y > 0) r.vel.y = 0; r.grav = 0; } }
      }
      for (const p of Battle.proj) if (p.k === 'bomb' && Math.hypot(p.pos.x - z.x, p.pos.z - z.z) < w.radius) p.vel.y += 44 * dt;
      for (const d of Battle.debris) if (Math.hypot(d.n.position.x - z.x, d.n.position.z - z.z) < w.radius && d.n.position.y < top) { d.v.y += 40 * dt; d.rest = false; }
    }
    if (z.life <= 0) { scene.remove(z.m); z.m.material.dispose(); Z.splice(i, 1); }
  }
}
