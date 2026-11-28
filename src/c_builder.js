// Workshop: blueprints, the AI designer, and the grid builder.
const BW = 4, BH = 7, MAXPARTS = 130, BENCH_Y = 1.02;   // bench is 9 x 9 cells, 8 tall
const NAMES = ['Marquise', 'Halcyon', 'Vesper', 'Argent', 'Corvid', 'Lumen', 'Bastion', 'Seraph', 'Calliope', 'Ouroboros', 'Obsidian Wren', 'Tessellate', 'Grey Heron', 'Mistral', 'Cinder', 'Palisade'];
const DOCTRINES = [['auto', 'Auto'], ['brawler', 'Brawler'], ['skirmisher', 'Skirmisher'], ['marksman', 'Marksman']];

function bp(fn) {
  const parts = [{ t: 'core', x: 0, y: 1, z: 0, d: 4 }];
  const a = (t, x, y, z, d = 4) => { if (!parts.some(p => p.x === x && p.y === y && p.z === z)) parts.push({ t, x, y, z, d }); };
  const s = (t, x, y, z, d = 4) => { a(t, x, y, z, d); a(t, -x, y, z, MIRROR[d]); };
  fn(a, s); return parts;
}
// Each blueprint is written in build order, essentials first, so trimming from the end always leaves a working machine.
const BLUEPRINTS = {
  Spider: { doc: 'skirmisher', f: (a, s) => { a('frame', 0, 1, 1); a('frame', 0, 1, -1); s('leg', 1, 1, 1, 0); s('leg', 1, 1, -1, 0); s('leg', 1, 1, 0, 0); a('gun', 0, 2, 1); a('gun', 0, 2, 0); a('frame', 0, 1, 2); s('leg', 1, 1, 2, 0); a('saw', 0, 1, 3); a('armor', 0, 2, -1); } },
  Kraken: { doc: 'brawler', f: (a, s) => { a('frame', 0, 1, 1); a('frame', 0, 1, -1); s('tread', 1, 1, 0, 0); s('frame', 1, 2, 0); s('tentacle', 2, 2, 0, 0); a('saw', 0, 1, 2); a('gun', 0, 2, 0); a('armor', 0, 2, 1); a('saw', 0, 2, 2); a('tentacle', 0, 2, -1, 2); } },
  Rover: { doc: 'skirmisher', f: (a, s) => { a('frame', 0, 1, 1); a('frame', 0, 1, -1); s('wheel', 1, 1, 1, 0); s('wheel', 1, 1, -1, 0); a('gun', 0, 2, 1); a('armor', 0, 1, 2); s('frame', 1, 1, 0); s('gun', 1, 2, 0); a('spike', 0, 1, 3); a('shield', 0, 2, -1); a('missile', 0, 2, 0); } },
  Gunship: { doc: 'skirmisher', f: (a, s) => { s('frame', 1, 1, 0); s('rotor', 1, 2, 0, 2); a('frame', 0, 1, -1); a('rotor', 0, 2, -1, 2); a('gun', 0, 1, 1); a('missile', 0, 0, 0); s('wing', 2, 1, 0, 0); s('gun', 1, 0, 0); } },
  Bulwark: { doc: 'auto', f: (a, s) => { a('frame', 0, 1, 1); a('frame', 0, 1, -1); s('tread', 1, 1, 0, 0); a('cannon', 0, 2, 0); a('armor', 0, 1, 2); s('armor', 1, 2, 0); a('shield', 0, 2, -1); s('gun', 1, 3, 0); s('armor', 1, 1, 2); } },
  Ripper: { doc: 'brawler', f: (a, s) => { a('frame', 0, 1, 1); a('frame', 0, 1, -1); s('wheel', 1, 1, 1, 0); s('wheel', 1, 1, -1, 0); a('saw', 0, 1, 2); a('jet', 0, 1, -2, 5); a('armor', 0, 2, 1); a('saw', 0, 2, 2); a('armor', 0, 2, 0); a('jet', 0, 2, -1, 5); a('shield', 0, 3, 0); } },
  Skimmer: { doc: 'skirmisher', f: (a, s) => { s('frame', 1, 1, 0); s('hover', 1, 0, 0, 3); a('gun', 0, 2, 0); a('frame', 0, 1, 1); a('frame', 0, 1, -1); a('hover', 0, 0, 1, 3); a('hover', 0, 0, -1, 3); s('flamer', 1, 2, 0); a('laser', 0, 2, 1); a('jet', 0, 1, -2, 5); } },
  Bombard: { doc: 'marksman', f: (a, s) => { a('frame', 0, 1, 1); a('frame', 0, 1, -1); s('wheel', 1, 1, 1, 0); s('wheel', 1, 1, -1, 0); a('mortar', 0, 2, 0); a('gun', 0, 2, 1); a('missile', 0, 2, -1); a('armor', 0, 1, 2); a('frame', 0, 1, -2); a('mortar', 0, 2, -2); } },
};
const partsCost = parts => parts.reduce((s, p) => s + PARTS[p.t].cost, 0);
function fitBudget(parts, budget) {
  while (parts.length > 1 && partsCost(parts) > budget) {
    const p = parts.pop(), q = parts[parts.length - 1];
    if (q && q.t === p.t && q.x === -p.x && q.x !== 0 && q.y === p.y && q.z === p.z) parts.pop();
  }
  return parts;
}
// Spends whatever budget a blueprint leaves over, keeping the machine in the same mobility class.
function augment(parts, budget) {
  let st = computeStats(parts), cost = st.cost, tries = 0, shields = parts.filter(p => p.t === 'shield').length;
  const mode0 = st.mode, fly = mode0 === 'fly', light = fly || mode0 === 'hover', occ = new Set(parts.map(p => cellKey(p.x, p.y, p.z)));
  const opts = light ? [['frame', 2], ['gun', 3], ['missile', 1.6], ['laser', 1.4], ['rotor', fly ? 2.5 : 0], ['wing', fly ? 1.5 : 0], ['hover', fly ? 0 : 2.5], ['flamer', .5], ['shield', .5], ['cutter', .4], ['mag', .4], ['flip', .3], ['tesla', .5], ['cryo', .4], ['orb', .5], ['repair', .3]]
    : [['armor', 3.5], ['frame', 1.5], ['gun', 3], ['missile', 1.4], ['cannon', 1.2], ['laser', 1.2], ['mortar', .8], ['shield', .7], ['spike', .7], ['saw', .5], ['flamer', .5], ['piston', .6], ['cutter', .6], ['mag', .5], ['flip', .4], ['arc', .6], ['well', .4], ['emp', .4], ['mine', .5], ['tesla', .6], ['rail', .6], ['cryo', .5], ['napalm', .5], ['orb', .5], ['repulse', .4], ['overdrive', .4], ['repair', .4]];
  opts.push(...(light ? AI_EXTRA.light : AI_EXTRA.heavy));
  const total = opts.reduce((s, o) => s + o[1], 0);
  while (tries++ < 200 && budget - cost >= 10 && parts.length < MAXPARTS - 2) {
    let r = Math.random() * total, t = null; for (const o of opts) { r -= o[1]; if (r <= 0) { t = o[0]; break; } } if (!t) continue;
    const def = PARTS[t], base = pick(parts.filter(p => p.t === 'core' || p.t === 'frame' || p.t === 'armor'));
    const d = t === 'spike' || t === 'saw' ? 4 : (def.w || t === 'shield' || t === 'rotor') ? 2 : t === 'wing' ? pick([0, 1]) : t === 'hover' ? 3 : pick([2, 4, 5, 0, 1, 3]);
    const v = DIRS[d], x = base.x + v.x, y = base.y + v.y, z = base.z + v.z;
    if (Math.abs(x) > BW || Math.abs(z) > BW || y < 0 || y > BH || occ.has(cellKey(x, y, z)) || (t === 'shield' && shields >= 2) || (t === 'wing' && x === 0)) continue;
    const pd = t === 'rotor' ? 2 : t === 'hover' ? 3 : t === 'wing' ? (x > 0 ? 0 : 1) : 4;
    const add = [{ t, x, y, z, d: pd }]; if (x !== 0 && !occ.has(cellKey(-x, y, z))) add.push({ t, x: -x, y, z, d: MIRROR[pd] });
    const c = def.cost * add.length; if (cost + c > budget) continue;
    parts.push(...add); const s2 = computeStats(parts);
    const ok = s2.mode === mode0 && (fly ? s2.lift / s2.mass > 1.3 : mode0 === 'hover' ? s2.hov / s2.mass > 1.25 : mode0 === 'ground' ? s2.speed >= 3.4 : true);
    if (!ok) { parts.length -= add.length; continue; }
    for (const a of add) occ.add(cellKey(a.x, a.y, a.z)); cost += c; if (t === 'shield') shields += add.length;
  }
  return parts;
}
function aiDesign(budget, usedPaints = []) {
  budget = Math.min(budget, 4000);
  const bn = pick(Object.keys(BLUEPRINTS)), B = BLUEPRINTS[bn], free = PAINTS.filter(p => !usedPaints.includes(p[1]));
  return { name: pick(NAMES), paint: pick(free.length ? free : PAINTS)[1], trim: pick(Object.keys(TRIMS)), doctrine: B.doc, parts: augment(fitBudget(bp(B.f), budget), budget) };
}
function newDesign(i) { return { name: NAMES[(i * 5 + (Math.random() * 4 | 0)) % NAMES.length], paint: PAINTS[i % PAINTS.length][1], trim: 'brass', doctrine: 'auto', parts: [{ t: 'core', x: 0, y: 1, z: 0, d: 4 }] }; }

