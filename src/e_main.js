// Match flow, menu, piloting input and the frame loop.
const INF = 1e9, fmtBudget = b => b >= 1e8 ? '∞' : (+b).toLocaleString('en-US');
const Game = { state: 'menu', mode: 'local', arena: 'random', arenaNow: 'ground', sandbox: true, n: 2, buildTime: 180, budget: 1000, pilot: !matchMedia('(pointer: coarse)').matches, players: [], turn: -1,
  slots: [{ name: 'Player One', human: true }, { name: 'Player Two', human: false }, { name: 'Player Three', human: false }] };
const Show = { group: new T.Group(), spin: [] };

function setState(s) {
  if (s !== 'battle' && s !== 'results' && World.kind !== 'ground') buildArena('ground');   // the bench always stands in the open
  Game.state = s; for (const el of $$('.screen')) el.hidden = el.id !== s;
  viewShift = s === 'menu' ? .17 : 0; resize(); Music.mode = s === 'battle' || s === 'results' ? 'combat' : 'garage'; refreshCredits();
}
function showcase() {
  const D = aiDesign(1500), B = pick(Object.values(BLUEPRINTS)); D.parts = bp(B.f);
  const S = computeStats(D.parts), G = Show.group; G.clear(); Show.spin = [];
  for (const p of D.parts) {
    const n = makePartNode(p.t, D); n.position.set(p.x, p.y, p.z); n.quaternion.copy(DIR_Q[p.d]); G.add(n);
    if (n.userData.spin && (p.t === 'rotor' || p.t === 'saw')) Show.spin.push([n.userData.spin, PARTS[p.t].spinAxis || 'z', p.t === 'rotor' ? 5 : 3]);
  }
  G.position.y = .3 - S.low; G.visible = true; scene.add(G);
}
function toMenu() {
  battleClear(); builderClose(); setState('menu'); plinth.visible = true; showcase();
  cam.gtgt.set(0, 2.6, 0); cam.gdist = 22; cam.zoom = 1; cam.gth = .55; cam.gph = 1.27;
}

