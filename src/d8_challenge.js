// Challenge links: a whole machine packed into the link itself. Whoever opens it fights that machine, run by the AI,
// whenever they like. Nothing is stored on a server and nobody has to be online at the same time.
const SITE = 'https://londaridzelazare-bit.github.io/ironwright/';
// Append only. Links store a part as its position in this list, so reordering would scramble every link already sent.
const TYPE_IDS = ['core', 'frame', 'armor', 'strut', 'wheel', 'tread', 'hover', 'rotor', 'jet', 'wing', 'leg', 'tentacle', 'gun', 'cannon', 'mortar', 'missile', 'laser', 'flamer', 'saw', 'spike',
  'arc', 'well', 'shield', 'piston', 'cutter', 'mag', 'flip', 'emp', 'mine', 'tesla', 'rail', 'cryo', 'napalm', 'orb', 'blink', 'repulse', 'overdrive', 'repair',
  'plate_l', 'plate_h', 'wedge', 'mirror', 'ablat', 'insul', 'spikep', 'truss', 'ballast', 'gascell', 'fuel', 'reactor', 'gyro', 'capac', 'sensor', 'damper', 'living', 'honey', 'glass', 'brace',
  'wheel_s', 'wheel_b', 'wheel_r', 'wheel_a', 'tread_l', 'tread_h', 'ball', 'leg_h', 'leg_f', 'hover_b', 'hover_s', 'rotor_b', 'rotor_s', 'jet_b', 'jet_s', 'wing_b', 'fin', 'spring', 'dash', 'anchor',
  'minigun', 'sniper', 'shotgun', 'flak', 'howitzer', 'cluster', 'swarm', 'torpedo', 'pulse', 'lance_h', 'inferno', 'ripsaw', 'drill', 'maul', 'joust', 'storm', 'tesla_b', 'cryomortar', 'harpoon', 'disc',
  'shield_b', 'shield_s', 'phase', 'cloak', 'jammer', 'dronebay', 'ammo', 'lens', 'amp', 'payload', 'targeting', 'pd', 'smoke', 'tractor', 'stasis', 'recall', 'sentry', 'wall', 'pin', 'berserk'];
// Format 1: "1" + paint + trim + doctrine (one base-36 digit each), then five digits per part (two for the type, three for cell and facing), then ~name~sender.
function encodeDesign(d, from) {
  const b = n => n.toString(36), ix = (a, f) => Math.max(0, a.findIndex(f));
  let s = '1' + b(ix(PAINTS, p => p[1] === d.paint)) + b(ix(Object.keys(TRIMS), k => k === d.trim)) + b(ix(DOCTRINES, x => x[0] === d.doctrine));
  for (const p of d.parts) { const ti = TYPE_IDS.indexOf(p.t); if (p.t === 'core' || ti < 0) continue; s += b(ti).padStart(2, '0') + b((((p.x + 4) * 8 + p.y) * 9 + (p.z + 4)) * 6 + p.d).padStart(3, '0'); }
  return s + '~' + encodeURIComponent(d.name) + '~' + encodeURIComponent(from || '');
}
function decodeDesign(str) {
  try {
    const [body, nm, fr] = String(str).split('~'), n = c => parseInt(c, 36); if (!body || body[0] !== '1' || body.length > 4 + 5 * 140) return null;
    const d = { name: decodeURIComponent(nm || ''), paint: (PAINTS[n(body[1])] || PAINTS[0])[1], trim: Object.keys(TRIMS)[n(body[2])] || 'brass', doctrine: (DOCTRINES[n(body[3])] || DOCTRINES[0])[0], parts: [{ t: 'core', x: 0, y: 1, z: 0, d: 4 }] };
    for (let i = 4; i + 5 <= body.length; i += 5) {
      const t = TYPE_IDS[n(body.slice(i, i + 2))]; let v = n(body.slice(i + 2, i + 5)); if (!t || !(v >= 0)) continue;
      const dir = v % 6; v = (v - dir) / 6; const z = v % 9; v = (v - z) / 9; const y = v % 8, x = (v - y) / 8; d.parts.push({ t, x: x - 4, y, z: z - 4, d: dir });
    }
    const sender = decodeURIComponent(fr || '').trim();
    return { design: sanitizeDesign(d, 1e9), from: sender ? cleanName(sender) : '' };   // everything in a link is untrusted: it goes through the same checks as an online opponent's machine
  } catch (e) { return null; }
}
function challengeLink(d) {
  const here = /github\.io$|^localhost$|^127\./.test(location.hostname) ? location.origin + location.pathname.replace(/[^/]*$/, '') : SITE;
  return here + '#ch' + encodeDesign(d, Save.data.name);
}
function shareChallenge(d) {
  const link = challengeLink(d), box = $('#share'), msg = $('#shareMsg'), base = `Challenge link for ${d.name}. Send it to a friend: they pick or build a machine and fight yours.`;
  $('#shareLink').value = link; box.hidden = false; msg.textContent = base; Sfx.play('tick');
  const copied = () => { msg.textContent = 'Copied. ' + base; };
  try { navigator.clipboard.writeText(link).then(copied, () => $('#shareLink').select()); } catch (e) { $('#shareLink').select(); }
}
function showChallenge(c) {
  Game.challenge = c; const d = c.design, S = computeStats(d.parts, d.doctrine), who = c.from || 'A friend';
  battleClear(); if (Builder.on) builderClose(); setState('challenge'); plinth.visible = true; Show.group.visible = false;
  $('#chTitle').textContent = `${who} dares you to beat ${d.name}`;
  $('#chImg').src = designThumb(d);
  $('#chStats').textContent = `${d.parts.length} parts · ${S.mass.toFixed(0)} t · ${mobilityName(S, d.parts)} · ${Math.round(S.dps)} dmg/s`;
}
function acceptChallenge() {
  const c = Game.challenge; if (!c) return; Sfx.init(); Sfx.play('go'); netClose();
  Game.players = [{ name: Save.data.name || 'You', human: true, design: null }, { name: c.from || 'Challenger', human: false, fixed: true, design: JSON.parse(JSON.stringify(c.design)) }];
  Game.turn = -1; nextTurn();
}
// A challenge arrives in the address: read it once, then clear it so a reload does not ask again.
function checkChallenge() {
  const h = location.hash || ''; if (!h.startsWith('#ch1')) return false;
  const c = decodeDesign(h.slice(3)); try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  if (!c) return false; showChallenge(c); return true;
}
function initChallengeUI() {
  $('#chAccept').onclick = acceptChallenge; $('#chDecline').onclick = () => { Game.challenge = null; toMenu(); };
  $('#shareClose').onclick = () => { $('#share').hidden = true; };
  $('#shareCopy').onclick = () => { const el = $('#shareLink'); el.select(); try { navigator.clipboard.writeText(el.value).then(() => { $('#shareCopy').textContent = 'Copied'; setTimeout(() => { $('#shareCopy').textContent = 'Copy'; }, 1500); }, () => {}); } catch (e) {} };
  $('#btnChallenge').onclick = () => { const r = Battle.robots.find(r => r.local && r.human); if (r) shareChallenge(r.design); };
  addEventListener('hashchange', checkChallenge);
}
