// Content pack: 80 more parts, 20 in each category. Most are driven by a few shared properties:
//   res    damage multipliers by class (k kinetic, e energy, x explosive, z electric)
//   mod    a passive that adds up across the machine (see statMods)
//   boom   [radius, damage] of the blast when the part is destroyed
const S_ = (name, cost, mass, hp, desc, extra) => Object.assign({ name, cat: 'Structure', cost, mass, hp, orient: 'none', desc }, extra);
const M_ = (name, cost, mass, hp, orient, desc, extra) => Object.assign({ name, cat: 'Mobility', cost, mass, hp, orient, desc }, extra);
const W_ = (name, cost, mass, hp, muzzle, w, desc, extra) => Object.assign({ name, cat: 'Weapons', cost, mass, hp, orient: 'forward', muzzle, w, desc }, extra);
const U_ = (name, cost, mass, hp, desc, extra) => Object.assign({ name, cat: 'Support', cost, mass, hp, orient: 'none', desc }, extra);
const PW = (kind, range, rof, extra) => Object.assign({ kind, power: 1, range, cone: 180, rof, dmg: 0 }, extra);
const PACK = {
  // ---- structure ----
  plate_l: S_('Light Plate', 16, 1.6, 100, 'Thin armour. Cheaper and lighter than a full plate.'),
  plate_h: S_('Bulwark Plate', 45, 6, 320, 'The thickest plate there is, and the heaviest.'),
  wedge: S_('Deflector Wedge', 24, 2, 150, 'Sloped steel. Bullets, shells and rams do about half damage to it.', { orient: 'forward', res: { k: .55 } }),
  mirror: S_('Mirror Plate', 30, 2, 120, 'Polished to shrug off lasers, cutters and flame: they do 30% damage.', { res: { e: .3 } }),
  ablat: S_('Ablative Tile', 30, 2.4, 150, 'Soaks up explosions. Bombs, missiles and mines do 40% damage.', { res: { x: .4 } }),
  insul: S_('Insulator', 26, 1.2, 90, 'Lightning cannot hurt it. Put it where the arcs land.', { res: { z: 0 } }),
  spikep: S_('Spiked Plate', 34, 3, 170, 'Armour that bites back at anything pressed against it.', { orient: 'forward', w: { kind: 'ram', range: 1.1, dps: 10, ramK: 8, reach: .7, rad: .85 } }),
  truss: S_('Long Truss', 6, .5, 40, 'Almost weightless reach. Almost no protection.'),
  ballast: S_('Ballast Block', 12, 8, 220, 'Dead weight. Makes you hard to shove and heavy in a ram.'),
  gascell: S_('Gas Cell', 26, .3, 30, 'Lifts 6 t. Enough of them and the machine floats. Pops easily.', { float: 6, boom: [2, 20] }),
  fuel: S_('Fuel Tank', 30, 1.4, 45, 'Each tank makes thrusters and rotors 25% stronger. It explodes when it goes.', { mod: 'fuel', boom: [3.2, 70] }),
  reactor: S_('Reactor', 60, 2.4, 70, 'Every weapon cycles 12% faster per reactor, up to four. A big bang if it is breached.', { mod: 'reactor', boom: [4.5, 110] }),
  gyro: S_('Gyroscope', 35, 1, 45, 'Turns the machine 25% faster each, up to double.', { mod: 'gyro' }),
  capac: S_('Capacitor', 40, 1.2, 45, 'Powers recharge 15% sooner per capacitor.', { mod: 'cap' }),
  sensor: S_('Sensor Mast', 35, .6, 30, 'Every weapon reaches 12% further per mast, up to four.', { mod: 'sensor' }),
  damper: S_('Shock Damper', 26, 1.2, 80, 'Takes a third off fall damage per damper.', { mod: 'damper' }),
  living: S_('Living Plate', 38, 1.6, 110, 'Knits itself back together at 6 a second.', { regen: 6 }),
  honey: S_('Honeycomb', 22, .8, 130, 'Strong for its weight. The efficient choice.'),
  glass: S_('Glass Block', 3, .6, 30, 'For looks. It will not stop anything.'),
  brace: S_('Core Brace', 26, 1.4, 140, 'Bolted against the core, each brace cuts damage to the core by 20%, up to three.', { mod: 'brace' }),
  // ---- mobility ----
  wheel_s: M_('Caster Wheel', 16, .7, 35, 'side', 'Small, cheap and light.', { drive: 6, vcap: 12, ground: .52 }),
  wheel_b: M_('Monster Wheel', 55, 2.6, 110, 'side', 'A metre tall. Lifts the hull high and pushes hard.', { drive: 16, vcap: 13, ground: 1 }),
  wheel_r: M_('Racing Slick', 38, 1.1, 40, 'side', 'The fastest wheel, and the flimsiest.', { drive: 9, vcap: 22, ground: .72 }),
  wheel_a: M_('Armoured Wheel', 44, 2.4, 140, 'side', 'A wheel that survives being shot at.', { drive: 10, vcap: 11, ground: .72 }),
  tread_l: M_('Scout Track', 40, 1.8, 90, 'side', 'A light track: quicker than a pod, weaker too.', { drive: 14, vcap: 11, ground: .6 }),
  tread_h: M_('Siege Track', 85, 5, 260, 'side', 'Carries a fortress, slowly.', { drive: 30, vcap: 6.5, ground: .78 }),
  ball: M_('Omni Ball', 36, 1.5, 70, 'down', 'Rolls any way it is mounted. No axle to line up.', { drive: 9, vcap: 13, ground: .7, omni: 1 }),
  leg_h: M_('Strider Leg', 60, 2, 90, 'side', 'A thick leg for heavy walkers.', { drive: 13, vcap: 9, ground: 1.2, reach: 1.05, leg: 9, limb: [.19, .13] }),
  leg_f: M_('Sprinter Leg', 34, .8, 30, 'side', 'A thin, fast leg. Fragile.', { drive: 8, vcap: 16, ground: 1.2, reach: 1.05, leg: 3, limb: [.09, .06] }),
  hover_b: M_('Lift Fan', 100, 2.2, 70, 'down', 'One fan carries 24 t.', { hover: 24 }),
  hover_s: M_('Skim Pad', 35, .6, 25, 'down', 'A small pad for 8 t.', { hover: 8 }),
  rotor_b: M_('Heavy Rotor', 130, 2.6, 80, 'normal', 'Lifts 22 t. Wide and easy to hit.', { thrust: 22, pull: true, blur: 1.5 }),
  rotor_s: M_('Micro Rotor', 40, .7, 25, 'normal', 'Lifts 6 t. Small enough to tuck away.', { thrust: 6, pull: true, blur: .6 }),
  jet_b: M_('Afterburner', 95, 2.4, 60, 'normal', 'Nearly twice a thruster.', { thrust: 26, flame: 1.5 }),
  jet_s: M_('Vernier Thruster', 28, .5, 25, 'normal', 'Half a thruster at half the weight.', { thrust: 7, flame: .6 }),
  wing_b: M_('Glider Wing', 34, .9, 40, 'side', 'Twice the lift of a wing, for machines that already fly.', { wing: 10 }),
  fin: M_('Delta Fin', 24, .4, 25, 'side', 'A little lift and 25% sharper turning.', { wing: 3, mod: 'gyro' }),
  spring: M_('Jump Spring', 45, 1.4, 60, 'down', 'Shift: hop straight up. Good for clearing fire pools and shockwaves.', { w: PW('jump', 6, .33, { noai: 1 }) }),
  dash: M_('Dash Booster', 60, 1.4, 45, 'normal', 'Shift: a short hard shove away from its nozzle.', { w: PW('dash', 22, .25, { minRange: 8 }) }),
  anchor: M_('Ground Anchor', 30, 3, 120, 'none', 'Wells, claws, repulsors and shoves move you 40% less per anchor.', { mod: 'grip' }),
  // ---- weapons ----
  minigun: W_('Minigun', 95, 2.6, 60, 1.05, { kind: 'bullet', range: 26, cone: 45, rof: 12, dmg: 3.2, speed: 80, spread: .05 }, 'Twelve rounds a second. Sprays more than it aims.'),
  sniper: W_('Marksman Rifle', 110, 2.4, 45, 1.5, { kind: 'bullet', range: 60, cone: 20, rof: .8, dmg: 48, speed: 140, spread: .004 }, 'One exact, hard shot at any distance. Narrow arc.'),
  shotgun: W_('Scattergun', 70, 2.2, 55, .9, { kind: 'bullet', range: 14, cone: 40, rof: 1.1, dmg: 5.5, speed: 60, spread: .12, pellets: 8 }, 'Eight pellets a blast. Brutal at arm’s length, useless far away.'),
  flak: W_('Flak Cannon', 100, 3, 65, 1.2, { kind: 'shell', range: 40, cone: 60, rof: 1.2, dmg: 26, splash: 3, speed: 60, spread: .03, prox: 2.6 }, 'Shells burst near whatever they pass. The answer to flyers.'),
  howitzer: W_('Siege Howitzer', 170, 6, 100, .9, { kind: 'bomb', range: 60, minRange: 14, cone: 180, rof: .18, dmg: 130, splash: 5 }, 'One enormous shell every five seconds. Cannot hit anything close or airborne.'),
  cluster: W_('Cluster Lobber', 115, 3, 60, .7, { kind: 'bomb', range: 44, minRange: 10, cone: 180, rof: .3, dmg: 24, splash: 2.2, cluster: 5 }, 'The bomb splits into five on landing.'),
  swarm: W_('Swarm Rack', 120, 2.6, 50, .6, { kind: 'missile', range: 45, cone: 180, rof: 2.2, dmg: 9, splash: 1.2, speed: 20 }, 'A stream of small homing rockets.'),
  torpedo: W_('Torpedo Tube', 160, 4, 70, .8, { kind: 'missile', range: 60, cone: 180, rof: .16, dmg: 120, splash: 3.2, speed: 14 }, 'One slow, heavy, homing warhead. Shoot it down or pay for it.'),
  pulse: W_('Pulse Laser', 95, 2, 50, .9, { kind: 'bullet', cls: 'e', range: 34, cone: 50, rof: 3, dmg: 11, speed: 110, spread: .008 }, 'Bolts of light: fast, accurate, and counted as energy damage.'),
  lance_h: W_('Heavy Lance', 200, 4.5, 70, 1.1, { kind: 'beam', range: 36, cone: 25, dps: 55 }, 'Nearly twice the laser, with half the arc.'),
  inferno: W_('Inferno Cannon', 115, 3.2, 70, 1, { kind: 'flame', range: 13, cone: 30, dps: 70, kick: 28 }, 'A bigger flame jet with a bigger kick.'),
  ripsaw: W_('Ripsaw', 90, 3, 150, 0, { kind: 'melee', range: 1.6, dps: 150, reach: 1.1, rad: 1.35 }, 'A saw the size of a wheel.', { spinAxis: 'x' }),
  drill: W_('Bore Drill', 65, 2, 110, 0, { kind: 'melee', range: 1.3, dps: 95, reach: .9, rad: 1 }, 'Grinds through whatever is in front of it.'),
  maul: W_('Maul', 85, 3.4, 130, 0, { kind: 'piston', range: 3.2, cone: 60, rof: .35, dmg: 45, punch: 170, charge: .5 }, 'Winds up, then lands one huge blow that throws the target back.'),
  joust: W_('Jousting Lance', 40, 1.6, 140, 0, { kind: 'ram', range: 2.2, dps: 30, ramK: 30, reach: 1.7, rad: .9 }, 'Long reach. Damage climbs steeply with speed.'),
  storm: W_('Storm Coil', 120, 2.2, 50, .9, { kind: 'arc', range: 10, cone: 90, rof: 1.4, dmg: 15, chain: 5, stun: .5 }, 'Weaker bolts that jump across five parts.'),
  tesla_b: W_('Tesla Tower', 150, 3.4, 80, 0, { kind: 'tesla', auto: 1, range: 10, cone: 180, rof: 1.6, dmg: 26 }, 'A bigger coil: further reach, harder zaps, no trigger.', { orient: 'none' }),
  cryomortar: W_('Cryo Mortar', 95, 2.6, 60, .7, { kind: 'bomb', range: 44, minRange: 8, cone: 180, rof: .3, dmg: 15, splash: 4, chillBlast: .6 }, 'Lobs a freezing burst that slows everything it catches.'),
  harpoon: W_('Harpoon Gun', 85, 2.4, 60, 1.1, { kind: 'bullet', range: 26, cone: 35, rof: .35, dmg: 40, speed: 55, spread: .01, yank: 18 }, 'Spears a machine and drags it toward you.'),
  disc: W_('Disc Launcher', 100, 2.4, 55, 1, { kind: 'bullet', range: 30, cone: 40, rof: .7, dmg: 30, speed: 40, spread: .01, pierce: 3 }, 'Fires a blade that keeps going through up to four parts.'),
  // ---- support ----
  shield_b: U_('Bastion Projector', 190, 4, 70, 'A 900-point shield. Heavy.', { shield: 900 }),
  shield_s: U_('Buckler Projector', 60, 1, 35, 'A light 180-point shield.', { shield: 180 }),
  phase: U_('Phase Capacitor', 70, 1.2, 40, 'Shields start recharging 1.2 s sooner and fill faster.', { mod: 'phase' }),
  cloak: U_('Cloak Field', 140, 1.8, 40, 'Shift: three seconds unseen. Nothing can lock on to you.', { w: PW('cloak', 30, .08) }),
  jammer: U_('Signal Jammer', 110, 1.6, 45, 'Shift: enemies within 14 m lose their lock and spray wide for four seconds.', { w: PW('jam', 14, .1) }),
  dronebay: U_('Repair Drone Bay', 100, 2, 50, 'Always mending: 14 a second on your most damaged part.', { mod: 'drone' }),
  ammo: U_('Ammo Feed', 60, 1.4, 45, 'Bullets, shells and blades hit 15% harder each, up to three.', { mod: 'ammo' }),
  lens: U_('Focus Lens', 60, 1, 35, 'Lasers, cutters and flame hit 15% harder each, up to three.', { mod: 'lens' }),
  amp: U_('Arc Amplifier', 60, 1.2, 40, 'Lightning hits 20% harder each, up to three.', { mod: 'amp' }),
  payload: U_('Payload Upgrade', 60, 1.6, 45, 'Bombs, missiles and mines hit 15% harder each, up to three.', { mod: 'payload' }),
  targeting: U_('Targeting Computer', 70, 1, 35, 'Weapons track 12 degrees wider each and spray 40% less.', { mod: 'target' }),
  pd: U_('Point Defence', 90, 1.6, 45, 'Shoots down a missile or bomb within 9 m every half second.', { pd: 1 }),
  smoke: U_('Smoke Launcher', 70, 1.4, 45, 'Shift: a cloud nobody can aim into from more than 6 m.', { w: PW('smoke', 24, .1) }),
  tractor: U_('Tractor Beam', 110, 2.2, 50, 'Hold fire to haul a machine toward you. The lighter one moves.', { orient: 'forward', muzzle: .8, w: { kind: 'tractor', range: 16, cone: 60, dps: 4 } }),
  stasis: U_('Stasis Projector', 150, 2.2, 45, 'Shift: freezes the target solid for nearly two seconds.', { w: PW('stasis', 18, .1) }),
  recall: U_('Recall Beacon', 90, 1.4, 40, 'Shift once to drop a beacon. Shift again to jump back to it.', { w: PW('recall', 999, .16, { noai: 1 }) }),
  sentry: U_('Sentry Pod', 120, 2.4, 50, 'Shift: drops a gun turret that fights for twelve seconds.', { w: PW('sentry', 30, .08) }),
  wall: U_('Barrier Wall', 100, 2, 50, 'Shift: throws up a wall of light ahead of you for six seconds.', { w: PW('wall', 20, .1) }),
  pin: U_('Gravity Anchor', 130, 2.4, 50, 'Shift: nails the target to the spot for three seconds. It can still shoot.', { w: PW('pin', 22, .1) }),
  berserk: U_('Berserk Core', 80, 1.4, 45, 'With the core under 35%, weapons run 40% faster and the machine 25% quicker.', { mod: 'berserk' }),
};
Object.assign(PARTS, PACK);
for (const k in PACK) PARTS[k].hp = Math.round(PARTS[k].hp * HP_SCALE / 5) * 5;
// AI designers may reach for these when spending spare budget (structure, weapons and support only).
const AI_EXTRA = { heavy: [], light: [] };
for (const k in PACK) { const d = PACK[k]; if (d.cat === 'Mobility' || k === 'glass' || k === 'recall' || k === 'gascell') continue; AI_EXTRA.heavy.push([k, .35]); if (d.mass <= 2.4) AI_EXTRA.light.push([k, .3]); }