// ---------- menu ----------
function seg(el, opts, get, set) {
  el.innerHTML = opts.map(o => `<button data-v="${o[0]}">${o[1]}</button>`).join('');
  const sync = () => { for (const b of $$('button', el)) b.classList.toggle('on', String(get()) === b.dataset.v); };
  for (const b of $$('button', el)) b.onclick = () => { Sfx.init(); set(b.dataset.v); sync(); Sfx.play('tick'); };
  sync();
}
function renderSlots() {
  $('#slots').innerHTML = Game.slots.slice(0, Game.n).map((s, i) => `<div class="slot"><i class="dot" style="background:#${new T.Color(PAINTS[i][1]).getHexString()}"></i>
    <input id="slotName${i}" value="${esc(s.name)}" maxlength="16" aria-label="Name of contender ${i + 1}" autocomplete="off"><div class="seg" id="slotKind${i}"></div></div>`).join('');
  Game.slots.slice(0, Game.n).forEach((s, i) => {
    $('#slotName' + i).oninput = e => { s.name = e.target.value; };
    seg($('#slotKind' + i), [['1', 'Human'], ['0', 'AI']], () => s.human ? 1 : 0, v => { s.human = v === '1'; });
  });
}
function initMenu() {
  seg($('#segPlayers'), [['2', 'Two'], ['3', 'Three']], () => Game.n, v => { Game.n = +v; renderSlots(); });
  seg($('#segTime'), [1, 2, 3, 4, 5].map(m => [m * 60, m + ' min']), () => Game.buildTime, v => { Game.buildTime = +v; });
  seg($('#segBudget'), [[500, '500'], [1000, '1,000'], [1800, '1,800'], [3000, '3,000'], [INF, '∞']], () => Game.budget, v => { Game.budget = +v; });
  seg($('#segPilot'), [['1', 'You drive'], ['0', 'Autopilot']], () => Game.pilot ? 1 : 0, v => { Game.pilot = v === '1'; });
  seg($('#segParts'), [['0', 'Earn them'], ['1', 'All unlocked']], () => Game.sandbox ? 1 : 0, v => { Game.sandbox = v === '1'; });
  seg($('#segArena'), ARENAS, () => Game.arena, v => { Game.arena = v; });
  renderSlots();
  $('#btnStart').onclick = () => { Sfx.init(); Sfx.play('go'); netClose(); let first = true; Game.players = Game.slots.slice(0, Game.n).map((s, i) => { const p = { name: s.name.trim() || 'Player ' + (i + 1), human: s.human, design: null, saved: s.human && first }; if (s.human) first = false; return p; }); Game.turn = -1; nextTurn(); };
  $('#btnGarage').onclick = () => { Sfx.init(); netClose(); Show.group.visible = false; setState('build'); builderOpen({ name: 'Garage', human: true, design: null, saved: true, free: true }, 0); };
  $('#btnBegin').onclick = () => { Sfx.play('go'); setState('build'); builderOpen(Game.players[Game.turn], Game.turn); };
  $('#btnReady').onclick = () => builderDone();
  $('#btnRematch').onclick = () => { if (Game.mode === 'online') hostFight(true); else startBattle(); };
  $('#btnRebuild').onclick = () => { if (Game.mode === 'online') hostStartBuild(); else { battleClear(); Game.turn = -1; nextTurn(); } };
  const leave = () => { netClose(); toMenu(); };
  $('#btnMenu').onclick = leave; $('#btnQuit').onclick = leave;
  $('#btnSpeed').onclick = () => { Battle.speed = Battle.speed === 1 ? 2 : Battle.speed === 2 ? 4 : 1; $('#btnSpeed').textContent = 'Speed ' + Battle.speed + '×'; };
}
function nextTurn() {
  Game.turn++; while (Game.turn < Game.n && !Game.players[Game.turn].human) Game.turn++;
  if (Game.turn >= Game.n) {
    const used = Game.players.filter(p => p.human && p.design).map(p => p.design.paint);
    for (const p of Game.players) if (!p.human) { p.design = aiDesign(Game.budget, used); used.push(p.design.paint); }
    const seen = {}; for (const p of Game.players) { const k = p.design.name; seen[k] = (seen[k] || 0) + 1; if (seen[k] > 1) p.design.name = k + ' ' + 'I'.repeat(seen[k]); }
    startBattle(); return;
  }
  const p = Game.players[Game.turn], humans = Game.players.filter(q => q.human), mins = Game.buildTime / 60;
  Show.group.visible = false; plinth.visible = true; battleClear(); setState('pass'); $('#btnBegin').hidden = false;
  cam.gtgt.set(0, 3, 0); cam.gdist = 24; cam.zoom = 1; cam.gph = 1.15;
  $('#passEyebrow').textContent = `Builder ${humans.indexOf(p) + 1} of ${humans.length}`;
  $('#passTitle').textContent = `${p.name}, the bench is yours`;
  $('#passText').textContent = `You have ${mins} minute${mins > 1 ? 's' : ''} and ${Game.budget >= 1e8 ? 'an unlimited budget' : fmtBudget(Game.budget) + ' credits of parts'}.` + (humans.length > 1 ? ' Everyone else looks away now.' : '') + (p.design ? ' Your last machine is waiting on the bench.' : '');
}
function builderDone() {
  if (!Builder.on) return; const p = Builder.player, d = Builder.design, free = Builder.free; builderClose();
  if (p.saved) { Save.data.design = JSON.parse(JSON.stringify(d)); Save.store(); }
  if (free) toMenu(); else if (Game.mode === 'online') netDesignDone(d); else nextTurn();
}
function startBattle() {
  Game.arenaNow = rollArena();
  let k = 0; startBattleWith(Game.players.map(p => ({ design: p.design, owner: p.name, human: p.human, local: p.human, pilot: p.human && Game.pilot, keys: p.human ? k++ : 0 })));
}
function startBattleWith(entries) {
  Show.group.visible = false; plinth.visible = false; if (Builder.on) builderClose(); setState('battle'); battleStart(entries);
  const mine = Battle.robots.filter(r => r.local && r.pilot), online = Game.mode === 'online';
  Battle.chase = mine.length === 1 ? mine[0] : null;
  $('#btHint').textContent = !mine.length ? '' : mine.length === 1 ? 'W A S D drive · Space fire · Shift power · F grab · R C reel · Q E altitude' : 'Player one: W A S D + Space · Player two: arrows + Enter' + (mine.length > 2 ? ' · Player three: I J K L + H' : '');
  cam.gph = Battle.chase ? 1.22 : 1.16; cam.zoom = 1; cam.gth = .4; Battle.speed = 1; $('#btnSpeed').textContent = 'Speed 1×'; $('#btnSpeed').hidden = online;
}
function showResults() {
  const w = Battle.winner, online = Game.mode === 'online', host = Net.role === 'host';
  if (host) netSendAll({ t: 'end', w: w ? w.idx : -1, timeout: Battle.timeout });
  $('#resEyebrow').textContent = Battle.timeout ? 'Time called: most intact machine wins' : 'Verdict';
  $('#resTitle').textContent = w ? `${w.name} prevails` : 'Mutual destruction';
  $('#resTable').innerHTML = '<tr><th>Machine</th><th>Builder</th><th>Damage</th><th>Parts lost</th><th>Intact</th></tr>' + Battle.robots.map(r => {
    const hp = Math.round(clamp(r.parts.reduce((s, p) => s + (p.dead ? 0 : Math.max(0, p.hp)), 0) / r.hp0, 0, 1) * 100);
    return `<tr><td><i class="dot" style="background:${r.hex}"></i>${esc(r.name)}</td><td>${esc(r.owner)}</td><td>${Math.round(r.dealt)}</td><td>${r.lost} / ${r.n0}</td><td>${r.alive ? hp + '%' : 'Wreck'}</td></tr>`;
  }).join('');
  $('#payout').innerHTML = payout();
  $('#btnRematch').hidden = $('#btnRebuild').hidden = online && !host; $('#resWait').hidden = !(online && !host);
  $('#btnMenu').textContent = online ? 'Leave the room' : 'New match';
  setState('results');
}

