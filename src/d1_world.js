// Arenas (empty themed stages) and limb logic. The solid-box code below (floors, walls, climbing, anchoring)
// is kept but dormant: no current arena places any boxes.
const World = { kind: 'ground', boxes: [], vents: [], group: null };
// Arenas are empty stages: the same flat ring every time, dressed as a different place.
const ARENAS = [['random', 'Shuffle'], ['ground', 'Proving Ground'], ['meadow', 'Wild Meadow'], ['stone', 'Stone Ring'], ['sky', 'Sky Deck']];
const THEMES = {
  ground: { hor: [1, .76, .52], mid: [.5, .63, .8], zen: [.13, .24, .46], low: [.42, .38, .35], fog: [.92, .72, .52], far: 300, sun: [0xffd9ac, 3.6], hemi: [0xa8c2ec, 0x6a5847, .8], outer: 0x8c8274, rough: .66, edge: true },
  meadow: { hor: [.80, .90, .98], mid: [.38, .62, .95], zen: [.10, .32, .78], low: [.36, .46, .28], fog: [.74, .86, .92], far: 340, sun: [0xfff1d2, 3.2], hemi: [0xbfe0ff, 0x4f6a33, .8], outer: 0x4f7232, rough: .95 },
  stone: { hor: [.66, .68, .70], mid: [.45, .50, .56], zen: [.24, .29, .36], low: [.25, .25, .26], fog: [.58, .61, .64], far: 220, sun: [0xdfe6f0, 2.3], hemi: [0xb9c4d2, 0x4c4a47, 1.1], outer: 0x4a4b4e, rough: .85 },
  sky: { hor: [.86, .93, 1], mid: [.30, .55, .98], zen: [.05, .18, .62], low: [.93, .96, 1], fog: [.9, .95, 1], far: 420, sun: [0xfff8ea, 2.9], hemi: [0xcfe6ff, 0xbfd6f2, .8], outer: null, rough: .45 },
};
const setArena = a => { Game.arena = ARENAS.some(x => x[0] === a) ? a : 'ground'; };
const rollArena = () => Game.arena === 'random' ? pick(Object.keys(THEMES)) : Game.arena;
function arenaTex(kind) {
  if (kind === 'ground') return TEX.ground; if (TEX['a_' + kind]) return TEX['a_' + kind];
  return TEX['a_' + kind] = canvasTex(1024, 1024, (g, w) => {
    const c = w / 2, u = c / (RA + 3), R = Math.random, ring = (r, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(c, c, r * u, 0, 7); g.stroke(); };
    if (kind === 'meadow') {
      g.fillStyle = '#4d7530'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 26000; i++) { const v = R(); g.fillStyle = `rgba(${40 + v * 70 | 0},${95 + v * 90 | 0},${30 + v * 40 | 0},.35)`; g.fillRect(R() * w, R() * w, 1 + R() * 2, 2 + R() * 5); }
      for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(118,92,58,${.08 + R() * .1})`; g.beginPath(); g.ellipse(R() * w, R() * w, 20 + R() * 60, 12 + R() * 40, R() * 3, 0, 7); g.fill(); }   // bare earth
      for (let i = 0; i < 500; i++) { g.fillStyle = R() < .5 ? 'rgba(255,255,255,.8)' : 'rgba(255,214,90,.85)'; g.fillRect(R() * w, R() * w, 2, 2); }   // flowers
      ring(RA - 1.5, 'rgba(240,236,220,.8)', u * .3); ring(13, 'rgba(240,236,220,.35)', u * .14);
    } else if (kind === 'stone') {
      g.fillStyle = '#5c5d61'; g.fillRect(0, 0, w, w);
      for (let y = 0, row = 0; y < w; row++) { const h = 60 + R() * 50; for (let x = row % 2 ? -40 : 0; x < w;) { const sw = 70 + R() * 90, v = 95 + R() * 55 | 0; g.fillStyle = `rgb(${v},${v + 1},${v + 5})`; g.fillRect(x + 2, y + 2, sw - 4, h - 4); x += sw; } y += h; }
      for (let i = 0; i < 9000; i++) { const v = 40 + R() * 150 | 0; g.fillStyle = `rgba(${v},${v},${v},.06)`; g.fillRect(R() * w, R() * w, 2 + R() * 10, 2 + R() * 10); }
      for (let i = 0; i < 50; i++) { g.fillStyle = `rgba(74,104,58,${.1 + R() * .12})`; g.beginPath(); g.arc(R() * w, R() * w, 10 + R() * 40, 0, 7); g.fill(); }   // moss
      ring(RA - 1.5, 'rgba(30,30,34,.7)', u * .3); ring(13, 'rgba(30,30,34,.4)', u * .16); ring(4.6, 'rgba(30,30,34,.5)', u * .2);
    } else {
      g.fillStyle = '#c9ced8'; g.fillRect(0, 0, w, w);
      for (let i = 0; i < 160; i++) { g.strokeStyle = `rgba(150,160,180,${.05 + R() * .1})`; g.lineWidth = 1 + R() * 3; g.beginPath(); let x = R() * w, y = R() * w; g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (R() - .5) * 160; y += (R() - .5) * 160; g.lineTo(x, y); } g.stroke(); }   // marble veins
      ring(RA - 1.5, 'rgba(190,150,70,.9)', u * .32); ring(RA - 3.2, 'rgba(60,90,160,.5)', u * .1); ring(13, 'rgba(190,150,70,.6)', u * .16); ring(4.6, 'rgba(60,90,160,.6)', u * .2);
      g.strokeStyle = 'rgba(190,150,70,.35)'; g.lineWidth = u * .08; g.beginPath(); for (let a = 0; a < 12; a++) { const k = Math.cos(a * PI / 6), s = Math.sin(a * PI / 6); g.moveTo(c + k * 4.6 * u, c + s * 4.6 * u); g.lineTo(c + k * 13 * u, c + s * 13 * u); } g.stroke();
    }
  }, true);
}
function buildArena(kind) {
  if (!has(THEMES, kind)) kind = 'ground'; const t = THEMES[kind];
  if (World.group) scene.remove(World.group); World.group = new T.Group(); scene.add(World.group); World.boxes = []; World.vents = []; World.kind = kind;
  for (const m of SKY) { const u = m.uniforms; u.hor.value.fromArray(t.hor); u.mid.value.fromArray(t.mid); u.zen.value.fromArray(t.zen); u.low.value.fromArray(t.low); }
  scene.fog.color.setRGB(t.fog[0], t.fog[1], t.fog[2]); scene.fog.far = t.far;
  sun.color.set(t.sun[0]); sun.intensity = t.sun[1]; hemi.color.set(t.hemi[0]); hemi.groundColor.set(t.hemi[1]); hemi.intensity = t.hemi[2];
  const gm = Stage.ground.material; gm.map = arenaTex(kind); gm.roughness = t.rough; gm.needsUpdate = true;
  Stage.outer.visible = t.outer !== null; if (t.outer !== null) Stage.outer.material.color.set(t.outer);
  for (const m of Stage.edge) m.visible = !!t.edge;
  const old = Stage.env; Stage.env = Stage.pm.fromScene(Stage.es, .03); scene.environment = Stage.env.texture; if (old) old.dispose();   // reflections follow the new sky
  if (kind === 'sky') {   // the deck floats: a rim under the disc and a floor of cloud far below
    const rim = new T.Mesh(new T.CylinderGeometry(RA + 3, RA - 5, 7, 72, 1, true), new T.MeshStandardMaterial({ color: 0xc9ced6, roughness: .6, metalness: .1 })); rim.position.y = -3.52; World.group.add(rim);
    const sea = new T.Mesh(new T.CircleGeometry(1400, 48), new T.MeshBasicMaterial({ color: 0xffffff })); sea.rotation.x = -PI / 2; sea.position.y = -70; World.group.add(sea);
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