// ---------- models ----------
const blk = (A, m1, m2, s = .98, fs = .62) => { A(m1, rbox(s, s, s, .07)); for (let d = 0; d < 6; d++) A(m2, face(rbox(fs, fs, .04, .015), d, s / 2 - .012)); };
const stub = (A, m = 'steel', r = .22, h = .2) => A(m, tr(new T.CylinderGeometry(r, r + .06, h, 18), 0, -.1, 0));
function wheelM(A, S, R, W, rim = 'trim') {
  A('dark', tr(rbox(.5, .5, .6, .05), 0, 0, -.2)); A('steel', tr(zcyl(.09, .09, .5, 10), 0, 0, .1)); const h = W / 2, z = .22;
  S('rubber', tr(lathe([[R * .58, -h], [R * .86, -h - .01], [R * .97, -h * .7], [R, 0], [R * .97, h * .7], [R * .86, h + .01], [R * .58, h]], 28).rotateX(PI / 2), 0, 0, z));
  S(rim, tr(zcyl(R * .6, R * .6, W * .85, 24), 0, 0, z)); S('dark', tr(zcyl(R * .47, R * .47, .02, 24), 0, 0, z + W * .43));
  for (let i = 0; i < 5; i++) S(rim, new T.BoxGeometry(.09, R * .42, .03).translate(0, R * .25, 0).rotateZ(i * 2 * PI / 5).translate(0, 0, z + W * .44)); S('paint', tr(zcyl(.1, .13, .08, 12), 0, 0, z + W * .46));
}
function treadM(A, L, R) {
  const cy = -.2, s = new T.Shape(); s.moveTo(-L, cy - R); s.lineTo(L, cy - R); s.absarc(L, cy, R, -PI / 2, PI / 2, false); s.lineTo(-L, cy + R); s.absarc(-L, cy, R, PI / 2, PI * 1.5, false);
  A('rubber', tr(prism(s, .5, .03), 0, 0, .15)); A('paint', tr(rbox(L * 2 + .1, .16, .58, .04), 0, cy + R + .09, .15)); A('dark', tr(rbox(.6, .6, .5, .05), 0, 0, -.22)); A('dark', tr(rbox(L * 2 + .1, R, .04, .015), 0, cy, .405));
  for (let i = 0; i < 4; i++) { const x = -L + i * L * 2 / 3; A('steel', tr(zcyl(R * .46, R * .46, .06, 14), x, cy, .43)); A('trim', tr(zcyl(R * .16, R * .16, .08, 8), x, cy, .44)); }
}
function rotorM(A, S, len, n, hub = .1) {
  A('paint', tr(rbox(.6, .6, .5, .06), 0, 0, -.25)); A('dark', tr(zcyl(.16, .2, .5, 12), 0, 0, .2)); S('steel', tr(zcyl(hub, hub, .12, 10), 0, 0, .5)); S('trim', tr(zcyl(.01, hub, .14, 10), 0, 0, .63));
  for (let i = 0; i < n; i++) S('dark', new T.BoxGeometry(.17, len, .025).rotateY(.16).translate(0, len / 2 + .07, 0).rotateZ(i * 2 * PI / n).translate(0, 0, .5));
}
function jetM(A, k) {
  A('paint', tr(rbox(.8, .8, .5, .06), 0, 0, -.24)); A('trim', tr(zcyl(.3 * k, .3 * k, .08, 20), 0, 0, .03));
  A('dark', tr(lathe([[.2 * k, 0], [.24 * k, .12], [.33 * k, .3], [.4 * k, .5], [.36 * k, .5], [.29 * k, .3], [.2 * k, .12], [.16 * k, 0]], 22).rotateX(PI / 2), 0, 0, .05)); A('glow', tr(zcyl(.19 * k, .19 * k, .02, 16), 0, 0, .13));
}
function wingM(A, len, root, tip) {
  const s = new T.Shape(); s.moveTo(-root, -.5); s.lineTo(root, -.5); s.lineTo(tip, len); s.lineTo(-tip, len); s.closePath();
  A('paint', prism(s, .09, .03).rotateX(PI / 2)); A('dark', tr(rbox(.5, .3, .4, .04), 0, 0, -.3)); A('trim', tr(rbox(tip * 2, .1, .06, .02), 0, 0, len + .01));
}
const hoverM = (A, r) => { A('paint', tr(rbox(.96, .96, .4, .06), 0, 0, -.28)); A('dark', tr(zcyl(r, r * .84, .3, 24), 0, 0, .05)); A('trim', tr(new T.TorusGeometry(r, .05, 8, 28), 0, 0, .2)); A('glow', tr(zcyl(r * .8, r * .8, .04, 24), 0, 0, .2)); };
const legM = A => { A('paint', tr(rbox(.6, .5, .6, .06), 0, 0, -.2)); A('dark', tr(zcyl(.16, .2, .3, 12), 0, 0, .12)); A('trim', tr(new T.SphereGeometry(.2, 14, 10), 0, 0, .3)); };
// A turret: fixed base, aiming housing, then whatever barrels the weapon needs.
function tur(A, M, w = .5, h = .42, l = .64) { A('dark', tr(rbox(.8, .34, .8, .05), 0, -.31, 0)); A('steel', tr(new T.CylinderGeometry(.3, .34, .14, 20), 0, -.09, 0)); M('paint', tr(rbox(w, h, l, .06), 0, .18, -.02)); return { aimPivot: V(0, .18, 0) }; }
const brl = (M, x, y, r, len, z0 = .3, mat = 'steel') => M(mat, tr(zcyl(r, r, len, 10), x, y, z0 + len / 2));
const lob = (A, m, r, len) => { BASE(A); A(m, tr(rbox(.7, .3, .5, .05), 0, -.1, -.14)); A('steel', tr(zcyl(r, r + .02, len, 18), 0, .15, .12, -.96, 0, 0)); A('trim', tr(new T.TorusGeometry(r + .02, .04, 8, 20), 0, .15 + len * .41, .12 + len * .28, -.96, 0, 0)); };
Object.assign(MODELS, {
  plate_l(A) { blk(A, 'paint', 'steel', .98, .7); },
  plate_h(A) { A('dark', rbox(1, 1, 1, .04)); for (let d = 0; d < 6; d++) { A('steel', face(rbox(.9, .9, .1, .03), d, .47)); A('trim', face(zcyl(.12, .12, .05, 8), d, .54)); } },
  wedge(A) { const s = new T.Shape(); s.moveTo(-.49, -.49); s.lineTo(.49, -.49); s.lineTo(-.49, .49); s.closePath(); A('steel', prism(s, .98, .02).rotateY(-PI / 2)); A('paint', tr(rbox(.9, .06, .9, .02), 0, -.47, 0)); },
  mirror(A) { A('dark', rbox(.96, .96, .96, .07)); for (let d = 0; d < 6; d++) A('chrome', face(rbox(.8, .8, .04, .015), d, .475)); },
  ablat(A) { A('dark', rbox(.98, .98, .98, .06)); for (let d = 0; d < 6; d++) for (const x of [-.22, .22]) for (const y of [-.22, .22]) A('paint', face(tr(rbox(.38, .38, .05, .02), x, y, 0), d, .48)); },
  insul(A) { A('dark', tr(new T.CylinderGeometry(.14, .14, .98, 12), 0, 0, 0)); for (const y of [-.36, -.12, .12, .36]) A('ceramic', tr(new T.CylinderGeometry(.46, .38, .16, 20), 0, y, 0)); },
  spikep(A) { A('dark', rbox(.98, .98, .7, .05)); A('steel', tr(rbox(.86, .86, .08, .02), 0, 0, .36)); for (const x of [-.26, .26]) for (const y of [-.26, .26]) A('steel', tr(zcyl(.01, .13, .4, 8), x, y, .58)); A('trim', tr(zcyl(.01, .15, .5, 8), 0, 0, .62)); },
  truss(A) { const t = .06; for (const a of [-1, 1]) for (const b of [-1, 1]) { A('steel', tr(new T.BoxGeometry(t, 1, t), a * .46, 0, b * .46)); A('steel', tr(new T.BoxGeometry(1, t, t), 0, a * .46, b * .46)); A('steel', tr(new T.BoxGeometry(t, t, 1), a * .46, b * .46, 0)); A('trim', tr(new T.BoxGeometry(t, 1.3, t), a * .46, 0, 0, b * .78, 0, 0)); } },
  ballast(A) { A('dark', rbox(.98, .98, .98, .1)); for (const y of [-.25, .25]) A('trim', tr(rbox(1.02, .12, 1.02, .03), 0, y, 0)); A('steel', tr(new T.TorusGeometry(.16, .04, 8, 16), 0, .52, 0)); },
  gascell(A) { A('paint', new T.SphereGeometry(.47, 22, 16)); for (const r of [[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]]) A('trim', tr(new T.TorusGeometry(.48, .02, 6, 30), 0, 0, 0, r[0], r[1], r[2])); },
  fuel(A) { A('trim', new T.CylinderGeometry(.36, .36, .56, 20)); A('trim', tr(new T.SphereGeometry(.36, 18, 10), 0, .28, 0)); A('trim', tr(new T.SphereGeometry(.36, 18, 10), 0, -.28, 0)); for (const y of [-.16, .16]) A('paint', tr(new T.CylinderGeometry(.375, .375, .1, 20), 0, y, 0)); A('dark', tr(new T.CylinderGeometry(.08, .08, .12, 10), 0, .62, 0)); },
  reactor(A) { A('dark', rbox(.94, .94, .94, .07)); for (let d = 0; d < 6; d++) { A('glow', face(zcyl(.24, .24, .03, 20), d, .465)); A('steel', face(new T.TorusGeometry(.28, .05, 8, 22), d, .47)); } },
  gyro(A) { A('glow', new T.SphereGeometry(.18, 16, 12)); for (const [r, e] of [[.44, [0, 0, 0]], [.36, [PI / 2, 0, 0]], [.28, [0, PI / 2, 0]]]) A('trim', tr(new T.TorusGeometry(r, .035, 8, 28), 0, 0, 0, e[0], e[1], e[2])); A('dark', tr(new T.CylinderGeometry(.3, .36, .12, 16), 0, -.44, 0)); },
  capac(A) { BASE(A); for (const x of [-.24, 0, .24]) { A('steel', tr(new T.CylinderGeometry(.11, .11, .6, 12), x, .1, 0)); A('glow', tr(new T.SphereGeometry(.09, 10, 8), x, .42, 0)); } A('paint', tr(rbox(.8, .12, .3, .03), 0, .1, 0)); },
  sensor(A) { BASE(A); A('steel', tr(new T.CylinderGeometry(.04, .06, .8, 8), 0, .2, 0)); A('paint', tr(new T.SphereGeometry(.26, 16, 8, 0, PI * 2, 0, PI / 2), 0, .38, .1, PI / 2.6, 0, 0)); A('glow', tr(new T.SphereGeometry(.06, 8, 6), 0, .62, 0)); },
  damper(A) { for (const y of [-.44, .44]) A('dark', tr(rbox(.9, .1, .9, .03), 0, y, 0)); for (let i = 0; i < 6; i++) A('steel', tr(new T.TorusGeometry(.3, .04, 6, 20), 0, -.3 + i * .12, 0, PI / 2, 0, 0)); A('trim', new T.CylinderGeometry(.1, .1, .8, 10)); },
  living(A) { A('paint', rbox(.98, .98, .98, .09)); for (let d = 0; d < 6; d++) { A('glow', face(tr(new T.BoxGeometry(.6, .04, .03), 0, 0, 0, 0, 0, .7), d, .49)); A('glow', face(tr(new T.BoxGeometry(.4, .04, .03), .1, .1, 0, 0, 0, -.6), d, .49)); } },
  honey(A) { A('dark', rbox(.96, .96, .96, .06)); for (let d = 0; d < 6; d++) for (const [x, y] of [[0, 0], [.27, .16], [-.27, .16], [0, -.31]]) A('trim', face(tr(zcyl(.15, .15, .05, 6), x, y, 0), d, .47)); },
  glass(A) { A('glass', rbox(.92, .92, .92, .04)); const t = .05; for (const a of [-1, 1]) for (const b of [-1, 1]) { A('steel', tr(new T.BoxGeometry(t, .98, t), a * .47, 0, b * .47)); A('steel', tr(new T.BoxGeometry(.98, t, t), 0, a * .47, b * .47)); A('steel', tr(new T.BoxGeometry(t, t, .98), a * .47, b * .47, 0)); } },
  brace(A) { A('dark', rbox(.6, .6, .6, .06)); for (const e of [[0, 0, .785], [0, 0, -.785], [.785, 0, 0], [-.785, 0, 0]]) A('steel', tr(new T.BoxGeometry(.1, 1.3, .1), 0, 0, 0, e[0], e[1], e[2])); for (let d = 0; d < 6; d++) A('trim', face(zcyl(.13, .13, .06, 8), d, .32)); },
  wheel_s(A, S) { wheelM(A, S, .52, .3); }, wheel_b(A, S) { wheelM(A, S, 1, .56); }, wheel_r(A, S) { wheelM(A, S, .72, .5, 'chrome'); }, wheel_a(A, S) { wheelM(A, S, .72, .46, 'steel'); S('steel', tr(zcyl(.5, .5, .04, 8), 0, 0, .46)); },
  tread_l(A) { treadM(A, .5, .37); }, tread_h(A) { treadM(A, .8, .55); A('steel', tr(rbox(1.7, .2, .1, .03), 0, .38, .42)); },
  ball(A, S) { A('dark', tr(rbox(.8, .8, .3, .05), 0, 0, -.36)); A('trim', tr(new T.TorusGeometry(.5, .06, 8, 26), 0, 0, -.16)); S('steel', tr(new T.SphereGeometry(.62, 24, 16), 0, 0, .08)); S('dark', tr(new T.TorusGeometry(.625, .02, 6, 30), 0, 0, .08, PI / 2, 0, 0)); },
  leg_h(A) { legM(A); A('steel', tr(rbox(.7, .3, .3, .04), 0, .3, -.2)); }, leg_f(A) { legM(A); },
  hover_b(A) { hoverM(A, .56); A('steel', tr(zcyl(.12, .12, .1, 10), 0, 0, .22)); for (let i = 0; i < 4; i++) A('dark', new T.BoxGeometry(.1, .5, .02).translate(0, .26, 0).rotateZ(i * PI / 2).translate(0, 0, .21)); }, hover_s(A) { hoverM(A, .34); },
  rotor_b(A, S) { rotorM(A, S, 2.2, 4, .13); }, rotor_s(A, S) { rotorM(A, S, .82, 2, .07); },
  jet_b(A) { jetM(A, 1.3); A('trim', tr(new T.TorusGeometry(.5, .04, 8, 24), 0, 0, .5)); }, jet_s(A) { jetM(A, .6); },
  wing_b(A) { wingM(A, 2.6, .46, .2); }, fin(A) { wingM(A, 1.1, .46, .04); },
  spring(A) { A('paint', tr(rbox(.8, .8, .3, .05), 0, 0, -.34)); for (let i = 0; i < 5; i++) A('steel', tr(new T.TorusGeometry(.26, .04, 6, 20), 0, 0, -.14 + i * .11)); A('dark', tr(zcyl(.34, .34, .06, 18), 0, 0, .42)); },
  dash(A) { A('paint', tr(rbox(.8, .8, .5, .06), 0, 0, -.24)); for (const [x, y] of [[-.2, .2], [.2, .2], [-.2, -.2], [.2, -.2]]) { A('dark', tr(zcyl(.16, .12, .4, 12), x, y, .2)); A('glow', tr(zcyl(.1, .1, .02, 10), x, y, .36)); } },
  anchor(A) { A('dark', rbox(.9, .5, .9, .06)); for (const x of [-.36, .36]) for (const z of [-.36, .36]) A('steel', tr(new T.CylinderGeometry(.01, .1, .5, 8).rotateX(PI), x, -.4, z)); A('trim', tr(new T.CylinderGeometry(.3, .3, .1, 18), 0, .3, 0)); },
  minigun(A, S, M) { const o = tur(A, M); for (let i = 0; i < 6; i++) brl(M, Math.cos(i * PI / 3) * .09, .18 + Math.sin(i * PI / 3) * .09, .03, .8); M('dark', tr(zcyl(.15, .15, .1, 14), 0, .18, .7)); M('dark', tr(zcyl(.15, .15, .1, 14), 0, .18, 1.02)); M('trim', tr(rbox(.2, .3, .3, .03), -.3, .1, -.1)); return o; },
  sniper(A, S, M) { const o = tur(A, M, .36, .36, .7); brl(M, 0, .18, .045, 1.3); M('dark', tr(zcyl(.07, .07, .2, 10), 0, .18, 1.5)); M('trim', tr(zcyl(.07, .07, .5, 10), 0, .42, .1)); M('glow', tr(zcyl(.06, .06, .02, 10), 0, .42, .36)); return o; },
  shotgun(A, S, M) { const o = tur(A, M, .6, .4, .5); for (const x of [-.13, .13]) { brl(M, x, .18, .1, .5, .25, 'dark'); M('steel', tr(zcyl(.12, .12, .06, 12), x, .18, .76)); } return o; },
  flak(A, S, M) { const o = tur(A, M, .66, .46, .6); for (const x of [-.18, .18]) for (const y of [.08, .28]) brl(M, x, y, .06, .9); M('trim', tr(rbox(.5, .5, .06, .02), 0, .18, .5)); return o; },
  howitzer(A) { lob(A, 'paint', .34, 1.3); A('dark', tr(rbox(.9, .2, .3, .04), 0, -.1, .3)); },
  cluster(A) { lob(A, 'paint', .28, .8); for (let i = 0; i < 5; i++) A('trim', tr(new T.SphereGeometry(.07, 8, 6), Math.cos(i * 1.26) * .13, .52 + Math.sin(i * 1.26) * .06, .4 + Math.sin(i * 1.26) * .1)); },
  swarm(A) { BASE(A); A('paint', tr(rbox(.86, .5, .7, .06), 0, .08, 0, -.3, 0, 0)); for (let i = 0; i < 12; i++) A('dark', tr(tr(zcyl(.06, .06, .06, 8), -.3 + (i % 4) * .2, -.14 + (i / 4 | 0) * .14, .36), 0, .08, 0, -.3, 0, 0)); },
  torpedo(A) { BASE(A); A('dark', tr(zcyl(.26, .26, 1, 18), 0, .06, .1)); A('paint', tr(zcyl(.01, .22, .3, 16), 0, .06, .72)); A('trim', tr(new T.TorusGeometry(.27, .03, 6, 20), 0, .06, .5)); A('trim', tr(new T.TorusGeometry(.27, .03, 6, 20), 0, .06, -.3)); },
  pulse(A, S, M) { const o = tur(A, M, .4, .38, .6); brl(M, 0, .18, .08, .5, .28, 'dark'); for (const z of [.4, .52, .64]) M('glow', tr(new T.TorusGeometry(.1, .025, 6, 16), 0, .18, z)); M('trim', tr(zcyl(.05, .09, .12, 10), 0, .18, .84)); return o; },
  lance_h(A, S, M) { const o = tur(A, M, .6, .5, .8); M('steel', tr(zcyl(.26, .28, 1.1, 18), 0, .18, .6)); for (const z of [.2, .45, .7, .95]) M('dark', tr(zcyl(.34, .34, .05, 18), 0, .18, z)); M('glow', tr(zcyl(.18, .22, .08, 16), 0, .18, 1.17)); return o; },
  inferno(A, S, M) { const o = tur(A, M, .5, .44, .6); for (const x of [-.32, .32]) { M('trim', tr(zcyl(.15, .15, .6, 14), x, .2, -.05)); M('trim', tr(new T.SphereGeometry(.15, 10, 8), x, .2, .25)); } M('dark', tr(zcyl(.16, .1, .7, 14), 0, .18, .6)); M('glow', tr(zcyl(.09, .09, .02, 10), 0, .18, .96)); return o; },
  ripsaw(A, S) { A('dark', tr(rbox(.7, .7, .5, .05), 0, 0, -.25)); for (const sx of [-.14, .14]) A('steel', tr(rbox(.07, .24, 1, .02), sx, 0, .3)); const n = 22, s = new T.Shape(); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, b = (i + .7) / n * 2 * PI; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 1.05, Math.sin(a) * 1.05); s.lineTo(Math.cos(b) * .9, Math.sin(b) * .9); } s.closePath(); S('steel', prism(s, .05).rotateY(PI / 2).translate(0, 0, .8)); S('trim', new T.CylinderGeometry(.2, .2, .24, 14).rotateZ(PI / 2).translate(0, 0, .8)); return { spinPivot: V(0, 0, .8) }; },
  drill(A, S) { A('dark', tr(rbox(.8, .8, .4, .05), 0, 0, -.3)); A('trim', tr(zcyl(.3, .34, .14, 16), 0, 0, -.06)); S('steel', tr(zcyl(.02, .32, 1, 12), 0, 0, .5)); for (let i = 0; i < 5; i++) S('dark', tr(new T.TorusGeometry(.28 - i * .055, .03, 6, 14), 0, 0, .08 + i * .18, 0, .25, 0)); },
  maul(A) { A('dark', tr(rbox(.8, .8, .5, .06), 0, 0, -.25)); A('steel', tr(zcyl(.12, .12, .6, 12), 0, 0, .3)); A('paint', tr(rbox(.7, .7, .36, .06), 0, 0, .74)); A('trim', tr(rbox(.74, .74, .06, .02), 0, 0, .94)); },
  joust(A) { A('dark', tr(rbox(.6, .6, .3, .05), 0, 0, -.35)); A('trim', tr(zcyl(.2, .28, .2, 14), 0, 0, -.1)); A('steel', tr(zcyl(.012, .14, 2.2, 12), 0, 0, 1.1)); A('paint', tr(zcyl(.18, .18, .06, 14), 0, 0, .3)); },
  storm(A, S, M) { const o = tur(A, M, .4, .34, .5); for (const x of [-.18, 0, .18]) { M('dark', tr(zcyl(.035, .05, .6, 8), x, .18, .5)); M('glow', tr(new T.SphereGeometry(.07, 8, 6), x, .18, .82)); } for (const z of [.3, .46]) M('trim', tr(rbox(.5, .06, .06, .02), 0, .18, z)); return o; },
  tesla_b(A) { BASE(A); A('dark', tr(new T.CylinderGeometry(.1, .16, .9, 12), 0, .2, 0)); for (let i = 0; i < 6; i++) A('trim', tr(new T.TorusGeometry(.3 - i * .035, .035, 6, 22), 0, -.14 + i * .14, 0, PI / 2, 0, 0)); A('glow', tr(new T.SphereGeometry(.22, 16, 12), 0, .74, 0)); },
  cryomortar(A) { lob(A, 'trim', .26, .8); A('glow', tr(new T.SphereGeometry(.16, 12, 8), 0, -.02, -.2)); },
  harpoon(A, S, M) { const o = tur(A, M, .44, .36, .6); brl(M, 0, .18, .07, .5, .28, 'dark'); M('steel', tr(zcyl(.012, .05, .7, 8), 0, .18, .85)); for (const a of [-1, 1]) M('steel', tr(new T.BoxGeometry(.03, .03, .26), a * .07, .18, .9, 0, a * .5, 0)); M('trim', tr(new T.CylinderGeometry(.16, .16, .12, 14).rotateZ(PI / 2), 0, .18, -.26)); return o; },
  disc(A, S, M) { const o = tur(A, M, .7, .24, .7); M('dark', tr(rbox(.74, .06, .9, .02), 0, .18, .2)); M('steel', tr(new T.CylinderGeometry(.3, .3, .03, 20), 0, .23, .34)); M('trim', tr(new T.CylinderGeometry(.08, .08, .06, 10), 0, .24, .34)); return o; },
  shield_b(A) { BASE(A); A('steel', tr(new T.CylinderGeometry(.2, .4, .34, 18), 0, -.04, 0)); A('glow', tr(new T.SphereGeometry(.34, 22, 16), 0, .3, 0)); for (const e of [[PI / 2, 0, 0], [.5, 0, .7], [.5, 0, -.7]]) A('trim', tr(new T.TorusGeometry(.44, .03, 8, 30), 0, .3, 0, e[0], e[1], e[2])); },
  shield_s(A) { BASE(A); stub(A, 'steel', .1, .2); A('glow', tr(new T.SphereGeometry(.15, 16, 12), 0, .12, 0)); A('trim', tr(new T.TorusGeometry(.22, .02, 6, 22), 0, .12, 0, PI / 2, 0, 0)); },
  phase(A) { BASE(A); A('paint', tr(rbox(.5, .3, .5, .05), 0, -.04, 0)); for (const x of [-.14, .14]) A('glow', tr(new T.CylinderGeometry(.07, .07, .4, 10), x, .3, 0)); A('trim', tr(rbox(.5, .05, .2, .02), 0, .52, 0)); },
  cloak(A) { BASE(A); stub(A, 'dark', .2, .24); A('glass', tr(new T.SphereGeometry(.3, 18, 12), 0, .24, 0)); A('glow', tr(new T.OctahedronGeometry(.12), 0, .24, 0)); },
  jammer(A) { BASE(A); A('steel', tr(new T.CylinderGeometry(.03, .05, .6, 8), 0, .12, 0)); for (const y of [.1, .26, .42]) A('trim', tr(new T.BoxGeometry(.6 - y, .03, .03), 0, y, 0)); A('paint', tr(rbox(.4, .2, .4, .04), 0, -.12, 0)); A('glow', tr(new T.SphereGeometry(.05, 8, 6), 0, .46, 0)); },
  dronebay(A) { BASE(A); A('paint', tr(rbox(.74, .34, .74, .05), 0, 0, 0)); A('dark', tr(new T.CylinderGeometry(.26, .26, .04, 18), 0, .19, 0)); for (let i = 0; i < 3; i++) A('glow', tr(new T.SphereGeometry(.05, 8, 6), Math.cos(i * 2.1) * .14, .23, Math.sin(i * 2.1) * .14)); },
  ammo(A) { BASE(A); A('dark', tr(rbox(.6, .46, .5, .05), 0, .06, 0)); for (let i = 0; i < 5; i++) A('trim', tr(new T.CylinderGeometry(.045, .045, .3, 8), -.22 + i * .11, .36, 0, PI / 2, 0, 0)); },
  lens(A) { BASE(A); stub(A, 'steel', .16, .2); A('trim', tr(new T.TorusGeometry(.26, .04, 8, 24), 0, .26, 0)); A('glass', tr(zcyl(.24, .24, .06, 24), 0, .26, 0)); A('glow', tr(new T.SphereGeometry(.05, 8, 6), 0, .26, 0)); },
  amp(A) { BASE(A); for (const x of [-.2, .2]) { A('dark', tr(new T.CylinderGeometry(.06, .08, .5, 10), x, .1, 0)); A('glow', tr(new T.SphereGeometry(.1, 10, 8), x, .4, 0)); } A('trim', tr(new T.BoxGeometry(.4, .04, .04), 0, .4, 0)); },
  payload(A) { BASE(A); for (const x of [-.2, .2]) { A('paint', tr(new T.CylinderGeometry(.14, .14, .36, 12), x, .04, 0)); A('trim', tr(new T.ConeGeometry(.14, .2, 12), x, .32, 0)); } },
  targeting(A) { BASE(A); A('paint', tr(rbox(.5, .3, .4, .05), 0, -.04, 0)); A('dark', tr(new T.CylinderGeometry(.04, .04, .3, 8), 0, .24, 0)); A('steel', tr(rbox(.36, .2, .24, .04), 0, .44, 0)); A('glow', tr(zcyl(.07, .07, .02, 12), 0, .44, .13)); },
  pd(A) { BASE(A); stub(A, 'steel', .2, .2); A('paint', tr(new T.SphereGeometry(.24, 16, 12), 0, .14, 0)); for (const x of [-.08, .08]) A('dark', tr(zcyl(.03, .03, .4, 8), x, .2, .3)); },
  smoke(A) { BASE(A); for (let i = 0; i < 6; i++) A('dark', tr(new T.CylinderGeometry(.09, .09, .4, 10), -.2 + (i % 3) * .2, .04, -.1 + (i / 3 | 0) * .2, -.5, 0, 0)); A('paint', tr(rbox(.7, .14, .5, .04), 0, -.14, 0)); },
  tractor(A, S, M) { const o = tur(A, M, .4, .36, .5); M('trim', tr(new T.SphereGeometry(.3, 16, 8, 0, PI * 2, 0, PI / 2).rotateX(-PI / 2), 0, .18, .34)); M('glow', tr(new T.SphereGeometry(.08, 10, 8), 0, .18, .44)); M('steel', tr(zcyl(.02, .02, .3, 6), 0, .18, .36)); return o; },
  stasis(A) { BASE(A); stub(A, 'steel', .18, .24); A('glow', tr(new T.IcosahedronGeometry(.22), 0, .3, 0)); for (const e of [[0, 0, 0], [0, PI / 2, 0]]) A('trim', tr(new T.TorusGeometry(.34, .025, 6, 4), 0, .3, 0, e[0], e[1], e[2])); },
  recall(A) { BASE(A); A('paint', tr(new T.CylinderGeometry(.3, .34, .14, 6), 0, -.12, 0)); A('glow', tr(new T.CylinderGeometry(.03, .03, .7, 8), 0, .2, 0)); A('trim', tr(new T.TorusGeometry(.2, .025, 6, 22), 0, .3, 0, PI / 2, 0, 0)); },
  sentry(A) { BASE(A); A('paint', tr(rbox(.6, .3, .6, .05), 0, -.04, 0)); A('steel', tr(new T.CylinderGeometry(.14, .16, .16, 12), 0, .18, 0)); A('dark', tr(rbox(.26, .18, .34, .03), 0, .34, 0)); for (const x of [-.06, .06]) A('steel', tr(zcyl(.025, .025, .3, 6), x, .34, .3)); },
  wall(A) { BASE(A); for (const x of [-.3, .3]) { A('steel', tr(new T.CylinderGeometry(.06, .08, .6, 10), x, .12, 0)); A('glow', tr(new T.SphereGeometry(.07, 8, 6), x, .44, 0)); } A('glass', tr(new T.BoxGeometry(.56, .46, .03), 0, .16, 0)); },
  pin(A) { BASE(A); stub(A, 'dark', .26, .2); A('trim', tr(new T.ConeGeometry(.2, .5, 4).rotateX(PI), 0, .34, 0)); A('glow', tr(new T.TorusGeometry(.26, .03, 6, 22), 0, .44, 0, PI / 2, 0, 0)); },
  berserk(A) { BASE(A); A('dark', tr(rbox(.5, .5, .5, .06), 0, .1, 0)); for (let d = 0; d < 6; d++) if (d !== 3) A('glow', tr(face(new T.ConeGeometry(.08, .22, 4).rotateX(PI / 2), d, .32), 0, .1, 0)); },
});

