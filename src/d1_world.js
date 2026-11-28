// Arenas: solid buildings and bridges, floors to stand on, hazards, and the limb logic that uses them
// (wall climbing for legs, grabbing and anchoring for tentacles).
const World = { kind: 'ground', boxes: [], vents: [], group: null };
const ARENAS = [['foundry', 'Neon Foundry'], ['ground', 'Proving Ground']];
const setArena = a => { Game.arena = ARENAS.some(x => x[0] === a) ? a : 'ground'; };

function facadeMat(w, h, neon, seed) {
  let s = seed; const rand = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mk = lit => canvasTex(256, 512, (g, W, H) => {
    g.fillStyle = lit ? '#000' : '#23272e'; g.fillRect(0, 0, W, H);
    const cols = Math.max(3, Math.round(w * 1.2)), rows = Math.max(4, Math.round(h * .8)), cw = W / cols, ch = H / rows;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const on = rand() < .3; if (!lit) { g.fillStyle = '#14171c'; g.fillRect(x * cw + cw * .18, y * ch + ch * .2, cw * .64, ch * .5); }
      if (on) { g.fillStyle = rand() < .8 ? '#ffd9a0' : neon; g.globalAlpha = lit ? 1 : .9; g.fillRect(x * cw + cw * .18, y * ch + ch * .2, cw * .64, ch * .5); g.globalAlpha = 1; }
    }
    g.fillStyle = neon; g.fillRect(0, H * .04, W, H * .012); g.fillRect(0, H * .5, W, H * .008);
    if (!lit) { g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 2; for (let y = 0; y <= rows; y++) { g.beginPath(); g.moveTo(0, y * ch); g.lineTo(W, y * ch); g.stroke(); } }
  }, true);
  return new T.MeshStandardMaterial({ map: mk(false), emissiveMap: mk(true), emissive: 0xffffff, emissiveIntensity: 1.6, roughness: .55, metalness: .6 });
}
function addBox(x0, x1, y0, y1, z0, z1, mat, opt) {
  const b = Object.assign({ x0, x1, y0, y1, z0, z1, hp: 0, dead: false, i: World.boxes.length }, opt);
  b.m = new T.Mesh(new T.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat); b.m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); b.m.castShadow = b.m.receiveShadow = true;
  World.group.add(b.m); World.boxes.push(b); return b;
}
function buildArena(kind) {
  if (World.group) scene.remove(World.group); World.group = new T.Group(); scene.add(World.group); World.boxes = []; World.vents = []; World.kind = kind;
  const night = kind === 'foundry'; sun.intensity = night ? 1.3 : 3.6; hemi.intensity = night ? .55 : .8; for (const m of SKY) m.uniforms.dim.value = night ? .3 : 1;
  scene.fog.color.setRGB(night ? .2 : .92, night ? .17 : .72, night ? .2 : .52);
  if (!night) return;
  const deck = new T.MeshStandardMaterial({ color: 0x3a3f47, metalness: .8, roughness: .5, roughnessMap: TEX.blotch }), neon = c => new T.MeshStandardMaterial({ color: 0x050505, emissive: c, emissiveIntensity: 3.2 });
  // No overhangs anywhere: a wide podium, a narrower tower on top, two side blocks, two breakable skybridges at podium height.
  addBox(-7, 7, 0, 9, -7, 7, facadeMat(14, 9, '#ff3d8b', 11)); addBox(-4, 4, 9, 21, -4, 4, facadeMat(8, 12, '#34e0ff', 23));
  addBox(-20, -14, 0, 9, -3, 3, facadeMat(6, 9, '#34e0ff', 37)); addBox(14, 20, 0, 9, -3, 3, facadeMat(6, 9, '#ffb300', 53));
  addBox(-14, -7, 8.5, 9, -1.6, 1.6, deck, { hp: 1100, bridge: true }); addBox(7, 14, 8.5, 9, -1.6, 1.6, deck, { hp: 1100, bridge: true });
  for (const [x, c] of [[-10.5, 0xff3d8b], [10.5, 0xffb300]]) for (const z of [-1.6, 1.6]) { const r = new T.Mesh(new T.BoxGeometry(7, .12, .08), neon(c)); r.position.set(x, 9.5, z); World.group.add(r); const p = new T.Mesh(new T.BoxGeometry(7, .06, .06), deck); p.position.set(x, 9.25, z); World.group.add(p); }
  const crown = new T.Mesh(new T.TorusGeometry(5.4, .12, 8, 4), neon(0x34e0ff)); crown.rotation.x = PI / 2; crown.rotation.z = PI / 4; crown.position.y = 21.3; World.group.add(crown);
  const mast = new T.Mesh(new T.CylinderGeometry(.12, .2, 6, 8), deck); mast.position.y = 24; World.group.add(mast);
  // Furnace vents: they glow before they blow.
  for (const [x, z] of [[10, 11], [-10, 11], [10, -11], [-10, -11]]) {
    const ring = new T.Mesh(new T.TorusGeometry(2.2, .16, 8, 28), deck); ring.rotation.x = PI / 2; ring.position.set(x, .08, z); World.group.add(ring);
    const glow = new T.Mesh(new T.CircleGeometry(2.1, 28), new T.MeshStandardMaterial({ color: 0x120805, emissive: 0xff5a14, emissiveIntensity: 0 })); glow.rotation.x = -PI / 2; glow.position.set(x, .05, z); World.group.add(glow);
    World.vents.push({ x, z, glow, t: World.vents.length * 1.9 });
  }
}
function floorAt(x, z, y) { let f = 0; for (const b of World.boxes) if (!b.dead && x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && b.y1 <= y + .7 && b.y1 > f) f = b.y1; return f; }
// Pushes an upright cylinder out of every box it overlaps and reports the wall it touched.
function worldCollide(pos, rad, h) {
  let hit = null;
  for (const b of World.boxes) {
    if (b.dead || pos.y >= b.y1 - .35 || pos.y + h <= b.y0) continue;
    const cx = clamp(pos.x, b.x0, b.x1), cz = clamp(pos.z, b.z0, b.z1); let dx = pos.x - cx, dz = pos.z - cz; const d2 = dx * dx + dz * dz; if (d2 >= rad * rad) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); pos.x = cx + dx / d * rad; pos.z = cz + dz / d * rad; const ax = Math.abs(dx) > Math.abs(dz); hit = { b, nx: ax ? Math.sign(dx) : 0, nz: ax ? 0 : Math.sign(dz) }; }
    else { const l = pos.x - b.x0, r = b.x1 - pos.x, n = pos.z - b.z0, f = b.z1 - pos.z, m = Math.min(l, r, n, f);
      if (m === l) { pos.x = b.x0 - rad; hit = { b, nx: -1, nz: 0 }; } else if (m === r) { pos.x = b.x1 + rad; hit = { b, nx: 1, nz: 0 }; } else if (m === n) { pos.z = b.z0 - rad; hit = { b, nx: 0, nz: -1 }; } else { pos.z = b.z1 + rad; hit = { b, nx: 0, nz: 1 }; } }
  }
  return hit;
}
function segBox(a, c, b) {
  let t0 = 0, t1 = 1; const o = [a.x, a.y, a.z], d = [c.x - a.x, c.y - a.y, c.z - a.z], lo = [b.x0, b.y0, b.z0], hi = [b.x1, b.y1, b.z1];
  for (let i = 0; i < 3; i++) { if (Math.abs(d[i]) < 1e-9) { if (o[i] < lo[i] || o[i] > hi[i]) return -1; continue; } let u = (lo[i] - o[i]) / d[i], v = (hi[i] - o[i]) / d[i]; if (u > v) { const s = u; u = v; v = s; } if (u > t0) t0 = u; if (v < t1) t1 = v; if (t0 > t1) return -1; }
  return t0;
}
function worldRay(a, c) { let best = null; for (const b of World.boxes) { if (b.dead) continue; const t = segBox(a, c, b); if (t >= 0 && (!best || t < best.t)) best = { t, b }; } if (best) best.point = a.clone().lerp(c, best.t); return best; }
function hurtBox(b, dmg) { if (!b.hp || b.dead || Net.role === 'client' || !(dmg > 0)) return; b.hp -= dmg; if (b.hp <= 0) breakBox(b); }
function breakBox(b) {
  if (b.dead) return; b.dead = true; World.group.remove(b.m); if (Net.role === 'host') Net.ev.push(['x', b.i]);
  const n = 9; for (let i = 0; i < n; i++) {
    const u = (i + .5) / n, m = new T.Mesh(new T.BoxGeometry(rnd(.6, 1.6), .45, rnd(1, 2.6)), b.m.material); m.position.set(lerp(b.x0, b.x1, u), b.y1 - .25, (b.z0 + b.z1) / 2 + rnd(-.6, .6)); m.castShadow = true; scene.add(m);
    Battle.debris.push({ n: m, v: V(rnd(-3, 3), rnd(-1, 4), rnd(-3, 3)), w: V(rnd(-4, 4), rnd(-4, 4), rnd(-4, 4)), life: 9 + rnd(4), rest: false, smoke: 1 });
    if (i % 3 === 0) fxExplosion(m.position, 1.3);
  }
  Sfx.play('crash'); cam.shake = Math.max(cam.shake, .9); Music.duck();
}
function ventTick(dt) {
  for (const v of World.vents) {
    v.t = (v.t + dt) % 7.6; const warn = v.t > 5 && v.t <= 6.3, fire = v.t > 6.3;
    v.glow.material.emissiveIntensity = fire ? 5 : warn ? 1 + 3 * (v.t - 5) / 1.3 * (.6 + .4 * Math.sin(v.t * 30)) : .15;
    if (warn && Math.random() < dt * 14) fxSparks(V(v.x + rnd(-1.5, 1.5), .2, v.z + rnd(-1.5, 1.5)), 1);
    if (!fire) continue;
    for (let i = 0; i < 3; i++) PA.emit(v.x + rnd(-1.6, 1.6), .3, v.z + rnd(-1.6, 1.6), rnd(-1, 1), rnd(14, 22), rnd(-1, 1), .45 + rnd(.3), 1.6, 3.4, 1, .5 + rnd(.3), .12, .85, 0, .6);
    Sfx.play('flame', 170);
    for (const r of Battle.robots) {
      if (!r.alive || r.pos.y > 9 || Math.hypot(r.pos.x - v.x, r.pos.z - v.z) > 2.4 + Math.min(2, r.stats.radius * .5)) continue;
      r.vel.y += 16 * dt * Math.min(1, 14 / r.stats.mass);
      for (const p of r.parts.filter(p => !p.dead).sort((a, b) => a.y - b.y).slice(0, 5)) hurt(r, p, 60 * dt, null, null);
    }
  }
}

