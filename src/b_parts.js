// Parts catalogue, procedural part models, and the stat model shared by workshop and battle.
// orient: how a part faces when placed. none | normal (out of the face you click) | forward | side (axle outwards) | down
const PARTS = {
  core:    { name: 'Core', cat: 'Structure', cost: 0, mass: 3, hp: 300, orient: 'none', desc: 'The heart of the machine. Lose it and the fight is over.' },
  frame:   { name: 'Frame', cat: 'Structure', cost: 10, mass: 1, hp: 55, orient: 'none', desc: 'Light chassis block. Cheap, and everything bolts onto it.' },
  armor:   { name: 'Armour Plate', cat: 'Structure', cost: 28, mass: 3.2, hp: 190, orient: 'none', desc: 'Thick plate. Soaks up fire and weighs a great deal.' },
  strut:   { name: 'Strut', cat: 'Structure', cost: 5, mass: .4, hp: 24, orient: 'none', desc: 'Featherweight lattice for reach without mass.' },
  wheel:   { name: 'Wheel', cat: 'Mobility', cost: 30, mass: 1.4, hp: 60, orient: 'side', drive: 11, vcap: 15, ground: .72, desc: 'Fast drive wheel. Mount it on a side so it reaches the floor.' },
  tread:   { name: 'Track Pod', cat: 'Mobility', cost: 55, mass: 3, hp: 150, orient: 'side', drive: 21, vcap: 8.5, ground: .66, desc: 'Slow, strong and hard to kill. Carries heavy builds.' },
  hover:   { name: 'Hover Pad', cat: 'Mobility', cost: 60, mass: 1.2, hp: 45, orient: 'down', hover: 13, desc: 'Floats the machine clear of the floor. Each pad carries 13 t.' },
  rotor:   { name: 'Rotor', cat: 'Mobility', cost: 70, mass: 1.4, hp: 55, orient: 'normal', thrust: 12, pull: true, desc: 'Pulls where it points. Aim it up to fly: each one lifts 12 t.' },
  jet:     { name: 'Thruster', cat: 'Mobility', cost: 55, mass: 1.2, hp: 42, orient: 'normal', thrust: 14, desc: 'Pushes away from its nozzle. Nozzle back for speed, nozzle down for lift.' },
  wing:    { name: 'Wing', cat: 'Mobility', cost: 18, mass: .5, hp: 28, orient: 'side', wing: 5, desc: 'Adds lift to a machine that already flies.' },
  leg:     { name: 'Spider Leg', cat: 'Mobility', cost: 40, mass: 1.1, hp: 45, orient: 'side', drive: 9, vcap: 11, ground: 1.2, reach: 1.05, leg: 5, desc: 'Walks on planted feet and soaks up falls. Every leg lost makes the machine slower.' },
  tentacle: { name: 'Tentacle', cat: 'Mobility', cost: 90, mass: 2, hp: 55, orient: 'normal', tentacle: 14, desc: 'Grabs an enemy and reels it in. Whichever machine is lighter or has less footing is the one that moves.' },
  gun:     { name: 'Autocannon', cat: 'Weapons', cost: 60, mass: 1.8, hp: 50, orient: 'forward', muzzle: 1, w: { kind: 'bullet', range: 34, cone: 50, rof: 5, dmg: 6, speed: 75, spread: .028 }, desc: 'Rapid fire at medium range. Tracks targets through a wide arc.' },
  cannon:  { name: 'Heavy Cannon', cat: 'Weapons', cost: 125, mass: 4.5, hp: 85, orient: 'forward', muzzle: 1.75, w: { kind: 'shell', range: 46, cone: 28, rof: .45, dmg: 62, splash: 2.4, speed: 58, spread: .012 }, desc: 'One heavy shell every two seconds. Long reach, splash damage.' },
  mortar:  { name: 'Lobber', cat: 'Weapons', cost: 85, mass: 2.6, hp: 60, orient: 'forward', muzzle: .7, w: { kind: 'bomb', range: 46, minRange: 9, cone: 180, rof: .42, dmg: 64, splash: 3.2 }, desc: 'Throws bombs over anything, in any direction. Cannot hit aircraft.' },
  missile: { name: 'Missile Pod', cat: 'Weapons', cost: 130, mass: 2.4, hp: 50, orient: 'forward', muzzle: .6, w: { kind: 'missile', range: 55, cone: 180, rof: .5, dmg: 34, splash: 1.7, speed: 26 }, desc: 'Homing rockets that chase flyers and runners alike.' },
  laser:   { name: 'Lance Laser', cat: 'Weapons', cost: 140, mass: 2, hp: 45, orient: 'forward', muzzle: .62, w: { kind: 'beam', range: 28, cone: 60, dps: 30 }, desc: 'Instant, never misses, burns steadily.' },
  flamer:  { name: 'Flame Jet', cat: 'Weapons', cost: 70, mass: 2, hp: 50, orient: 'forward', muzzle: .95, w: { kind: 'flame', range: 9, cone: 38, dps: 44, kick: 16 }, desc: 'Short reach, brutal up close. Its kick shoves the machine the other way: point it backward for a booster.' },
  saw:     { name: 'Buzz Saw', cat: 'Weapons', cost: 45, mass: 1.6, hp: 95, orient: 'forward', spinAxis: 'x', w: { kind: 'melee', range: 1.25, dps: 85 }, desc: 'Chews through whatever it touches.' },
  spike:   { name: 'Ram Spike', cat: 'Weapons', cost: 20, mass: 1, hp: 120, orient: 'forward', w: { kind: 'ram', range: 1.3, dps: 16 }, desc: 'Hits harder the faster you ram.' },
  arc:     { name: 'Arc Whip', cat: 'Weapons', cost: 110, mass: 1.8, hp: 45, orient: 'forward', muzzle: .9, w: { kind: 'arc', range: 13, cone: 75, rof: .7, dmg: 30, chain: 2, stun: 1.1 }, desc: 'Lightning that jumps from part to part, ignores shields and staggers whatever it hits.' },
  well:    { name: 'Gravity Well', cat: 'Support', cost: 150, mass: 2.6, hp: 55, orient: 'none', w: { kind: 'well', range: 34, cone: 180, rof: .11, dmg: 0, pull: 26, life: 3.6, radius: 10 }, desc: 'Lobs a singularity that drags machines, wreckage and incoming shells toward it.' },
  shield:  { name: 'Aegis Projector', cat: 'Support', cost: 110, mass: 2, hp: 50, orient: 'none', shield: 400, desc: 'Projects a bubble that absorbs 400 damage, then recharges.' },
};
const CATS = ['Structure', 'Mobility', 'Weapons', 'Support'];
// Toughness is scaled in one place so fights last long enough to watch.
const HP_SCALE = 2.6;
for (const k in PARTS) PARTS[k].hp = Math.round(PARTS[k].hp * HP_SCALE / 5) * 5;