// ---------- builder ----------
const Builder = { on: false, player: null, design: null, type: 'frame', dirOv: -1, mirror: true, erase: false, undo: [], budget: 1000, time: 0, group: new T.Group(), gg: new T.Group(), ghost: [], outline: null, lastEv: null, thumbs: {} };
const _ray = new T.Raycaster(), _ndc = new T.Vector2();

function rayBox(o, d, cx, cy, cz) {
  let tmin = -1e9, tmax = 1e9, ax = -1; const c = [cx, cy, cz], oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dd[i]) < 1e-9) { if (Math.abs(oo[i] - c[i]) > .5) return null; continue; }
    let t1 = (c[i] - .5 - oo[i]) / dd[i], t2 = (c[i] + .5 - oo[i]) / dd[i]; if (t1 > t2) { const s = t1; t1 = t2; t2 = s; }
    if (t1 > tmin) { tmin = t1; ax = i; } if (t2 < tmax) tmax = t2; if (tmin > tmax) return null;
  }
  return tmin < 0 || ax < 0 ? null : { t: tmin, n: ax * 2 + (dd[ax] > 0 ? 1 : 0) };
}
function builderPick(ev) {
  const r = canvas.getBoundingClientRect(); _ndc.set((ev.clientX - r.left) / r.width * 2 - 1, -(ev.clientY - r.top) / r.height * 2 + 1); _ray.setFromCamera(_ndc, camera);
  const o = _ray.ray.origin.clone().sub(Builder.group.position), d = _ray.ray.direction; let best = null;
  Builder.design.parts.forEach((p, i) => { const h = rayBox(o, d, p.x, p.y, p.z); if (h && (!best || h.t < best.t)) best = { t: h.t, n: h.n, i }; });
  if (d.y < 0) { const t = (-.5 - o.y) / d.y; if (t > 0 && (!best || t < best.t)) { const x = Math.round(o.x + d.x * t), z = Math.round(o.z + d.z * t); if (Math.abs(x) <= BW && Math.abs(z) <= BW) best = { t, n: 2, i: -1, cell: [x, 0, z] }; } }
  return best;
}
function autoDir(def, x, n) {
  if (def.orient === 'none') return 4; if (def.orient === 'down') return 3; if (Builder.dirOv >= 0) return Builder.dirOv;
  if (def.orient === 'normal') return n; if (def.orient === 'side') return n < 2 ? n : (x < 0 ? 1 : 0); return 4;
}
function planPlace(h) {
  const D = Builder.design, def = PARTS[Builder.type], occ = new Set(D.parts.map(p => cellKey(p.x, p.y, p.z)));
  let c; if (h.i < 0) c = h.cell; else { const p = D.parts[h.i], v = DIRS[h.n]; c = [p.x + v.x, p.y + v.y, p.z + v.z]; }
  const first = { t: Builder.type, x: c[0], y: c[1], z: c[2], d: autoDir(def, c[0], h.n) }, list = [first];
  const inB = p => Math.abs(p.x) <= BW && Math.abs(p.z) <= BW && p.y >= 0 && p.y <= BH;
  const touch = p => DIRS.some(v => occ.has(cellKey(p.x + v.x, p.y + v.y, p.z + v.z)));
  const left = Builder.budget - partsCost(D.parts);
  let why = '';
  if (!Save.owns(Builder.type)) why = 'Locked. Unlock it from the parts panel first.';
  else if (!inB(first)) why = 'Outside the bench: it is 9 wide, 9 long and 8 tall.';
  else if (occ.has(cellKey(first.x, first.y, first.z))) why = 'That spot is taken.';
  else if (!touch(first)) why = 'Parts must touch the machine.';
  else if (D.parts.length >= MAXPARTS) why = 'Part limit reached.';
  else if (def.cost > left) why = `Over budget by ${def.cost - left}.`;
  if (!why && Builder.mirror && first.x !== 0) {
    const m = { t: first.t, x: -first.x, y: first.y, z: first.z, d: MIRROR[first.d] };
    if (!occ.has(cellKey(m.x, m.y, m.z)) && touch(m) && def.cost * 2 <= left && D.parts.length + 2 <= MAXPARTS) list.push(m);
  }
  return { list, ok: !why, why };
}
function pushUndo() { Builder.undo.push(JSON.stringify(Builder.design.parts)); if (Builder.undo.length > 60) Builder.undo.shift(); }
function builderUndo() { const s = Builder.undo.pop(); if (!s) return; Builder.design.parts = JSON.parse(s); Sfx.play('remove'); rebuildPreview(); }
function pruneOrphans(parts) {
  const map = new Map(parts.map(p => [cellKey(p.x, p.y, p.z), p])), seen = new Set([parts[0]]), st = [parts[0]];
  while (st.length) { const p = st.pop(); for (const v of DIRS) { const q = map.get(cellKey(p.x + v.x, p.y + v.y, p.z + v.z)); if (q && !seen.has(q)) { seen.add(q); st.push(q); } } }
  return parts.filter(p => seen.has(p));
}
function removePart(i) {
  const D = Builder.design, p = D.parts[i]; pushUndo();
  let parts = D.parts.filter(q => q !== p);
  if (Builder.mirror && p.x !== 0) parts = parts.filter(q => !(q.t === p.t && q.x === -p.x && q.y === p.y && q.z === p.z));
  D.parts = pruneOrphans(parts); Sfx.play('remove'); rebuildPreview();
}
function builderClick(ev, right) {
  if (!Builder.on) return; const h = builderPick(ev); if (!h) return;
  if (right || Builder.erase) { if (h.i > 0) removePart(h.i); else Sfx.play('deny'); builderHover(ev); return; }
  const plan = planPlace(h); if (!plan.ok) { toast(plan.why); Sfx.play('deny'); return; }
  pushUndo(); Builder.design.parts.push(...plan.list); Sfx.play('place'); rebuildPreview(); builderHover(ev);
}
function builderHover(ev) {
  if (!Builder.on) return; Builder.lastEv = ev;
  const [g0, g1] = Builder.ghost, ol = Builder.outline; g0.visible = g1.visible = ol.visible = false;
  const h = builderPick(ev); if (!h) return;
  if (Builder.erase) { if (h.i > 0) { const p = Builder.design.parts[h.i]; ol.position.set(p.x, p.y, p.z); ol.material.color.set(0xe8604a); ol.visible = true; } return; }
  const plan = planPlace(h); MAT.ghost.color.set(plan.ok ? 0x9fe0b5 : 0xe8604a);
  plan.list.forEach((p, i) => { const g = Builder.ghost[i]; g.position.set(p.x, p.y, p.z); g.quaternion.copy(DIR_Q[p.d]); g.visible = true; });
  ol.position.set(plan.list[0].x, plan.list[0].y, plan.list[0].z); ol.material.color.set(plan.ok ? 0xd2ab63 : 0xe8604a); ol.visible = true;
}
function rebuildPreview() {
  const G = Builder.group, D = Builder.design; G.clear();
  for (const p of D.parts) { const n = makePartNode(p.t, D); n.position.set(p.x, p.y, p.z); n.quaternion.copy(DIR_Q[p.d]); G.add(n); }
  refreshSheet();
}
function selectType(t) {
  Builder.type = t; setErase(false);
  for (const g of Builder.ghost) Builder.gg.remove(g);
  Builder.ghost = [0, 1].map(() => { const g = makePartNode(t, null, MAT.ghost); g.visible = false; Builder.gg.add(g); return g; });
  for (const b of $$('.part')) b.classList.toggle('on', b.dataset.t === t);
  const d = PARTS[t], w = d.w; let spec = `${d.cost} cr · ${d.mass} t · ${d.hp} hp`;
  if (w) spec += ` · ${Math.round(w.dps || w.dmg * w.rof)}/s` + (w.kind === 'melee' || w.kind === 'ram' ? ' contact' : ` at ${w.range} m`);
  const lk = !Save.owns(t), can = Save.data.credits >= (UNLOCK[t] || 0);
  $('#partInfo').innerHTML = `<b>${d.name}</b><div class="spec">${spec}</div><p>${d.desc}</p>` + (lk ? `<button class="cta sm" id="btnUnlock" ${can ? '' : 'disabled'}>${can ? 'Unlock for ' + UNLOCK[t] + ' credits' : 'Locked: costs ' + UNLOCK[t] + ' credits'}</button>` : '');
  if (lk) $('#btnUnlock').onclick = () => { if (Save.buy(t)) { Sfx.play('buy'); toast(d.name + ' unlocked. It is yours to mount.'); refreshCredits(); refreshSheet(); selectType(t); } };
}
function setErase(v) { Builder.erase = v; $('#tErase').classList.toggle('on', v); $('#tBuild').classList.toggle('on', !v); if (Builder.lastEv) builderHover(Builder.lastEv); }
function setMirror(v) { Builder.mirror = v; $('#tMirror').classList.toggle('on', v); }
function cycleFacing() { const seq = [-1, 4, 0, 5, 1, 2, 3]; Builder.dirOv = seq[(seq.indexOf(Builder.dirOv) + 1) % seq.length]; $('#tFace').firstChild.textContent = 'Facing: ' + (Builder.dirOv < 0 ? 'Auto' : DIR_NAME[Builder.dirOv]); if (Builder.lastEv) builderHover(Builder.lastEv); }
let _toastT = 0;
function toast(msg) { if (!msg) return; const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(_toastT); _toastT = setTimeout(() => t.classList.remove('show'), 1800); }