// ---------- legs: wall climbing ----------
// On a wall the machine is pinned to that face: forward climbs, turning sidesteps, and the whole body pitches nose-up.
function wallStep(r, dt, P, sp, t) {
  const w = r.wall, b = w.b, S = r.stats; if (!S.climb || b.dead) { r.wall = null; r.wallCd = .8; return false; }
  let up, lat;
  if (P) { up = P.f; lat = -P.t; } else { const dy = t ? t.center.y - (r.pos.y + r.coreH) : 1; up = t && t.pos.y >= b.y1 - 1.5 ? 1 : dy > 1 ? 1 : dy < -2 ? -1 : 0; lat = 0; }
  r.pos.y += (up * sp * .75 + r.push.y) * dt; r.pos.x += -w.nz * lat * sp * .6 * dt; r.pos.z += w.nx * lat * sp * .6 * dt;
  if (w.nx) { r.pos.x = (w.nx > 0 ? b.x1 : b.x0) + w.nx * r.coreH; r.pos.z = clamp(r.pos.z, b.z0 + .4, b.z1 - .4); } else { r.pos.z = (w.nz > 0 ? b.z1 : b.z0) + w.nz * r.coreH; r.pos.x = clamp(r.pos.x, b.x0 + .4, b.x1 - .4); }
  r.yaw += clamp(angDiff(r.yaw, Math.atan2(-w.nx, -w.nz)), -6 * dt, 6 * dt);
  r.vel.set(0, up * sp * .75, 0); r.throttle = Math.abs(up); r.fspeed = up * sp * .75; r.air = false; r.roped = false;
  r.tilt.rotation.x = lerp(r.tilt.rotation.x, -PI / 2, damp(7, dt)); r.tilt.rotation.z = lerp(r.tilt.rotation.z, 0, damp(7, dt));
  const fl = floorAt(r.pos.x, r.pos.z, r.pos.y);
  if (r.pos.y >= b.y1 - .15) { r.pos.y = b.y1; r.pos.x -= w.nx * (r.coreH + 1.7); r.pos.z -= w.nz * (r.coreH + 1.7); r.wall = null; r.wallCd = .6; }   // over the top
  else if (r.pos.y <= fl && up <= 0) { r.pos.y = fl; r.pos.x += w.nx; r.pos.z += w.nz; r.wall = null; r.wallCd = .8; }
  return true;
}