// ---------- passives that add up across a machine ----------
function statMods(parts) {
  const c = {}; let float = 0, core = null, brace = 0;
  for (const p of parts) { if (p.dead) continue; const d = PARTS[p.t]; if (p.t === 'core') core = p; if (d.float) float += d.float; if (d.mod) c[d.mod] = (c[d.mod] || 0) + 1; }
  if (core && c.brace) for (const p of parts) if (!p.dead && PARTS[p.t].mod === 'brace' && Math.abs(p.x - core.x) + Math.abs(p.y - core.y) + Math.abs(p.z - core.z) === 1) brace++;
  const n = k => c[k] || 0, up = (k, per, cap) => 1 + Math.min(cap, n(k) * per);
  return { turnK: up('gyro', .25, 1), rate: up('reactor', .12, .48), cdK: Math.max(.4, 1 - .15 * n('cap')), rangeK: up('sensor', .12, .48), thrustK: up('fuel', .25, 1), float, fallK: Math.max(.3, 1 - .35 * n('damper')),
    coreK: Math.max(.4, 1 - .2 * brace), gripK: Math.max(.25, 1 - .4 * n('grip')), dmg: { k: up('ammo', .15, .45), e: up('lens', .15, .45), z: up('amp', .2, .6), x: up('payload', .15, .45) },
    cone: Math.min(36, 12 * n('target')), spreadK: n('target') ? .6 : 1, shDelay: 1.2 * n('phase'), shRegen: 30 * n('phase'), drone: n('drone'), berserk: n('berserk') > 0 };
}
const DCLASS = { bullet: 'k', shell: 'k', slug: 'k', rail: 'k', ram: 'k', melee: 'k', piston: 'k', beam: 'e', cut: 'e', flame: 'e', cryo: 'e', bomb: 'x', missile: 'x', mine: 'x', napalm: 'x', arc: 'z', tesla: 'z', orb: 'z', emp: 'z', e: 'e', k: 'k', x: 'x', z: 'z' };
function scaleDamage(r, p, dmg, by) {
  const c = DCLASS[Battle.dk];
  if (c) { const rs = p.def.res; if (rs && rs[c] !== undefined) dmg *= rs[c]; if (by && by !== r && by.stats) dmg *= by.stats.x.dmg[c] || 1; }
  return p === r.core ? dmg * r.stats.x.coreK : dmg;
}
function inSmoke(pt) { for (const s of Battle.smokes) if (pt.distanceTo(s.pos) < s.r) return true; return false; }
const canSee = (r, t, from) => !(t.cloak > 0) && !(Battle.smokes.length && from.distanceTo(t.center) > 6 && (inSmoke(t.center) || inSmoke(from)));

