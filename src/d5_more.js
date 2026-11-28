// Two more powers: EMP Pulse and Mine Layer.
Object.assign(PARTS, {
  emp: { name: 'EMP Pulse', cat: 'Support', cost: 130, mass: 2, hp: 50, orient: 'none', w: { kind: 'emp', power: 1, range: 9, cone: 180, rof: .1, dmg: 0 }, desc: 'Charges, then bursts. Enemies nearby lose their shields, drop whatever they are grabbing and cannot fire for a few seconds. Kills missiles in the air.' },
  mine: { name: 'Mine Layer', cat: 'Weapons', cost: 75, mass: 1.6, hp: 50, orient: 'none', w: { kind: 'mine', power: 1, range: 26, cone: 180, rof: .28, dmg: 70, splash: 3.4 }, desc: 'Drops proximity mines where you stand. Lay them behind you when chased, or seed the ground the enemy has to cross.' },
});
for (const k of ['emp', 'mine']) PARTS[k].hp = Math.round(PARTS[k].hp * HP_SCALE / 5) * 5;
Object.assign(UNLOCK, { mine: 500, emp: 850 });
Object.assign(MODELS, {
  emp(A) {
    A('dark', tr(rbox(.84, .3, .84, .05), 0, -.34, 0)); A('paint', tr(new T.CylinderGeometry(.22, .3, .34, 18), 0, -.04, 0)); A('glow', tr(new T.SphereGeometry(.2, 16, 12), 0, .28, 0));
    for (let i = 0; i < 3; i++) A('trim', tr(new T.TorusGeometry(.3, .025, 6, 24), 0, .28, 0, PI / 2, 0, 0).rotateY(i * PI / 3).rotateX(i ? .9 : 0));
  },
  mine(A) {
    A('dark', tr(rbox(.84, .3, .84, .05), 0, -.34, 0)); A('paint', tr(rbox(.7, .4, .7, .06), 0, 0, 0));
    for (const sx of [-.17, .17]) for (const sz of [-.17, .17]) { A('dark', tr(new T.CylinderGeometry(.13, .13, .06, 12), sx, .22, sz)); A('glow', tr(new T.SphereGeometry(.04, 8, 6), sx, .26, sz)); }
    A('trim', tr(rbox(.74, .06, .1, .02), 0, .12, .36));
  },
});
function empFire(r, p) {
  const c = p.wpos; Sfx.play('zap'); cam.shake = Math.max(cam.shake, .4); flash.position.copy(c); flash.intensity = Math.max(flash.intensity, 70);
  for (let i = 0; i < 40; i++) { const a = rnd(2 * PI); PA.emit(c.x, c.y, c.z, Math.cos(a) * 16, rnd(-4, 4), Math.sin(a) * 16, .5, .4, .05, .55, .8, 1, 1, 0, 1.2); }
  for (const o of Battle.robots) {
    if (o === r || !o.alive || o.center.distanceTo(c) > 9.5) continue; fxBolt([c.clone(), o.center.clone()]);
    o.jam = 2.8; o.stun = Math.max(o.stun, .6); if (Net.role !== 'client') { o.shield = 0; o.shieldCd = 5; }
    for (const q of o.parts) if (q.tn && q.tn.mode) tnRelease(o, q.tn);
    if (o.stats.mode === 'fly') o.push.y -= 8;
  }
  for (let i = Battle.proj.length - 1; i >= 0; i--) { const q = Battle.proj[i]; if (q.k === 'missile' && q.owner !== r && q.pos.distanceTo(c) < 9.5) { fxSparks(q.pos, 5, .6, .8, 1); scene.remove(q.m); Battle.proj.splice(i, 1); } }
}
function addMine(r, p) {
  if (!GEO.mine) { GEO.mine = new T.CylinderGeometry(.4, .55, .2, 14); MAT.mine = new T.MeshStandardMaterial({ color: 0x1c1e22, metalness: .7, roughness: .5, emissive: 0xff3b1f, emissiveIntensity: 0 }); }
  const m = new T.Mesh(GEO.mine, MAT.mine); m.position.set(p.wpos.x, floorAt(r.pos.x, r.pos.z, r.pos.y + .5) + .1, p.wpos.z); m.castShadow = true; scene.add(m);
  Battle.mines.push({ pos: m.position, owner: r, arm: .9, life: 45, m, w: p.def.w }); Sfx.play('latch', 80);
  const mine = Battle.mines.filter(x => x.owner === r); if (mine.length > 6) boomMine(mine[0], true);
}
function boomMine(mn, quiet) { const i = Battle.mines.indexOf(mn); if (i < 0) return; Battle.mines.splice(i, 1); scene.remove(mn.m); if (!quiet) blast(V(mn.pos.x, mn.pos.y + .3, mn.pos.z), mn.w.splash, mn.w.dmg, mn.owner, null, null); }
function mineTick(dt) {
  Battle.dk = 'mine';
  if (MAT.mine) MAT.mine.emissiveIntensity = Math.sin(Battle.time * 9) > .6 ? 3 : .2;   // armed mines blink
  for (const mn of Battle.mines.slice()) {
    mn.arm -= dt; mn.life -= dt; if (mn.life <= 0) { boomMine(mn, true); continue; } if (mn.arm > 0) continue;
    for (const o of Battle.robots) if (o.alive && o !== mn.owner && Math.abs(o.pos.y - mn.pos.y) < 2.5 && Math.hypot(o.pos.x - mn.pos.x, o.pos.z - mn.pos.z) < 2.2 + Math.min(1.5, o.stats.radius * .4)) { boomMine(mn); break; }
  }
}
