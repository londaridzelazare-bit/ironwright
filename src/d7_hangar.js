// The garage: every machine you have saved, shown as cards. The same screen is used to pick one for a match.
const Hangar = { mode: 'garage', eyebrow: '', title: '', backLabel: 'Back', onPick: null, onNew: null, onBack: null }, _thumbs = new Map();
const STARTERS = [['Rover', 0], ['Spider', 3], ['Kraken', 8], ['Gunship', 1], ['Bulwark', 7]];
function seedRobots() {
  const D = Save.data; D.robots = (Array.isArray(D.robots) ? D.robots : []).slice(0, 40).map(d => sanitizeDesign(d, 1e9));
  if (D.seeded) return;
  if (D.design) D.robots.push(sanitizeDesign(D.design, 1e9));
  for (const [n, c] of STARTERS) D.robots.push({ name: n, paint: PAINTS[c][1], trim: 'brass', doctrine: BLUEPRINTS[n].doc, parts: bp(BLUEPRINTS[n].f) });
  D.seeded = true; Save.store();
}
// Every machine you finish is kept. With an index it replaces that machine, otherwise it is added at the front.
function saveRobot(d, i) { const c = sanitizeDesign(d, 1e9), L = Save.data.robots; if (Number.isInteger(i) && L[i]) L[i] = c; else L.unshift(c); if (L.length > 40) L.length = 40; Save.store(); }
function mobilityName(S, parts) { return S.mode === 'fly' ? 'Flyer' : S.mode === 'hover' ? 'Hover' : S.mode === 'ground' ? (S.legs ? 'Walker' : parts.some(p => p.t === 'tread') ? 'Tracked' : 'Wheeled') : 'Static'; }
function designThumb(d) {
  const key = d.paint + d.trim + JSON.stringify(d.parts); if (_thumbs.has(key)) return _thumbs.get(key);
  const sc = new T.Scene(), l = new T.DirectionalLight(0xffe2c0, 3.4), g = new T.Group(); sc.environment = scene.environment; l.position.set(-3, 4, 4); sc.add(l, new T.HemisphereLight(0xbfd8ff, 0x8090a8, .9), g);
  for (const p of d.parts) { const n = makePartNode(p.t, d); n.position.set(p.x, p.y, p.z); n.quaternion.copy(DIR_Q[p.d]); g.add(n); }
  const bb = new T.Box3().setFromObject(g), c = bb.getCenter(V()), r = bb.getSize(V()).length() / 2, cam2 = new T.PerspectiveCamera(30, 4 / 3, .1, 300), W = 320, H = 240, cv = document.createElement('canvas');
  cam2.position.set(c.x + r * 1.7, c.y + r * 1.1, c.z + r * 2.4); cam2.lookAt(c); cv.width = W; cv.height = H;
  renderer.setPixelRatio(1); renderer.setSize(W, H, false); renderer.setClearColor(0, 0); renderer.render(sc, cam2); cv.getContext('2d').drawImage(renderer.domElement, 0, 0);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); resize();
  const url = cv.toDataURL(); _thumbs.set(key, url); if (_thumbs.size > 80) _thumbs.delete(_thumbs.keys().next().value); return url;
}
function openHangar(o) {
  Object.assign(Hangar, { backLabel: 'Back' }, o); setState('hangar'); plinth.visible = true; Show.group.visible = true;
  cam.gtgt.set(0, 2.6, 0); cam.gdist = 20; cam.zoom = 1; cam.gph = 1.36; renderHangar();
}
function renderHangar() {
  const grid = $('#hgGrid'), pickMode = Hangar.mode === 'pick', mk = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  $('#hgEyebrow').textContent = Hangar.eyebrow; $('#hgTitle').textContent = Hangar.title; $('#hgBack').textContent = Hangar.backLabel; $('#hgBack').onclick = () => { Sfx.play('tick'); Hangar.onBack(); };
  grid.textContent = '';
  const add = mk('button', 'rcard new'); add.append(mk('span', 'plus', '+'), mk('b', '', 'Build a new machine'), mk('small', '', pickMode ? 'Opens the workshop, then you fight with it' : 'Opens the workshop'));
  add.onclick = () => { Sfx.play('go'); Hangar.onNew(); }; grid.append(add);
  Save.data.robots.forEach((d, i) => {
    const S = computeStats(d.parts, d.doctrine), over = pickMode && S.cost > Game.budget, card = mk('div', 'rcard'), img = new Image(), row = mk('div', 'ract');
    img.src = designThumb(d); img.alt = '';
    const use = mk('button', pickMode ? 'use' : '', over ? 'Over budget' : pickMode ? 'Fight' : 'Edit'), del = mk('button', '', 'Remove');
    use.disabled = over; use.onclick = () => { Sfx.play('go'); Hangar.onPick(JSON.parse(JSON.stringify(d)), i); };
    del.onclick = () => {   // two clicks to remove, so a slip does not cost you a machine
      if (del.classList.contains('warn')) { Save.data.robots.splice(i, 1); Save.store(); Sfx.play('remove'); renderHangar(); return; }
      del.classList.add('warn'); del.textContent = 'Really remove?'; setTimeout(() => { del.classList.remove('warn'); del.textContent = 'Remove'; }, 2600);
    };
    if (pickMode) row.append(use, del); else { const ch = mk('button', '', 'Challenge'); ch.onclick = () => shareChallenge(d); row.append(use, ch, del); }
    card.append(img, mk('b', '', d.name), mk('small', '', `${d.parts.length} parts · ${S.mass.toFixed(0)} t · ${mobilityName(S, d.parts)} · ${Math.round(S.dps)} dmg/s`), row); grid.append(card);
  });
}
function openGarage() {
  openHangar({ mode: 'garage', eyebrow: 'Garage', title: 'Your machines', backLabel: 'Back to menu', onBack: toMenu,
    onPick: (d, i) => { setState('build'); Show.group.visible = false; builderOpen({ name: 'Garage', human: true, design: d, free: true, editIndex: i, then: openGarage }, 0); },
    onNew: () => { setState('build'); Show.group.visible = false; builderOpen({ name: 'Garage', human: true, design: null, free: true, then: openGarage }, 0); } });
}