// Per-machine upkeep for the new parts: self-mending plates, drone bays, point defence, cloak flicker, beacons.
function itemTick(r, dt) {
  const X = r.stats.x, host = Net.role !== 'client';
  if (r.cloak > 0) { r.cloak -= dt; r.root.visible = r.cloak > 0 ? Math.random() < .3 : true; }
  if (r.pin > 0) r.pin -= dt; if (r.scr > 0) r.scr -= dt;
  if (r.beacon && Math.random() < dt * 12) PA.emit(r.beacon.x + rnd(-.3, .3), r.beacon.y + .2, r.beacon.z + rnd(-.3, .3), 0, 3, 0, .6, .3, .05, .4, .9, 1, .9);
  let worst = null;
  for (const p of r.parts) {
    if (p.dead) continue; const d = p.def;
    if (host && d.regen && p.hp < d.hp) p.hp = Math.min(d.hp, p.hp + d.regen * HP_SCALE * dt);
    if (X.drone && p.hp < d.hp && (!worst || p.hp / d.hp < worst.hp / worst.def.hp)) worst = p;
    if (d.pd) {
      p.pdT = (p.pdT || 0) - dt; if (p.pdT > 0) continue;
      const q = Battle.proj.find(q => q.owner !== r && (q.k === 'missile' || q.k === 'bomb') && q.pos.distanceTo(p.wpos) < 9); if (!q) continue;
      p.pdT = .5; fxBolt([p.wpos.clone(), q.pos.clone()]); fxSparks(q.pos, 6); Sfx.play('shot', 60); scene.remove(q.m); Battle.proj.splice(Battle.proj.indexOf(q), 1);
    }
  }
  if (host && worst) { worst.hp = Math.min(worst.def.hp, worst.hp + 14 * X.drone * dt); if (Math.random() < dt * 8) PA.emit(worst.wpos.x, worst.wpos.y + .4, worst.wpos.z, 0, 1.5, 0, .5, .25, .05, .4, 1, .55, .8); }
}
// World-level upkeep: sentries, smoke clouds, barrier walls.
const GUN_W = { kind: 'bullet', dmg: 6, speed: 75, range: 30 };
function itemsTick(dt) {
  for (let i = Battle.smokes.length - 1; i >= 0; i--) {
    const s = Battle.smokes[i]; s.life -= dt; if (s.life <= 0) { Battle.smokes.splice(i, 1); continue; }
    for (let j = 0; j < 2; j++) PS.emit(s.pos.x + rnd(-s.r, s.r) * .7, Math.max(.4, s.pos.y + rnd(-1, 3)), s.pos.z + rnd(-s.r, s.r) * .7, rnd(-.5, .5), rnd(.2, 1), rnd(-.5, .5), 1.6, 3.5, 6, .62, .64, .68, .5 * Math.min(1, s.life), .1, .6);
  }
  for (let i = Battle.sentries.length - 1; i >= 0; i--) {
    const s = Battle.sentries[i]; s.life -= dt; s.cd -= dt;
    if (s.life <= 0 || !s.owner.alive) { fxSparks(s.n.position, 10); scene.remove(s.n); Battle.sentries.splice(i, 1); continue; }
    let t = null, bd = 30; for (const o of Battle.robots) if (o.alive && o !== s.owner && !(o.cloak > 0)) { const d = o.center.distanceTo(s.n.position); if (d < bd) { bd = d; t = o; } }
    if (!t) continue; _a.subVectors(t.center, s.n.position); s.n.rotation.y = Math.atan2(_a.x, _a.z);
    if (s.cd <= 0) { s.cd = .22; const from = V(s.n.position.x, s.n.position.y + .5, s.n.position.z), v = V().subVectors(t.center, from).normalize(); addProj('bullet', s.owner, from.addScaledVector(v, .8), v.multiplyScalar(75), GUN_W); Sfx.play('shot', 60); }
  }
  for (let i = Battle.walls.length - 1; i >= 0; i--) { const w = Battle.walls[i]; w.life -= dt; if (w.b.dead) { Battle.walls.splice(i, 1); continue; } if (w.life <= 0) { w.b.dead = true; World.group.remove(w.b.m); Battle.walls.splice(i, 1); } }
}
function dropGrabs(r) { for (const o of Battle.robots) for (const q of o.parts) if (q.tn && q.tn.mode && (o === r || q.tn.robot === r)) tnRelease(o, q.tn); }
// What each new trigger does. reload() starts the cooldown.
const ITEM_FIRE = {
  jump(r, p, w, t, mz, dir, fw, dt, reload) { if (p.cd > 0 || r.air || r.wall) return; reload(); r.vel.y = Math.max(r.vel.y, clamp(260 / r.stats.mass, 8, 20)); Sfx.play('thump', 80); for (let i = 0; i < 8; i++) PS.emit(r.pos.x + rnd(-1, 1), r.pos.y + .2, r.pos.z + rnd(-1, 1), rnd(-3, 3), .5, rnd(-3, 3), .5, .6, 1.8, .5, .48, .44, .4, 0, 2); },
  dash(r, p, w, t, mz, dir, fw, dt, reload) { if (p.cd > 0) return; reload(); const k = clamp(300 / r.stats.mass, 8, 24); r.push.x -= fw.x * k; r.push.z -= fw.z * k; fxMuzzle(p.wpos, fw, 2); Sfx.play('whoosh', 60); },
  cloak(r, p, w, t, mz, dir, fw, dt, reload) { if (p.cd > 0) return; reload(); r.cloak = 3.2; dropGrabs(r); fxSparks(r.center, 14, .6, .8, 1); Sfx.play('shield', 60); },
  jam(r, p, w, t, mz, dir, fw, dt, reload) {
    if (p.cd > 0) return; reload(); Sfx.play('zap', 60);
    for (let i = 0; i < 30; i++) { const a = rnd(2 * PI); PA.emit(p.wpos.x, p.wpos.y, p.wpos.z, Math.cos(a) * 14, rnd(-2, 2), Math.sin(a) * 14, .5, .3, .05, 1, .5, .9, .9, 0, 1); }
    for (const o of Battle.robots) if (o !== r && o.alive && o.center.distanceTo(r.center) < 14) { o.scr = 4; o.target = null; o.retarget = 1; for (const q of o.parts) q.aimPart = null; }
    for (const q of Battle.proj) if (q.k === 'missile' && q.owner !== r && q.pos.distanceTo(r.center) < 14) q.target = null;
  },
  smoke(r, p, w, t, mz, dir, fw, dt, reload) { if (p.cd > 0) return; reload(); Battle.smokes.push({ pos: r.center.clone(), r: 8, life: 6 }); Sfx.play('whoosh', 60); },
  tractor(r, p, w, t, mz, dir, fw, dt) {
    if (!t) return; const n = V().subVectors(r.center, t.center).normalize(), fa = footing(r), fb = footing(t), ka = fb / (fa + fb), kb = fa / (fa + fb);
    t.push.addScaledVector(n, 30 * kb * dt); r.push.addScaledVector(n, -30 * ka * dt); if (t.stats.mode === 'fly') t.push.y += n.y * 20 * kb * dt;
    showBeam(p, mz, t.center, r); p.beam.scale.x = p.beam.scale.y = .5; Sfx.play('strain', 260); if (p.aimPart && !p.aimPart.dead) hurt(t, p.aimPart, w.dps * dt, dir, r);
  },
  stasis(r, p, w, t, mz, dir, fw, dt, reload) { if (p.cd > 0 || !t) return; reload(); t.stun = Math.max(t.stun, 1.8); t.jam = Math.max(t.jam, 1.8); t.pin = Math.max(t.pin, 1.8); fxBolt([p.wpos.clone(), t.center.clone()]); fxSparks(t.center, 20, .6, .9, 1); Sfx.play('mag', 60); },
  pin(r, p, w, t, mz, dir, fw, dt, reload) { if (p.cd > 0 || !t) return; reload(); t.pin = 3.2; if (t.stats.mode === 'fly') t.push.y -= 14; if (t.wall) { t.wall = null; t.wallCd = 1.2; } fxBolt([p.wpos.clone(), t.center.clone()]); for (let i = 0; i < 16; i++) PA.emit(t.center.x + rnd(-1.5, 1.5), t.center.y + 3, t.center.z + rnd(-1.5, 1.5), 0, -9, 0, .4, .4, .08, .6, .45, 1, .9); Sfx.play('well', 100); },
  recall(r, p, w, t, mz, dir, fw, dt, reload) {
    if (p.cd > 0) return;
    if (!r.beacon) { r.beacon = r.pos.clone(); p.cd = .7; Sfx.play('latch', 60); return; }
    const from = r.center.clone(); r.pos.copy(r.beacon); r.vel.set(0, 0, 0); r.beacon = null; r.wall = null; reload(); dropGrabs(r); fxSparks(from, 14, .6, .7, 1); fxSparks(r.pos, 14, .6, .7, 1); Sfx.play('whoosh', 60);
  },
  sentry(r, p, w, t, mz, dir, fw, dt, reload) {
    if (p.cd > 0) return; reload(); const n = makePartNode('gun', r.design); n.position.set(p.wpos.x + Math.sin(r.yaw) * 2, floorAt(r.pos.x, r.pos.z, r.pos.y + .5) + .5, p.wpos.z + Math.cos(r.yaw) * 2); scene.add(n);
    Battle.sentries.push({ n, owner: r, life: 12, cd: .5 }); Sfx.play('latch', 60); const mine = Battle.sentries.filter(s => s.owner === r); if (mine.length > 2) mine[0].life = 0;
  },
  wall(r, p, w, t, mz, dir, fw, dt, reload) {
    if (p.cd > 0) return; reload(); const fx = Math.sin(r.yaw), fz = Math.cos(r.yaw), cx = r.pos.x + fx * 4.5, cz = r.pos.z + fz * 4.5, alongZ = Math.abs(fx) > Math.abs(fz), y0 = floorAt(cx, cz, r.pos.y + .5);
    if (!MAT.wall) MAT.wall = new T.MeshBasicMaterial({ color: 0x66c8ff, transparent: true, opacity: .32, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
    const hx = alongZ ? .3 : 3.4, hz = alongZ ? 3.4 : .3, b = { x0: cx - hx, x1: cx + hx, y0, y1: y0 + 3.4, z0: cz - hz, z1: cz + hz, hp: 600, dead: false, i: World.boxes.length };
    b.m = new T.Mesh(new T.BoxGeometry(hx * 2, 3.4, hz * 2), MAT.wall); b.m.position.set(cx, y0 + 1.7, cz); World.group.add(b.m); World.boxes.push(b); Battle.walls.push({ b, life: 6 }); Sfx.play('shield', 60);
  },
};
// Projectile extras: flak fuses, cluster bomblets, cryo bursts, harpoon drag.
const SUB_W = { kind: 'bomb', dmg: 22, splash: 2 };
function proxFuse(p) { for (const o of Battle.robots) if (o !== p.owner && o.alive && o.center.distanceTo(p.pos) < p.w.prox + o.stats.radius * .5) { blast(p.pos.clone(), p.w.splash, p.w.dmg, p.owner, null, null); return true; } return false; }
function projDie(p) {
  const w = p.w;
  if (w.cluster) for (let i = 0; i < w.cluster; i++) { const a = rnd(2 * PI), m = new T.Mesh(GEO.bomb, MAT.dark), pos = V(p.pos.x, Math.max(.6, p.pos.y), p.pos.z); m.scale.setScalar(.5); m.position.copy(pos); scene.add(m); Battle.proj.push({ k: 'bomb', owner: p.owner, pos, vel: V(Math.cos(a) * rnd(3, 7), rnd(6, 10), Math.sin(a) * rnd(3, 7)), w: SUB_W, life: 5, m, target: null, age: 0 }); }
  if (w.chillBlast) { for (const o of Battle.robots) if (o !== p.owner && o.alive && o.center.distanceTo(p.pos) < w.splash + o.stats.radius) o.chill = Math.min(1, o.chill + w.chillBlast); for (let i = 0; i < 24; i++) { const a = rnd(2 * PI); PA.emit(p.pos.x, p.pos.y + .5, p.pos.z, Math.cos(a) * 9, rnd(0, 5), Math.sin(a) * 9, .7, .5, 1.6, .7, .9, 1, .8, -3, 1.5); } }
}
function onHit(p, h) {
  if (!p.w.yank || !p.owner.alive) return; const a = p.owner, o = h.robot, n = V().subVectors(a.center, o.center).normalize(), fa = footing(a), fb = footing(o);
  o.push.addScaledVector(n, p.w.yank * fa / (fa + fb)); a.push.addScaledVector(n, -p.w.yank * fb / (fa + fb)); if (o.wall) { o.wall = null; o.wallCd = 1.2; } fxBolt([a.center.clone(), h.point.clone()]);
}