// ---------- input ----------
const KEYS = [
  { f: 'KeyW', b: 'KeyS', l: 'KeyA', r: 'KeyD', fire: 'Space', up: 'KeyE', dn: 'KeyQ', grab: 'KeyF', anchor: 'KeyG', rin: 'KeyR', rout: 'KeyC', pow: 'ShiftLeft' },
  { f: 'ArrowUp', b: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight', fire: 'Enter', up: 'Period', dn: 'Comma', grab: 'Slash', anchor: 'Quote', rin: 'Semicolon', rout: 'KeyP', pow: 'ShiftRight' },
  { f: 'KeyI', b: 'KeyK', l: 'KeyJ', r: 'KeyL', fire: 'KeyH', up: 'KeyO', dn: 'KeyU', pow: 'KeyN' }];
const keyDown = {};
function readKeys(r, solo) {
  const d = n => (solo ? KEYS.slice(0, 2) : [KEYS[r.keys] || KEYS[0]]).some(k => keyDown[k[n]]) ? 1 : 0, i = r.inp;
  i.f = d('f') - d('b'); i.t = d('l') - d('r'); i.fire = !!d('fire'); i.u = d('up') - d('dn'); i.rl = d('rout') - d('rin'); i.p = !!d('pow');
}
function initInput() {
  const ptr = new Map(); let drag = 0, downT = 0, downBtn = 0, pinch = 0;
  const gap = () => { const [a, b] = [...ptr.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.addEventListener('pointerdown', e => { Sfx.init(); canvas.setPointerCapture(e.pointerId); ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = 0; downT = performance.now(); downBtn = e.button; if (ptr.size === 2) pinch = gap(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
  canvas.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId);
    if (!p) { if (Game.state === 'build' && e.pointerType === 'mouse') builderHover(e); return; }
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 1) { drag += Math.abs(dx) + Math.abs(dy); if (drag > 6) { cam.gth -= dx * .006; cam.gph = clamp(cam.gph - dy * .005, .2, 1.5); cam.user = 3; } }
    else if (ptr.size === 2) { const g = gap(); if (pinch > 0) cam.zoom = clamp(cam.zoom * pinch / g, .35, 2.4); pinch = g; drag = 99; }
  });
  const up = e => { if (!ptr.delete(e.pointerId)) return; if (drag <= 6 && performance.now() - downT < 600 && Game.state === 'build') builderClick(e, downBtn === 2); };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', e => ptr.delete(e.pointerId));
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => { e.preventDefault(); cam.zoom = clamp(cam.zoom * Math.exp(e.deltaY * .0011), .35, 2.4); }, { passive: false });
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; keyDown[e.code] = true;
    if (!e.repeat && Battle.on) for (const r of Battle.robots) if (r.alive && r.local && r.pilot) { const ks = Battle.chase ? KEYS.slice(0, 2) : [KEYS[r.keys] || KEYS[0]]; if (ks.some(k => k.grab === e.code)) r.inp.g = !r.inp.g; if (ks.some(k => k.anchor === e.code)) r.inp.a = !r.inp.a; }
    if (Game.state === 'battle' && (e.code === 'Space' || e.code === 'Enter' || e.code.startsWith('Arrow'))) e.preventDefault(); });
  addEventListener('keyup', e => { keyDown[e.code] = false; });
  addEventListener('blur', () => { for (const k in keyDown) keyDown[k] = false; });
}

// ---------- frame loop ----------
let _last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.max(0, (now - _last) / 1000), dt = Math.min(.05, raw); _last = now; let sdt = dt;
  if (Game.state === 'build') builderTick(Math.min(raw, 2));   // the build clock keeps real time even if frames drop
  if (Game.state === 'menu' || Game.state === 'lobby') { Show.group.rotation.y += dt * .28; for (const s of Show.spin) s[0].rotation[s[1]] += s[2] * dt; }
  netFrame();
  if (Battle.on) {
    for (const r of Battle.robots) if (r.alive && r.local && r.pilot) readKeys(r, !!Battle.chase);
    if (Net.role === 'client') netClientTick(dt);
    battleTick(dt); sdt = Battle.sdt;
  }
  debrisTick(sdt); PA.update(sdt); PS.update(sdt);
  flash.intensity *= Math.exp(-9 * dt); if (flash.intensity < .05) flash.intensity = 0;
  cameraTick(dt); aimSun(cam.tgt, Battle.on ? clamp(cam.dist * .5, 16, 46) : 13);
  renderer.render(scene, camera);
}
function boot() {
  Save.load(); initScene(); initBuilderUI(); initMenu(); initNetUI(); initAudioUI(); initInput(); toMenu();
  cam.tgt.copy(cam.gtgt); cam.dist = cam.gdist; cam.th = cam.gth; cam.ph = cam.gph;
  requestAnimationFrame(frame);
}
boot();