// ---------- tentacles: grab, anchor, reel ----------
const footing = r => r.stats.mass * (r.wall ? 3 : r.air ? .5 : r.stats.mode === 'fly' ? .7 : 2);
function tug(r, n, amt) { if (r.wall) { r.pos.y += n.y * amt; r.pos.x += -r.wall.nz * (n.x * -r.wall.nz + n.z * r.wall.nx) * amt; r.pos.z += r.wall.nx * (n.x * -r.wall.nz + n.z * r.wall.nx) * amt; } else r.pos.addScaledVector(n, amt); }
function tnRelease(r, s) {
  if (s.mode === 2 && s.box && r.air && r.pos.y > s.box.y1 - 5.5 && r.pos.y < s.box.y1 + .5 && s.pt.y > s.box.y1 - 1) {   // let go near the top edge: fling up and over onto the roof
    const cx = clamp(r.pos.x, s.box.x0 + 1.5, s.box.x1 - 1.5) - r.pos.x, cz = clamp(r.pos.z, s.box.z0 + 1.5, s.box.z1 - 1.5) - r.pos.z, l = Math.hypot(cx, cz) || 1;
    r.vel.y = Math.sqrt(56 * (s.box.y1 - r.pos.y + 1.4)); r.fling = { x: cx / l * 8, z: cz / l * 8, y: s.box.y1 - .3 };   // sideways only once it has cleared the edge
  }
  s.mode = 0; s.robot = s.part = s.box = null; r.tnCd = .5;
}
function pilotAnchor(r) {
  const o = r.center, fx = Math.sin(r.yaw), fz = Math.cos(r.yaw);
  for (const a of [1.55, 1.15, .15, .6]) {
    const c = Math.cos(a), h = worldRay(o, V(o.x + fx * c * 16, o.y + Math.sin(a) * 16, o.z + fz * c * 16)); if (!h || h.t < .02) continue;
    if (a < 1 && h.b.y1 - o.y < 15) h.point.y = h.b.y1 - .15;   // a wall ahead: hook its top edge
    return { b: h.b, pt: h.point };
  }
  return null;
}
function aiLimbs(r, t) {
  const S = r.stats, i = r.inp; if (!S.tent) return;
  i.g = !!t; i.rl = S.melee > 0 || S.pref === 0 ? -1 : 0; i.a = false; r.aiAnchor = null;
  if (t && !S.climb && S.mode !== 'fly' && t.pos.y > r.pos.y + 4) {
    const b = World.boxes.find(b => !b.dead && t.pos.x > b.x0 - 1 && t.pos.x < b.x1 + 1 && t.pos.z > b.z0 - 1 && t.pos.z < b.z1 + 1 && Math.abs(b.y1 - t.pos.y) < 1.5);
    if (b) { r.aiAnchor = { b, pt: V(clamp(r.center.x, b.x0, b.x1), b.y1 - .15, clamp(r.center.z, b.z0, b.z1)) }; const up = r.parts.find(p => !p.dead && p.tn && p.tn.mode === 2); i.a = !(up && up.tn.len < 2.4 && up.wpos.distanceTo(up.tn.pt) < 3.2); i.rl = -1; i.g = false; }
  }
}
function tentacles(r, dt) {
  const S = r.stats; if (!S.tent) return; const inp = r.inp, client = Net.role === 'client', free = []; let grab = 0, anch = 0; r.tnCd -= dt;
  for (const p of r.parts) {
    if (p.dead || p.t !== 'tentacle') continue; const s = p.tn || (p.tn = { mode: 0, robot: null, part: null, box: null, pt: V(), len: 0 });
    if ((s.mode === 1 && (!s.robot || !s.robot.alive || !s.part || s.part.dead)) || (s.mode === 2 && s.box && s.box.dead)) tnRelease(r, s);
    if (!client && ((s.mode === 1 && !inp.g) || (s.mode === 2 && !inp.a))) { tnRelease(r, s); Sfx.play('latch', 80); }
    if (s.mode === 1) grab++; else if (s.mode === 2) anch++; else free.push(p);
  }
  if (!client && r.tnCd <= 0 && free.length) {
    const t = r.target;
    if (inp.g && !grab && t && t.alive) {
      const p = free[0]; let best = null, bd = p.def.tentacle; for (const q of t.parts) { if (q.dead) continue; const d = q.wpos.distanceTo(p.wpos); if (d < bd) { bd = d; best = q; } }
      if (best) { Object.assign(p.tn, { mode: 1, robot: t, part: best, len: Math.max(2, bd) }); free.shift(); Sfx.play('latch'); fxSparks(best.wpos, 5); } else r.tnCd = .25;
    }
    if (inp.a && !anch && free.length) {
      const p = free[0], a = r.pilot ? pilotAnchor(r) : r.aiAnchor, d = a ? a.pt.distanceTo(p.wpos) : 99;
      if (a && d <= p.def.tentacle + 2) { Object.assign(p.tn, { mode: 2, box: a.b, len: Math.max(2, d) }); p.tn.pt.copy(a.pt); Sfx.play('latch'); fxSparks(a.pt, 5); } else { r.tnCd = .25; if (r.pilot && r.local) { inp.a = false; Sfx.play('deny', 300); } }
    }
  }
  for (const p of r.parts) {
    if (p.dead || !p.tn || !p.tn.mode) continue; const s = p.tn; s.len = clamp(s.len + (inp.rl || 0) * 5 * dt, 1.6, 17);
    if (s.mode === 2) {
      _a.subVectors(p.wpos, s.pt); const d = _a.length(); if (d <= s.len) continue; _a.divideScalar(d);
      r.pos.addScaledVector(_a, -(d - s.len)); const vn = r.vel.dot(_a); if (vn > 0) r.vel.addScaledVector(_a, -vn); r.roped = true; if (d - s.len > .4) Sfx.play('strain', 260);
    } else {
      const o = s.robot, q = s.part; _a.subVectors(q.wpos, p.wpos); const d = _a.length(); hurt(o, q, 7 * dt, null, r); if (d <= s.len) continue; _a.divideScalar(d || 1);
      // A taut tentacle moves both machines; the one with less mass or footing moves further.
      const st = d - s.len, fa = footing(r), fb = footing(o), ka = fb / (fa + fb), kb = fa / (fa + fb), c = Math.min(st, 2.5);
      tug(r, _a, c * ka); tug(o, _a, -c * kb); r.push.addScaledVector(_a, c * ka * 12 * dt); o.push.addScaledVector(_a, -c * kb * 12 * dt);
      const vn = o.vel.dot(_a) - r.vel.dot(_a); if (vn > 0) { r.vel.addScaledVector(_a, vn * ka); o.vel.addScaledVector(_a, -vn * kb); }
      o.roped = r.roped = true; Sfx.play('strain', 260);
      if (st > 5 && !client) { tnRelease(r, s); Sfx.play('snap'); fxSparks(p.wpos, 10); hurt(r, p, p.def.hp * .4, null, null); }
    }
  }
}
// legs: plant a foot, leave it there while the body moves, step when it falls too far behind
function legStep(r, p, dt) {
  const n = p.node, L = p.leg || (p.leg = { foot: null, k: 1, from: V() }), h = clamp(p.y - r.stats.low, .9, 3);
  const rest = _c.set(0, -h, 1.7 + (h - 1.2) * .3); n.localToWorld(rest); rest.addScaledVector(r.vel, .1);
  if (!L.foot) L.foot = rest.clone();
  if (r.air) { L.foot.lerp(rest, damp(12, dt)); L.k = 1; }
  else if (L.k < 1) { L.k = Math.min(1, L.k + dt / .12); L.foot.lerpVectors(L.from, rest, L.k).addScaledVector(r.up, Math.sin(L.k * PI) * .55); if (L.k >= 1) Sfx.play('step', 60); }
  else if (L.foot.distanceToSquared(rest) > .8 && r.stepping < r.maxStep) { L.k = 0; L.from.copy(L.foot); r.stepping++; }
  poseLeg(n, n.worldToLocal(_d.copy(L.foot)));
}
function limbAnim(r, dt) {
  if (!r.stats.legs && !r.stats.tent) return; r.up.set(0, 1, 0).applyQuaternion(r.tilt.getWorldQuaternion(_q)); r.stepping = 0; let legs = 0;
  for (const p of r.parts) if (!p.dead && p.t === 'leg') { legs++; if (p.leg && p.leg.k < 1) r.stepping++; }
  r.maxStep = Math.max(1, Math.ceil(legs / 2));
  for (const p of r.parts) {
    if (p.dead) continue;
    if (p.t === 'leg') legStep(r, p, dt);
    else if (p.t === 'tentacle') { const s = p.tn; if (s && s.mode) { const tip = s.mode === 1 ? s.part.wpos : s.pt; poseTentacle(p.node, p.node.worldToLocal(_d.copy(tip)), Math.max(0, s.len - p.wpos.distanceTo(tip)) * .4, 0); } else poseTentacle(p.node, null, 0, Battle.time + p.x); }
  }
}