// A(mat, geo) adds to the fixed body, S to the spinning group, M to the aiming group.
const MODELS = {
  core(A) {
    A('dark', rbox(.9, .9, .9, .08));
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) A('paint', tr(rbox(.2, 1, .2, .04), sx * .4, 0, sz * .4));
    for (const d of [0, 1, 2, 4, 5]) { A('glow', face(zcyl(.2, .2, .04, 20), d, .46)); A('trim', face(new T.TorusGeometry(.24, .035, 8, 24), d, .46)); }
  },
  frame(A) {
    A('paint', rbox(.98, .98, .98, .07));
    for (let d = 0; d < 6; d++) A('dark', face(rbox(.6, .6, .03, .012), d, .485));
  },
  armor(A) {
    A('dark', rbox(1, 1, 1, .05));
    for (let d = 0; d < 6; d++) {
      A('steel', face(rbox(.82, .82, .06, .025), d, .49));
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) A('trim', face(tr(zcyl(.05, .05, .03, 6), sx * .3, sy * .3, 0), d, .525));
    }
  },
  strut(A) {
    const t = .09;
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      A('steel', tr(new T.BoxGeometry(t, 1, t), a * .45, 0, b * .45)); A('steel', tr(new T.BoxGeometry(1, t, t), 0, a * .45, b * .45)); A('steel', tr(new T.BoxGeometry(t, t, 1), a * .45, b * .45, 0));
    }
    A('trim', new T.OctahedronGeometry(.2));
    for (let d = 0; d < 6; d++) A('steel', face(zcyl(.04, .04, .5, 6), d, .25));
  },
  wheel(A, S) {
    A('dark', tr(rbox(.5, .5, .6, .05), 0, 0, -.2)); A('steel', tr(zcyl(.09, .09, .5, 10), 0, 0, .1));
    S('rubber', tr(lathe([[.42, -.2], [.62, -.21], [.7, -.15], [.72, 0], [.7, .15], [.62, .21], [.42, .2]], 28).rotateX(PI / 2), 0, 0, .22));
    S('trim', tr(zcyl(.44, .44, .34, 24), 0, 0, .22)); S('dark', tr(zcyl(.34, .34, .02, 24), 0, 0, .395));
    for (let i = 0; i < 5; i++) S('trim', new T.BoxGeometry(.09, .3, .03).translate(0, .18, 0).rotateZ(i * 2 * PI / 5).translate(0, 0, .405));
    S('paint', tr(zcyl(.1, .13, .08, 12), 0, 0, .43));
  },
  tread(A) {
    const L = .7, R = .43, cy = -.2, s = new T.Shape();
    s.moveTo(-L, cy - R); s.lineTo(L, cy - R); s.absarc(L, cy, R, -PI / 2, PI / 2, false); s.lineTo(-L, cy + R); s.absarc(-L, cy, R, PI / 2, PI * 1.5, false);
    A('rubber', tr(prism(s, .5, .03), 0, 0, .15));
    A('paint', tr(rbox(1.5, .16, .58, .04), 0, cy + R + .09, .15)); A('dark', tr(rbox(.6, .6, .5, .05), 0, 0, -.22));
    A('dark', tr(rbox(1.5, .5, .04, .015), 0, cy, .405));
    for (const x of [-.7, -.23, .23, .7]) { A('steel', tr(zcyl(.2, .2, .06, 14), x, cy, .43)); A('trim', tr(zcyl(.07, .07, .08, 8), x, cy, .44)); }
  },
  hover(A) {
    A('paint', tr(rbox(.96, .96, .4, .06), 0, 0, -.28)); A('dark', tr(zcyl(.5, .42, .3, 24), 0, 0, .05));
    A('trim', tr(new T.TorusGeometry(.5, .05, 8, 28), 0, 0, .2)); A('glow', tr(zcyl(.4, .4, .04, 24), 0, 0, .2));
  },
  rotor(A, S) {
    A('paint', tr(rbox(.6, .6, .5, .06), 0, 0, -.25)); A('dark', tr(zcyl(.16, .2, .5, 12), 0, 0, .2));
    S('steel', tr(zcyl(.1, .1, .12, 10), 0, 0, .5)); S('trim', tr(zcyl(.01, .1, .14, 10), 0, 0, .63));
    for (let i = 0; i < 3; i++) S('dark', new T.BoxGeometry(.17, 1.45, .025).rotateY(.16).translate(0, .8, 0).rotateZ(i * 2 * PI / 3).translate(0, 0, .5));
  },
  jet(A) {
    A('paint', tr(rbox(.8, .8, .5, .06), 0, 0, -.24)); A('trim', tr(zcyl(.3, .3, .08, 20), 0, 0, .03));
    A('dark', tr(lathe([[.2, 0], [.24, .12], [.33, .3], [.4, .5], [.36, .5], [.29, .3], [.2, .12], [.16, 0]], 22).rotateX(PI / 2), 0, 0, .05));
    A('glow', tr(zcyl(.19, .19, .02, 16), 0, 0, .13));
  },
  wing(A) {
    const s = new T.Shape(); s.moveTo(-.45, -.5); s.lineTo(.45, -.5); s.lineTo(.24, 1.35); s.lineTo(-.24, 1.35); s.closePath();
    A('paint', prism(s, .09, .03).rotateX(PI / 2)); A('dark', tr(rbox(.5, .3, .4, .04), 0, 0, -.3)); A('trim', tr(rbox(.5, .1, .06, .02), 0, 0, 1.36));
  },
  leg(A) { A('paint', tr(rbox(.6, .5, .6, .06), 0, 0, -.2)); A('dark', tr(zcyl(.16, .2, .3, 12), 0, 0, .12)); A('trim', tr(new T.SphereGeometry(.2, 14, 10), 0, 0, .3)); },
  tentacle(A) { A('dark', tr(rbox(.8, .8, .4, .06), 0, 0, -.3)); A('trim', tr(new T.TorusGeometry(.27, .06, 8, 22), 0, 0, -.08)); A('paint', tr(zcyl(.22, .3, .3, 16), 0, 0, .05)); },
  gun(A, S, M) {
    A('dark', tr(rbox(.8, .36, .8, .05), 0, -.3, 0)); A('steel', tr(new T.CylinderGeometry(.3, .34, .14, 20), 0, -.08, 0));
    M('paint', tr(rbox(.5, .42, .64, .06), 0, .2, 0)); M('trim', tr(rbox(.2, .06, .3, .02), 0, .44, -.05));
    for (const sx of [-.12, .12]) { M('steel', tr(zcyl(.05, .05, .7, 10), sx, .2, .62)); M('dark', tr(zcyl(.07, .07, .12, 10), sx, .2, .95)); }
    return { aimPivot: V(0, .2, 0) };
  },
  cannon(A, S, M) {
    A('dark', tr(rbox(.92, .3, .92, .05), 0, -.34, 0)); A('steel', tr(new T.CylinderGeometry(.38, .42, .12, 24), 0, -.14, 0));
    M('paint', tr(rbox(.74, .5, .86, .07), 0, .16, -.02)); M('dark', tr(rbox(.4, .36, .2, .04), 0, .16, .46));
    M('steel', tr(zcyl(.1, .13, 1.1, 14), 0, .16, 1.05)); M('dark', tr(zcyl(.16, .16, .24, 14), 0, .16, 1.6));
    M('trim', tr(zcyl(.145, .145, .06, 14), 0, .16, .62)); M('trim', tr(new T.CylinderGeometry(.16, .16, .05, 14), .15, .43, -.15));
    return { aimPivot: V(0, .16, 0) };
  },
  mortar(A) {
    A('dark', tr(rbox(.9, .3, .9, .05), 0, -.34, 0)); A('paint', tr(rbox(.7, .3, .5, .05), 0, -.1, -.14));
    A('steel', tr(zcyl(.25, .27, .9, 18), 0, .15, .12, -.96, 0, 0));
    A('trim', tr(new T.TorusGeometry(.27, .04, 8, 20), 0, .5, .365, -.96, 0, 0)); A('trim', tr(new T.TorusGeometry(.28, .035, 8, 20), 0, .15, .12, -.96, 0, 0));
    A('dark', tr(zcyl(.2, .2, .02, 14), 0, .525, .382, -.96, 0, 0));
  },
  missile(A) {
    A('dark', tr(rbox(.8, .3, .8, .05), 0, -.34, 0)); A('paint', tr(rbox(.84, .56, .8, .06), 0, .1, 0, -.3, 0, 0));
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
      A('dark', tr(tr(zcyl(.15, .15, .06, 14), sx * .2, sy * .13, .41), 0, .1, 0, -.3, 0, 0));
      A('trim', tr(tr(new T.TorusGeometry(.15, .025, 6, 16), sx * .2, sy * .13, .44), 0, .1, 0, -.3, 0, 0));
    }
  },
  laser(A, S, M) {
    A('dark', tr(rbox(.8, .3, .8, .05), 0, -.34, 0)); A('trim', tr(new T.CylinderGeometry(.28, .32, .16, 20), 0, -.12, 0));
    M('steel', tr(zcyl(.2, .22, .8, 18), 0, .16, .1)); for (const z of [-.15, 0, .15, .3]) M('dark', tr(zcyl(.27, .27, .04, 18), 0, .16, z));
    M('paint', tr(rbox(.3, .2, .5, .04), 0, .4, -.05)); M('glow', tr(zcyl(.14, .17, .06, 16), 0, .16, .52)); M('trim', tr(new T.TorusGeometry(.19, .03, 8, 20), 0, .16, .5));
    return { aimPivot: V(0, .16, 0) };
  },
  flamer(A, S, M) {
    A('dark', tr(rbox(.8, .3, .8, .05), 0, -.34, 0)); A('steel', tr(new T.CylinderGeometry(.26, .3, .14, 18), 0, -.12, 0));
    M('trim', tr(zcyl(.17, .17, .5, 14), -.2, .14, -.05)); M('trim', tr(new T.SphereGeometry(.17, 12, 8), -.2, .14, .2)); M('trim', tr(new T.SphereGeometry(.17, 12, 8), -.2, .14, -.3));
    M('paint', tr(rbox(.3, .34, .6, .05), .14, .14, 0)); M('dark', tr(zcyl(.07, .09, .6, 12), .14, .14, .55)); M('steel', tr(zcyl(.12, .1, .14, 12), .14, .14, .85)); M('glow', tr(zcyl(.05, .05, .02, 8), .14, .14, .925));
    return { aimPivot: V(0, .14, 0) };
  },
  saw(A, S) {
    A('dark', tr(rbox(.6, .6, .5, .05), 0, 0, -.25)); for (const sx of [-.12, .12]) A('steel', tr(rbox(.06, .2, .72, .02), sx, 0, .2));
    const n = 18, s = new T.Shape();
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + .72) / n * 2 * PI; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * .72, Math.sin(a) * .72); s.lineTo(Math.cos(b) * .6, Math.sin(b) * .6); }
    s.closePath();
    S('steel', prism(s, .04).rotateY(PI / 2).translate(0, 0, .5)); S('trim', new T.CylinderGeometry(.15, .15, .2, 14).rotateZ(PI / 2).translate(0, 0, .5));
    return { spinPivot: V(0, 0, .5) };
  },
  spike(A) {
    A('dark', tr(rbox(.8, .8, .3, .05), 0, 0, -.35)); A('trim', tr(zcyl(.3, .34, .1, 16), 0, 0, -.16)); A('steel', tr(zcyl(.012, .3, 1.2, 16), 0, 0, .48));
  },
  arc(A, S, M) {
    A('dark', tr(rbox(.8, .3, .8, .05), 0, -.34, 0)); A('steel', tr(new T.CylinderGeometry(.24, .3, .14, 18), 0, -.12, 0));
    M('paint', tr(rbox(.36, .3, .5, .05), 0, .14, -.12)); M('dark', tr(zcyl(.07, .09, .7, 10), 0, .14, .4));
    for (const z of [.2, .34, .48, .62]) M('trim', tr(new T.TorusGeometry(.15, .035, 6, 18), 0, .14, z));
    M('glow', tr(new T.SphereGeometry(.12, 12, 8), 0, .14, .82));
    for (const sx of [-.2, .2]) M('steel', tr(zcyl(.02, .04, .5, 6), sx, .14, .6, 0, -sx * 1.2, 0));
    return { aimPivot: V(0, .14, 0) };
  },
  well(A) {
    A('dark', tr(rbox(.84, .3, .84, .05), 0, -.34, 0)); A('paint', tr(new T.CylinderGeometry(.3, .36, .2, 20), 0, -.1, 0));
    A('dark', tr(new T.SphereGeometry(.3, 20, 14), 0, .22, 0)); A('glow', tr(new T.TorusGeometry(.31, .02, 6, 28), 0, .22, 0, PI / 2, 0, 0));
    for (const r of [[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]]) A('trim', tr(new T.TorusGeometry(.4, .03, 8, 28), 0, .22, 0, r[0], r[1], r[2]));
  },
  shield(A) {
    A('dark', tr(rbox(.84, .3, .84, .05), 0, -.34, 0)); A('steel', tr(new T.CylinderGeometry(.14, .3, .3, 16), 0, -.06, 0)); A('glow', tr(new T.SphereGeometry(.24, 20, 14), 0, .22, 0));
    A('trim', tr(new T.TorusGeometry(.34, .025, 8, 28), 0, .22, 0, PI / 2, 0, 0)); A('trim', tr(new T.TorusGeometry(.34, .025, 8, 28), 0, .22, 0, .5, 0, .7));
  },
};

