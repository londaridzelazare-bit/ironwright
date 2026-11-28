// Online rooms over PeerJS (WebRTC). The host's browser runs the authoritative fight; everyone else
// predicts locally and is corrected by checkpoints. Damage and breakage only ever come from the host.
const Net = { role: null, peer: null, conns: [], hostConn: null, code: '', players: [], myId: null, ev: [], mute: false, cpT: 0, inT: 0, lastIn: '', addAI: false, designs: {}, phase: 'idle', deadline: 0, entries: null, myDesign: null };
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', PEER_PREFIX = 'ironwright-v1-';
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const cleanName = s => String(s || '').replace(/[<>&"']/g, '').trim().slice(0, 16) || 'Player';

// Everything that arrives from another browser is untrusted: rebuild it from known-good pieces.
function sanitizeDesign(d, budget) {
  const out = { name: 'Nameless', paint: PAINTS[0][1], trim: 'brass', doctrine: 'auto', parts: [{ t: 'core', x: 0, y: 1, z: 0, d: 4 }] };
  if (!d || typeof d !== 'object') return out;
  out.name = String(d.name || '').replace(/[<>&"']/g, '').trim().slice(0, 18) || 'Nameless';
  if (PAINTS.some(p => p[1] === d.paint)) out.paint = d.paint;
  if (typeof d.trim === 'string' && has(TRIMS, d.trim)) out.trim = d.trim;
  if (DOCTRINES.some(x => x[0] === d.doctrine)) out.doctrine = d.doctrine;
  const seen = new Set(['0,1,0']);
  if (Array.isArray(d.parts)) for (const p of d.parts.slice(0, MAXPARTS + 5)) {
    if (!p || typeof p.t !== 'string' || p.t === 'core' || !has(PARTS, p.t) || ![p.x, p.y, p.z, p.d].every(Number.isInteger)) continue;
    if (Math.abs(p.x) > BW || Math.abs(p.z) > BW || p.y < 0 || p.y > BH || p.d < 0 || p.d > 5 || out.parts.length >= MAXPARTS) continue;
    const k = cellKey(p.x, p.y, p.z); if (seen.has(k)) continue; seen.add(k); out.parts.push({ t: p.t, x: p.x, y: p.y, z: p.z, d: p.d });
  }
  out.parts = fitBudget(pruneOrphans(out.parts), budget); return out;
}
function netMsg(t) { $('#netMsg').textContent = t; $('#lobbyMsg').textContent = t; }
function netSendAll(m, except) { for (const c of Net.conns) if (c.open && c !== except) c.send(m); }
function netToHost(m) { if (Net.hostConn && Net.hostConn.open) Net.hostConn.send(m); }
function netClose() {
  const p = Net.peer; Object.assign(Net, { role: null, peer: null, conns: [], hostConn: null, code: '', players: [], myId: null, ev: [], designs: {}, phase: 'idle', entries: null });
  Game.mode = 'local'; try { if (p) p.destroy(); } catch (e) {}
}
const NO_NET = 'Online rooms cannot open from this page. Use the game’s own website link instead.';
function netHost() {
  if (typeof Peer === 'undefined') { netMsg(NO_NET); return; }
  netClose(); Net.role = 'host'; Net.code = Array.from({ length: 5 }, () => CODE_CHARS[Math.random() * CODE_CHARS.length | 0]).join(''); netMsg('Opening a room…');
  const peer = new Peer(PEER_PREFIX + Net.code), name = cleanName($('#netName').value); Net.peer = peer;
  const to = setTimeout(() => { if (Net.peer === peer && !Net.myId) { netClose(); netMsg(NO_NET); } }, 10000);
  peer.on('open', id => { clearTimeout(to); if (Net.peer !== peer) return; Net.myId = id; Net.players = [{ id, name }]; Net.phase = 'lobby'; Game.mode = 'online'; showLobby(); });
  peer.on('connection', c => { Net.conns.push(c); c.on('data', m => hostHandle(c, m)); c.on('close', () => hostDrop(c)); });
  peer.on('error', e => { if (Net.peer !== peer) return; if (e.type === 'unavailable-id') { clearTimeout(to); netHost(); } else if (!Net.myId) { clearTimeout(to); netClose(); netMsg(NO_NET); } });
}
function netJoin() {
  if (typeof Peer === 'undefined') { netMsg(NO_NET); return; }
  const code = String($('#netCode').value || '').trim().toUpperCase(); if (!/^[A-Z0-9]{5}$/.test(code)) { netMsg('Type the five-character room code your friend sent.'); return; }
  netClose(); Net.role = 'client'; Net.code = code; netMsg('Connecting…');
  const peer = new Peer(), name = cleanName($('#netName').value); Net.peer = peer;
  const to = setTimeout(() => { if (Net.peer === peer && Net.phase === 'idle') { netClose(); netMsg('Could not reach that room. Check the code and try again.'); } }, 12000);
  peer.on('open', id => {
    if (Net.peer !== peer) return; Net.myId = id;
    const c = peer.connect(PEER_PREFIX + code, { reliable: true, serialization: 'json' }); Net.hostConn = c;
    c.on('open', () => { clearTimeout(to); Game.mode = 'online'; c.send({ t: 'hello', name }); });
    c.on('data', clientHandle);
    c.on('close', () => { if (Net.peer !== peer) return; netClose(); toMenu(); netMsg('The host closed the room.'); });
  });
  peer.on('error', e => { if (Net.peer !== peer) return; clearTimeout(to); const was = Net.phase; netClose(); if (was !== 'idle') toMenu(); netMsg(e.type === 'peer-unavailable' ? 'No room with that code. Check it and try again.' : NO_NET); });
}
function netLobbyCast() { netSendAll({ t: 'lobby', players: Net.players, time: Game.buildTime, budget: Game.budget, ai: Net.addAI, arena: Game.arena }); showLobby(); }
function hostDrop(c) {
  Net.conns = Net.conns.filter(x => x !== c); const i = Net.players.findIndex(p => p.id === c.peer); if (i < 0) return;
  if (Net.phase === 'lobby') { Net.players.splice(i, 1); netLobbyCast(); }
  else { Net.players[i].gone = true; if (Net.phase === 'build') netBuildProgress(); }
}
function hostHandle(c, m) {
  if (!m || typeof m !== 'object') return; const pl = Net.players.find(p => p.id === c.peer);
  if (m.t === 'hello') { if (Net.phase !== 'lobby' || Net.players.length >= 3) { c.send({ t: 'full' }); return; } if (!pl) { Net.players.push({ id: c.peer, name: cleanName(m.name) }); netLobbyCast(); } }
  else if (m.t === 'design' && pl && Net.phase === 'build') { Net.designs[pl.id] = sanitizeDesign(m.design, Game.budget); netBuildProgress(); }
  else if (m.t === 'in' && pl && Battle.on) { const r = Battle.robots.find(r => r.pid === pl.id); if (r && r.pilot) { const i = r.inp; i.f = clamp(+m.f || 0, -1, 1); i.t = clamp(+m.tn || 0, -1, 1); i.fire = !!m.fire; i.u = clamp(+m.u || 0, -1, 1); i.g = !!m.g; i.a = !!m.a; i.p = !!m.p; i.rl = clamp(+m.rl || 0, -1, 1); } }
}
function clientHandle(m) {
  if (!m || typeof m !== 'object') return;
  const roster = l => (Array.isArray(l) ? l : []).slice(0, 3).map(p => ({ id: String(p && p.id), name: cleanName(p && p.name) }));
  switch (m.t) {
    case 'full': netClose(); netMsg('That room is full or already playing.'); break;
    case 'lobby': Net.players = roster(m.players); Net.phase = 'lobby'; Game.buildTime = +m.time ? clamp(+m.time, 30, 600) : 0; Game.budget = Math.max(100, +m.budget || 1000); Net.addAI = !!m.ai; setArena(m.arena); showLobby(); break;
    case 'build': Net.players = roster(m.players); Net.phase = 'build'; Game.buildTime = +m.time ? clamp(+m.time, 30, 600) : 0; Game.budget = Math.max(100, +m.budget || 1000); enterOnlineBuild(); break;
    case 'ready': if (Game.state === 'pass') $('#passText').textContent = waitText(+m.n || 0, +m.of || 0); break;
    case 'fight': if (Array.isArray(m.entries)) { Net.phase = 'fight'; Game.arenaNow = typeof m.arena === 'string' && has(THEMES, m.arena) ? m.arena : 'ground'; onlineFight(m.entries.slice(0, 3).map(e => ({ design: sanitizeDesign(e && e.design, 1e9), owner: cleanName(e && e.owner), pid: String(e && e.pid), human: !!(e && e.human) })), !!m.pilot); } break;
    case 'cp': applyCheckpoint(m); break;
    case 'ev': applyEvents(m.e); break;
    case 'end': if (Battle.on && !Battle.shown) { Battle.winner = Battle.robots[m.w] || null; Battle.timeout = !!m.timeout; Battle.ended = Battle.shown = true; showResults(); } break;
  }
}
function showLobby() {
  setState('lobby'); Show.group.visible = true; const host = Net.role === 'host';
  $('#lobbyCode').textContent = Net.code;
  const ul = $('#lobbyPlayers'); ul.textContent = '';
  Net.players.forEach((p, i) => { const li = document.createElement('div'); li.className = 'slot'; const dot = document.createElement('i'); dot.className = 'dot'; dot.style.background = '#' + new T.Color(PAINTS[i][1]).getHexString(); const b = document.createElement('span'); b.textContent = p.name + (p.id === Net.myId ? ' (you)' : '') + (i === 0 ? ' · host' : ''); li.append(dot, b); ul.append(li); });
  const mins = Game.buildTime / 60, n = Net.players.length + (Net.addAI && Net.players.length < 3 ? 1 : 0);
  $('#lobbyRules').textContent = `${mins ? mins + ' minute' + (mins > 1 ? 's' : '') + ' to build' : 'No build clock'} · ${fmtBudget(Game.budget)} credits of parts \u00b7 ${ARENAS.find(a => a[0] === Game.arena)[1]}` + (Net.addAI ? ' · one AI contender joins' : '');
  $('#lobbyAiRow').hidden = !host; $('#btnLobbyStart').hidden = !host; $('#btnLobbyStart').disabled = n < 2;
  for (const b of $$('#segAi button')) b.classList.toggle('on', (b.dataset.v === '1') === Net.addAI);
  netMsg(host ? (n < 2 ? 'Waiting for someone to join. Send them this page’s link and the code.' : 'Everyone here? Start when ready.') : 'Connected. Waiting for the host to start.');
}
function hostStartBuild() {
  if (Net.role !== 'host') return; Net.phase = 'build'; Net.designs = {}; Net.players = Net.players.filter(p => !p.gone);
  Net.deadline = Game.buildTime ? performance.now() + (Game.buildTime + 45) * 1000 : Infinity;
  netSendAll({ t: 'build', players: Net.players, time: Game.buildTime, budget: Game.budget }); enterOnlineBuild();
}
function enterOnlineBuild() {
  const idx = Math.max(0, Net.players.findIndex(p => p.id === Net.myId)), name = Net.players[idx] ? Net.players[idx].name : 'Player'; battleClear(); if (Builder.on) builderClose();
  openHangar({ mode: 'pick', eyebrow: 'Room ' + Net.code, title: 'Choose your machine', backLabel: 'Leave the room', onBack: () => { netClose(); toMenu(); },
    onPick: d => netDesignDone(d),
    onNew: () => { setState('build'); Show.group.visible = false; builderOpen({ name, human: true, design: null, then: d => netDesignDone(d) }, idx); } });
}
const waitText = (n, of) => n >= of ? 'Everyone is ready. Rolling out…' : `${n} of ${of} machines are ready. The fight starts when the rest lock in or the clock runs out.`;
function netDesignDone(d) {
  Net.myDesign = d; setState('pass'); plinth.visible = true; $('#btnBegin').hidden = true;
  $('#passEyebrow').textContent = 'Room ' + Net.code; $('#passTitle').textContent = 'Machine locked in'; $('#passText').textContent = waitText(1, Net.players.length);
  if (Net.role === 'host') { Net.designs[Net.myId] = sanitizeDesign(d, Game.budget); netBuildProgress(); } else netToHost({ t: 'design', design: d });
}
function netBuildProgress() {
  const live = Net.players.filter(p => !p.gone), n = live.filter(p => Net.designs[p.id]).length;
  netSendAll({ t: 'ready', n, of: live.length }); if (Game.state === 'pass') $('#passText').textContent = waitText(n, live.length);
  if (n >= live.length && Net.designs[Net.myId]) hostFight();
}
function hostFight(again) {
  if (Net.role !== 'host') return; Net.phase = 'fight';
  if (!again || !Net.entries) {
    const used = [], entries = Net.players.filter(p => !p.gone).map(p => ({ design: Net.designs[p.id] || aiDesign(Game.budget), owner: p.name, pid: p.id, human: true }));
    if (Net.addAI && entries.length < 3) entries.push({ design: aiDesign(Game.budget), owner: 'AI', pid: 'ai', human: false });
    for (const e of entries) { if (used.includes(e.design.paint)) e.design.paint = (PAINTS.find(p => !used.includes(p[1])) || PAINTS[0])[1]; used.push(e.design.paint); }
    Net.entries = entries;
  }
  Game.arenaNow = rollArena();
  netSendAll({ t: 'fight', entries: Net.entries, pilot: Game.pilot, arena: Game.arenaNow }); onlineFight(Net.entries, Game.pilot);
}
function onlineFight(entries, pilot) {
  Game.pilot = pilot; const seen = {};
  startBattleWith(entries.map(e => { const d = JSON.parse(JSON.stringify(e.design)); seen[d.name] = (seen[d.name] || 0) + 1; if (seen[d.name] > 1) d.name += ' ' + 'I'.repeat(seen[d.name]); return { design: d, owner: e.owner, pid: e.pid, human: e.human, local: e.pid === Net.myId, pilot: e.human && pilot, keys: 0 }; }));
}
// host -> everyone, during the fight
function netHostTick(dt) {
  if (Net.ev.length) { netSendAll({ t: 'ev', e: Net.ev }); Net.ev = []; }
  Net.cpT -= dt; if (Net.cpT > 0) return; Net.cpT = .15; const q = v => Math.round(v * 100) / 100;
  netSendAll({ t: 'cp', time: q(Battle.time), r: Battle.robots.map(r => r.alive ? [q(r.pos.x), q(r.pos.y), q(r.pos.z), q(r.vel.x), q(r.vel.y), q(r.vel.z), q(r.yaw), Math.round(r.shield), r.target ? r.target.idx : -1, Math.round(r.dealt), q(r.alt), r.inp.f, r.inp.t, r.inp.fire ? 1 : 0, r.inp.u, r.parts.map(p => p.dead ? -1 : Math.round(p.hp)), r.wall ? [r.wall.b.i, r.wall.nx, r.wall.nz] : 0,
    r.stats.tent ? r.parts.reduce((l, p, j) => { const s = p.tn; if (!p.dead && s && s.mode) l.push([j, s.mode, s.robot ? s.robot.idx : -1, s.robot ? s.robot.parts.indexOf(s.part) : -1, q(s.pt.x), q(s.pt.y), q(s.pt.z), q(s.len), s.box ? s.box.i : -1]); return l; }, []) : 0, r.inp.p ? 1 : 0] : 0) });
}
function applyCheckpoint(m) {
  if (!Battle.on || !Array.isArray(m.r)) return; if (Number.isFinite(m.time)) Battle.time = m.time;
  if (Battle.count > 0) { Battle.count = 0; $('#count').textContent = ''; }   // the host has already started: catch up
  m.r.forEach((a, i) => {
    const r = Battle.robots[i]; if (!r || !r.alive || !Array.isArray(a) || !a.slice(0, 15).every(Number.isFinite)) return;
    const own = r.local, ex = a[0] - r.pos.x, ey = a[1] - r.pos.y, ez = a[2] - r.pos.z, far = Math.hypot(ex, ey, ez) > 5, k = far ? 1 : own ? .12 : .35;
    r.pos.x += ex * k; r.pos.y += ey * k; r.pos.z += ez * k; if (!own || far) r.vel.set(a[3], a[4], a[5]);
    r.yaw += angDiff(r.yaw, a[6]) * (far ? 1 : own ? .12 : .5); r.shield = a[7]; r.target = Battle.robots[a[8]] || null; r.retarget = 2; r.dealt = a[9];
    if (!own) { r.alt = a[10]; r.inp.f = a[11]; r.inp.t = a[12]; r.inp.fire = !!a[13]; r.inp.u = a[14]; r.inp.p = !!a[18]; }
    if (Array.isArray(a[15])) r.parts.forEach((p, j) => { const h = a[15][j]; if (!p.dead && h >= 0) p.hp = h; });
    const wl = a[16], wb = Array.isArray(wl) ? World.boxes[wl[0]] : null; r.wall = wb && !wb.dead ? { b: wb, nx: Math.sign(wl[1]) || 0, nz: Math.sign(wl[2]) || 0 } : null;
    if (r.stats.tent) {
      for (const p of r.parts) if (p.tn) p.tn.mode = 0;
      if (Array.isArray(a[17])) for (const e of a[17]) {
        if (!Array.isArray(e)) continue; const p = r.parts[e[0]]; if (!p || p.dead || p.t !== 'tentacle') continue;
        const s = p.tn || (p.tn = { mode: 0, robot: null, part: null, box: null, pt: V(), len: 0 }), o = Battle.robots[e[2]], q = o && o.parts[e[3]]; if (e[1] === 1 && (!o || !o.alive || !q || q.dead)) continue;
        Object.assign(s, { mode: e[1] === 1 ? 1 : 2, robot: o || null, part: q || null, box: World.boxes[e[8]] || null, len: +e[7] || 2 }); s.pt.set(+e[4] || 0, +e[5] || 0, +e[6] || 0);
      }
    }
  });
}
function applyEvents(list) {
  if (!Battle.on || !Array.isArray(list)) return; const dirty = new Set();
  for (const e of list) {
    if (!Array.isArray(e)) continue; if (e[0] === 'x') { const b = World.boxes[e[1]]; if (b) breakBox(b); continue; } const r = Battle.robots[e[1]]; if (!r || !r.alive) continue;
    if (e[0] === 'b') { const p = r.parts[e[2]]; if (p && !p.dead) { p.hp = 0; breakPart(r, p, null, !!e[3]); dirty.add(r); } }
    else if (e[0] === 'd') destroyRobot(r);
  }
  for (const r of dirty) if (r.alive) restat(r);
}
// client -> host: only the pilot's stick
function netClientTick(dt) {
  const r = Battle.robots.find(r => r.local); if (!r || !r.pilot) return; Net.inT -= dt;
  const i = r.inp, s = i.f + ',' + i.t + ',' + (i.fire ? 1 : 0) + ',' + i.u + ',' + (i.g ? 1 : 0) + (i.a ? 1 : 0) + (i.p ? 1 : 0) + i.rl; if (Net.inT > 0 || (s === Net.lastIn && Net.inT > -.25)) return;
  Net.lastIn = s; Net.inT = .06; netToHost({ t: 'in', f: i.f, tn: i.t, fire: i.fire, u: i.u, g: i.g, a: i.a, p: i.p, rl: i.rl });
}
function netFrame() {
  if (Net.role === 'host' && Net.phase === 'build' && performance.now() > Net.deadline) {
    if (Builder.on) { builderDone(); return; }
    if (Game.state === 'hangar') { netDesignDone(JSON.parse(JSON.stringify(Save.data.robots[0] || aiDesign(Game.budget)))); return; }
    for (const p of Net.players) if (!Net.designs[p.id]) { const d = aiDesign(Game.budget); d.name = p.name.slice(0, 12) + '’s spare'; Net.designs[p.id] = d; }
    hostFight();
  }
}
function initNetUI() {
  $('#btnHost').onclick = () => { Sfx.init(); Save.data.name = $('#netName').value; Save.store(); netHost(); };
  $('#btnJoin').onclick = () => { Sfx.init(); Save.data.name = $('#netName').value; Save.store(); netJoin(); };
  $('#netCode').onkeydown = e => { if (e.key === 'Enter') $('#btnJoin').click(); };
  $('#netName').value = Save.data.name || '';
  const fromHash = () => { const h = (location.hash || '').slice(1).toUpperCase(); if (/^[A-Z0-9]{5}$/.test(h)) $('#netCode').value = h; };
  fromHash(); addEventListener('hashchange', fromHash);
  $('#segAi').innerHTML = '<button data-v="0">Off</button><button data-v="1">On</button>';
  for (const b of $$('#segAi button')) b.onclick = () => { Net.addAI = b.dataset.v === '1'; netLobbyCast(); };
  $('#btnLobbyStart').onclick = () => { Sfx.play('go'); hostStartBuild(); };
  $('#btnBegin').hidden = true;
  $('#btnLobbyLeave').onclick = () => { netClose(); toMenu(); netMsg('You left the room.'); };
  $('#btnCopy').onclick = () => {
    const link = location.origin + location.pathname.replace(/[^/]*$/, '') + '#' + Net.code, done = () => { $('#btnCopy').textContent = 'Copied'; setTimeout(() => { $('#btnCopy').textContent = 'Copy invite link'; }, 1500); };
    try { navigator.clipboard.writeText(link).then(done, () => netMsg(link)); } catch (e) { netMsg(link); }
  };
}