function refreshSheet() {
  const D = Builder.design, S = computeStats(D.parts, D.doctrine), left = Builder.budget - S.cost;
  $('#sCost').textContent = `${S.cost} / ${fmtBudget(Builder.budget)}`; $('#sBar').style.width = clamp(S.cost / Builder.budget * 100, 0, 100) + '%';
  $('#sMass').textContent = S.mass.toFixed(1) + ' t'; $('#sHp').textContent = Math.round(S.hp);
  const tracked = D.parts.some(p => p.t === 'tread');
  $('#sMode').textContent = S.mode === 'fly' ? 'Airborne' : S.mode === 'hover' ? 'Hovering' : S.mode === 'ground' ? (S.legs ? 'Walker' : tracked ? 'Tracked' : 'Wheeled') : S.speed > 0 ? 'Jet sled' : 'Immobile';
  $('#sSpeed').textContent = S.speed.toFixed(1) + ' m/s'; $('#sDps').textContent = Math.round(S.dps) + ' /s';
  $('#sRange').textContent = S.maxRange ? S.maxRange + ' m' : S.melee ? 'Contact' : 'None';
  let warn = 'Battle ready.', fine = true;
  if (S.lift > 0 && S.mode !== 'fly') { warn = `Too heavy to fly: ${S.lift.toFixed(0)} t of lift for ${S.mass.toFixed(1)} t.`; fine = false; }
  else if (S.hov > 0 && S.mode !== 'hover' && S.mode !== 'fly') { warn = `Pads carry ${S.hov} t. The machine weighs ${S.mass.toFixed(1)} t.`; fine = false; }
  else if (S.mode === 'static' && !S.speed) { warn = 'It cannot move. Add wheels, tracks, pads or rotors.'; fine = false; }
  else if (!S.dps) { warn = 'Unarmed. Add a weapon.'; fine = false; }
  const w = $('#sWarn'); w.textContent = warn; w.classList.toggle('fine', fine);
  for (const b of $$('.part')) { const t = b.dataset.t, lk = !Save.owns(t); b.classList.toggle('poor', PARTS[t].cost > left); b.classList.toggle('locked', lk); $('.pc', b).textContent = lk ? 'Unlock ' + UNLOCK[t] : PARTS[t].cost; }
}
function syncSheetControls() {
  const D = Builder.design; $('#bName').value = D.name; $('#bDot').style.background = '#' + new T.Color(D.paint).getHexString();
  for (const b of $$('#swatches .sw')) b.classList.toggle('on', +b.dataset.c === D.paint);
  for (const b of $$('#trims button')) b.classList.toggle('on', b.dataset.v === D.trim);
  for (const b of $$('#docs button')) b.classList.toggle('on', b.dataset.v === D.doctrine);
}
function initBuilderUI() {
  Builder.thumbs = renderThumbs();
  Builder.group.position.y = Builder.gg.position.y = BENCH_Y;
  Builder.outline = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(1.03, 1.03, 1.03)), new T.LineBasicMaterial({ color: 0xd2ab63 })); Builder.outline.visible = false; Builder.gg.add(Builder.outline);
  $('#partList').innerHTML = CATS.map(c => `<div class="cat">${c}</div><div class="grid">` + Object.keys(PARTS).filter(t => t !== 'core' && PARTS[t].cat === c)
    .map(t => `<button class="part" data-t="${t}" title="${PARTS[t].name}"><img src="${Builder.thumbs[t]}" alt=""><span class="pn">${PARTS[t].name}</span><span class="pc">${PARTS[t].cost}</span></button>`).join('') + '</div>').join('');
  for (const b of $$('.part')) b.onclick = () => { Sfx.play('tick'); selectType(b.dataset.t); };
  $('#swatches').innerHTML = PAINTS.map(p => `<button class="sw" data-c="${p[1]}" title="${p[0]}" aria-label="${p[0]}" style="background:#${new T.Color(p[1]).getHexString()}"></button>`).join('');
  for (const b of $$('#swatches .sw')) b.onclick = () => { Builder.design.paint = +b.dataset.c; syncSheetControls(); rebuildPreview(); };
  $('#trims').innerHTML = Object.keys(TRIMS).map(k => `<button data-v="${k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('');
  for (const b of $$('#trims button')) b.onclick = () => { Builder.design.trim = b.dataset.v; syncSheetControls(); rebuildPreview(); };
  $('#docs').innerHTML = DOCTRINES.map(d => `<button data-v="${d[0]}">${d[1]}</button>`).join('');
  for (const b of $$('#docs button')) b.onclick = () => { Builder.design.doctrine = b.dataset.v; syncSheetControls(); };
  $('#bps').innerHTML = Object.keys(BLUEPRINTS).map(k => `<button data-v="${k}">${k}</button>`).join('');
  for (const b of $$('#bps button')) b.onclick = () => { const B = BLUEPRINTS[b.dataset.v]; pushUndo(); const all = fitBudget(bp(B.f), Builder.budget), mine = stripLocked(all); Builder.design.parts = mine; if (mine.length < all.length) toast((all.length - mine.length) + ' locked parts were left out.'); Builder.design.doctrine = B.doc; Sfx.play('place'); syncSheetControls(); rebuildPreview(); };
  $('#bName').oninput = e => { Builder.design.name = e.target.value.trim() || 'Nameless'; };
  $('#tBuild').onclick = () => setErase(false); $('#tErase').onclick = () => setErase(!Builder.erase); $('#tMirror').onclick = () => setMirror(!Builder.mirror);
  $('#tFace').onclick = cycleFacing; $('#tUndo').onclick = builderUndo;
  $('#tClear').onclick = () => { pushUndo(); Builder.design.parts = [Builder.design.parts[0]]; Sfx.play('remove'); rebuildPreview(); };
  $('#btnSheet').onclick = () => $('#sheet').classList.toggle('open');
  addEventListener('keydown', e => {
    if (!Builder.on || e.target.tagName === 'INPUT') return; const k = e.key.toLowerCase();
    if (k === 'z' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); builderUndo(); } else if (k === 'r') cycleFacing(); else if (k === 'm') setMirror(!Builder.mirror); else if (k === 'e') setErase(!Builder.erase);
  });
}
function builderOpen(player, idx) {
  Builder.on = true; Builder.player = player; if (!player.design) player.design = startDesign(idx, player.saved); Builder.design = player.design; Builder.free = !!player.free || !Game.buildTime; $('#btnReady').textContent = player.free ? 'Save to garage' : 'Ready';
  Builder.undo = []; Builder.budget = Game.budget; Builder.time = Game.buildTime; Builder.lastEv = null;
  scene.add(Builder.group, Builder.gg); plinth.visible = true;
  $('#bWho').textContent = player.name; syncSheetControls(); rebuildPreview(); selectType(Builder.type); builderClock();
  cam.gtgt.set(0, 2.8, 0); cam.gdist = 17.5 * Math.max(1, .95 / camera.aspect); cam.zoom = 1; cam.gth = .75; cam.gph = 1.24;
}
function builderClose() { Builder.on = false; scene.remove(Builder.group, Builder.gg); }
function builderClock() { if (Builder.free) { const c = $('#bClock'); c.textContent = Builder.player.free ? 'Garage' : 'No clock'; c.classList.remove('low'); return 99; } const s = Math.max(0, Math.ceil(Builder.time)), c = $('#bClock'); c.textContent = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); c.classList.toggle('low', s <= 10); return s; }
function builderTick(dt) {
  if (!Builder.on || Builder.free) return; const before = Math.ceil(Builder.time); Builder.time -= dt;
  if (Math.ceil(Builder.time) !== before) { const s = builderClock(); if (s <= 10 && s > 0) Sfx.play('tick'); }
  if (Builder.time <= 0) builderDone();
}