// ---------- limbs: jointed parts posed every frame (legs by two-bone IK, tentacles along a sagging curve) ----------
const YV = V(0, 1, 0), _la = V(), _lb = V(), _lf = V(), LEG_PTS = [V(), V(), V()], TEN_PTS = Array.from({ length: 9 }, () => V());
function addLimb(node, mats, radii) {
  if (!GEO.seg) GEO.seg = new T.CylinderGeometry(.75, 1, 1, 8);
  node.userData.limb = radii.map((r, i) => { const m = new T.Mesh(GEO.seg, mats[i % mats.length]); m.castShadow = true; m.userData.r = r; node.add(m); return m; });
}
function poseLimb(node, pts) {
  const L = node.userData.limb;
  for (let i = 0; i < L.length; i++) { const a = pts[i], m = L[i]; _la.subVectors(pts[i + 1], a); const len = _la.length() || .001; m.position.copy(a).addScaledVector(_la, .5); m.quaternion.setFromUnitVectors(YV, _la.divideScalar(len)); m.scale.set(m.userData.r, len, m.userData.r); }
}
function poseLeg(node, foot) {
  const H = LEG_PTS[0].set(0, 0, .3), K = LEG_PTS[1], F = LEG_PTS[2].copy(foot), L1 = 1.5, L2 = 2.1;
  _lb.subVectors(F, H); let d = _lb.length() || 1; const dc = clamp(d, .6, L1 + L2 - .05); _lb.divideScalar(d); if (d !== dc) F.copy(H).addScaledVector(_lb, dc); d = dc;
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
  K.copy(H).addScaledVector(_lb, a); _lf.set(0, 1, 0).addScaledVector(_lb, -_lb.y); if (_lf.lengthSq() < 1e-4) _lf.set(0, 0, 1); K.addScaledVector(_lf.normalize(), h);   // knee bends toward the body's up
  poseLimb(node, LEG_PTS);
}
function poseTentacle(node, tip, slack, time) {
  for (let i = 0; i < 9; i++) {
    const u = i / 8, p = TEN_PTS[i];
    if (tip) p.set(tip.x * u, tip.y * u - Math.sin(u * PI) * slack, .25 + (tip.z - .25) * u);
    else p.set(Math.sin(u * 3 + time * 1.7) * .45 * u, Math.sin(u * 2.4 + time * 1.3) * .5 * u + u * .5, .25 + u * 2.3);
  }
  poseLimb(node, TEN_PTS);
}

const _pg = {};
function partGeo(t) {
  if (_pg[t]) return _pg[t];
  const b = {}, s = {}, a = {}, add = o => (m, g) => { (o[m] || (o[m] = [])).push(g); };
  const meta = MODELS[t](add(b), add(s), add(a)) || {};
  const fin = (o, piv) => { const out = {}; let any = false; for (const m in o) { const g = merge(o[m]); if (piv) g.translate(-piv.x, -piv.y, -piv.z); out[m] = g; any = true; } return any ? out : null; };
  return _pg[t] = { body: fin(b), spin: fin(s, meta.spinPivot), aim: fin(a, meta.aimPivot), meta };
}
// Builds the scene node for one part. With a ghost material it becomes a flat placement preview.
function makePartNode(t, livery, ghost) {
  const P = partGeo(t), m = ghost ? null : mats(livery), node = new T.Group();
  const fill = (bk, parent) => { for (const k in bk) { const mesh = new T.Mesh(bk[k], ghost || m[k]); mesh.castShadow = mesh.receiveShadow = !ghost; parent.add(mesh); } };
  fill(P.body, node);
  for (const kind of ['spin', 'aim']) if (P[kind]) { const g = new T.Group(), piv = P.meta[kind + 'Pivot']; if (piv) g.position.copy(piv); fill(P[kind], g); node.add(g); node.userData[kind] = g; }
  if (!ghost) {
    if (PARTS[t].pull) { const d = new T.Mesh(GEO.blur, MAT.blur); d.position.z = .5; d.scale.setScalar(PARTS[t].blur || 1); d.visible = false; node.add(d); node.userData.blur = d; }
    if (PARTS[t].thrust && !PARTS[t].pull) { const f = new T.Mesh(GEO.flame, MAT.flame); f.position.z = .5; f.userData.k = PARTS[t].flame || 1; f.visible = false; node.add(f); node.userData.flame = f; }
  }
  if (PARTS[t].leg) { addLimb(node, ghost ? [ghost] : [m.dark, m.steel], PARTS[t].limb || [.13, .085]); poseLeg(node, _lf.set(0, -1.2, 1.7).clone()); }
  if (t === 'tentacle') { addLimb(node, ghost ? [ghost] : [m.dark, m.trim], [.2, .18, .16, .14, .12, .1, .085, .07]); poseTentacle(node, null, 0, 0); }
  return node;
}
function renderThumbs() {
  const sc = new T.Scene(); sc.environment = scene.environment;
  const l = new T.DirectionalLight(0xfff0dc, 3.2); l.position.set(2, 4, 3); sc.add(l, new T.AmbientLight(0xffffff, .5));
  const c2 = new T.PerspectiveCamera(28, 1, .1, 50), S = 128, cv = document.createElement('canvas'), g = cv.getContext('2d'), out = {};
  cv.width = cv.height = S; renderer.setPixelRatio(1); renderer.setSize(S, S, false); renderer.setClearColor(0, 0);
  for (const t in PARTS) {
    const n = makePartNode(t, { paint: 0xc5302a, trim: 'brass' }); sc.add(n);
    const bb = new T.Box3().setFromObject(n), c = bb.getCenter(V()), r = bb.getSize(V()).length() / 2;
    c2.position.set(c.x + r * 1.9, c.y + r * 1.6, c.z + r * 2.5); c2.lookAt(c);
    renderer.render(sc, c2); g.clearRect(0, 0, S, S); g.drawImage(renderer.domElement, 0, 0); out[t] = cv.toDataURL(); sc.remove(n);
  }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); resize(); return out;
}

// ---------- the stat model ----------
// Works on any list of {t,x,y,z,d[,hp,dead]}: blueprint parts in the workshop, live parts in battle.
function computeStats(parts, doctrine) {
  let mass = 0, hp = 0, cost = 0, low = 1e9, n = 0, core = null;
  for (const p of parts) {
    if (p.dead) continue; const d = PARTS[p.t]; n++; mass += d.mass; hp += p.hp === undefined ? d.hp : Math.max(0, p.hp); cost += d.cost; if (p.t === 'core') core = p;
    const ext = (d.ground && (DIRS[p.d].y === 0 || d.omni)) ? d.ground : .5; if (p.y - ext < low) low = p.y - ext;
  }
  if (!n) return null;
  let legs = 0, carry = 0, tent = 0, drive = 0, vsum = 0, fwd = 0, lift = 0, hov = 0, wing = 0, dps = 0, maxR = 0, minR = 1e9, melee = 0, ranged = 0, wx = 0, wz = 0, shield = 0, radius = 0, lifters = 0;
  const cx = core ? core.x : 0, cy = core ? core.y : 0, cz = core ? core.z : 0;
  for (const p of parts) {
    if (p.dead) continue; const d = PARTS[p.t], v = DIRS[p.d];
    radius = Math.max(radius, Math.hypot(p.x - cx, p.y - cy, p.z - cz));
    if (d.drive && (v.y === 0 || d.omni) && p.y - d.ground <= low + (d.reach || .2)) { const k = v.x || d.omni ? 1 : .5; drive += d.drive * k; vsum += d.vcap * d.drive * k; if (d.leg) { legs++; carry += d.leg; } }
    if (d.thrust) { const s = d.pull ? 1 : -1; fwd += Math.max(0, v.z * s) * d.thrust; lift += Math.max(0, v.y * s) * d.thrust; lifters++; }
    if (d.wing && v.y === 0) wing += d.wing; if (d.hover) hov += d.hover; if (d.tentacle) tent++; if (d.shield) shield += d.shield;
    if (d.w) {
      const w = d.w, q = w.dps || w.dmg * w.rof; dps += q;
      if (w.kind === 'melee' || w.kind === 'ram') melee += q;
      else if (q > 0) { ranged += q; maxR = Math.max(maxR, w.range); minR = Math.min(minR, w.range); if (w.cone < 170) { wx += v.x * q; wz += v.z * q; } }
    }
  }
  const X = statMods(parts); fwd *= X.thrustK; lift = lift * X.thrustK + X.float;   // fuel tanks, gas cells
  if (lift > 0) lift += Math.min(wing, lift * .6);
  const mode = lift > mass * 1.05 ? 'fly' : hov + lift >= mass ? 'hover' : drive > 0 ? 'ground' : 'static';
  let speed, turn, accel;
  if (mode === 'fly') { speed = clamp(7 + 5 * (lift / mass - 1) + 5 * fwd / mass, 5, 18); turn = 2.2; accel = 2.8; }
  else if (mode === 'hover') { speed = clamp(3 + 4 * ((hov + lift) / mass - 1) + 5 * fwd / mass, 3, 13); turn = 2.2; accel = 2; }
  else if (mode === 'ground') { speed = Math.min(vsum / drive, 4.5 * drive / mass) + 4 * fwd / mass; turn = clamp(2.2 * drive / mass, .5, 2.8); accel = clamp(2.5 * drive / mass + 1, 1.5, 7); }
  else { speed = fwd / mass > .5 ? 3.5 * fwd / mass : 0; turn = .35; accel = 1.5; }
  turn *= X.turnK;
  const wYaw = Math.hypot(wx, wz) > ranged * .25 ? Math.atan2(wx, wz) : 0, doc = doctrine || 'auto';
  let pref;
  if (!ranged || doc === 'brawler') pref = 0; else if (doc === 'marksman') pref = maxR * .85; else if (doc === 'skirmisher') pref = minR * .6; else pref = melee > ranged ? 0 : minR * .65;
  return { mass, hp, cost, low, n, drive, fwd, lift, hov, lifters, mode, speed, turn, accel, dps, maxRange: maxR, melee, ranged, wYaw, pref, x: X, shield, legs, tent, climb: legs >= 4 && carry >= mass, radius: radius + .75 };
}
