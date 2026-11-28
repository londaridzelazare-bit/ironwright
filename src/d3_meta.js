// Progression (credits, unlocks, the saved machine), the audio mixer, and the synthesised rock soundtrack.
const UNLOCK = { wing: 250, flamer: 300, mortar: 400, hover: 450, rotor: 500, cannon: 550, shield: 600, missile: 650, arc: 700, laser: 750, well: 900 };
const AUDIO_DEFAULT = { master: .8, music: .5, sfx: .8, ui: .7, mute: false };
const Save = {
  data: { credits: 0, owned: [], audio: Object.assign({}, AUDIO_DEFAULT), design: null, name: '', robots: [], seeded: false },
  load() {
    try {
      const d = JSON.parse(localStorage.getItem('ironwright.v1') || 'null'); if (!d || typeof d !== 'object') return;
      this.data.credits = Math.max(0, Math.floor(+d.credits || 0)); this.data.owned = (Array.isArray(d.owned) ? d.owned : []).filter(t => has(UNLOCK, t));
      this.data.audio = Object.assign({}, AUDIO_DEFAULT, d.audio || {}); this.data.design = d.design || null; this.data.name = String(d.name || '').slice(0, 16); this.data.robots = Array.isArray(d.robots) ? d.robots : []; this.data.seeded = !!d.seeded;
    } catch (e) {}
  },
  store() { try { localStorage.setItem('ironwright.v1', JSON.stringify(this.data)); } catch (e) {} },
  owns() { return true; },   // locking is switched off for everyone; the unlock prices above are kept for later
  // A purchase either fully happens or does not happen at all.
  buy(t) { const c = UNLOCK[t]; if (!c || this.owns(t) || this.data.credits < c) return false; this.data.credits -= c; this.data.owned.push(t); this.store(); return true; },
  goal() { return Object.keys(UNLOCK).filter(t => !this.owns(t)).sort((a, b) => UNLOCK[a] - UNLOCK[b])[0] || null; }
};
const stripLocked = parts => pruneOrphans(parts.filter(p => Save.owns(p.t)));
function startDesign(idx, useSaved) {
  const d = newDesign(idx), s = Save.data.design; if (!useSaved || !s) return d;
  const c = sanitizeDesign(s, 1e9); c.parts = fitBudget(stripLocked(c.parts), Game.budget); return c;
}
function refreshCredits() { for (const el of $$('.credits')) el.textContent = Save.data.credits.toLocaleString('en-US') + ' cr'; }
// Pays out once per completed match and returns the breakdown for the verdict card.
function payout() {
  if (Battle.paid) return ''; Battle.paid = true;
  const mine = Battle.robots.filter(r => r.local && r.human); if (!mine.length) return '';
  const win = mine.includes(Battle.winner), part = Math.round(25 * Math.min(1, Math.max(...mine.map(r => r.dealt)) / 900)), sum = 100 + (win ? 50 : 0) + part;
  Save.data.credits += sum; Save.store(); refreshCredits();
  const g = Save.goal(), need = g ? UNLOCK[g] : 0;
  return `<div class="pay"><span>Match completed</span><b class="num">+100</b>${win ? '<span>Victory</span><b class="num">+50</b>' : ''}<span>Combat</span><b class="num">+${part}</b><span class="tot">Balance</span><b class="num tot">${Save.data.credits.toLocaleString('en-US')} cr</b></div>` +
    (g ? `<div class="goal"><span>${Save.data.credits >= need ? 'You can unlock' : 'Next unlock'}: ${PARTS[g].name}</span><span class="num">${Math.min(Save.data.credits, need)} / ${need}</span></div><div class="bar"><i style="width:${Math.min(100, Save.data.credits / need * 100)}%"></i></div>` : '');
}

// ---------- audio mixer ----------
function applyAudio() {
  if (!Sfx.ctx) return; const a = Save.data.audio, t = Sfx.ctx.currentTime;
  Sfx.gMaster.gain.setTargetAtTime(a.mute ? 0 : a.master, t, .02); Sfx.gMusic.gain.setTargetAtTime(a.music, t, .02); Sfx.gSfx.gain.setTargetAtTime(a.sfx, t, .02); Sfx.gUi.gain.setTargetAtTime(a.ui, t, .02);
}
function initAudioUI() {
  const a = Save.data.audio, panel = $('#audio');
  $('#auMute').checked = !!a.mute; $('#auMute').onchange = e => { Sfx.init(); a.mute = e.target.checked; applyAudio(); Save.store(); };
  for (const k of ['master', 'music', 'sfx', 'ui']) {
    const el = $('#au_' + k); el.value = Math.round(a[k] * 100);
    el.oninput = () => { Sfx.init(); a[k] = el.value / 100; applyAudio(); Save.store(); if (k === 'ui') Sfx.play('tick', 120); if (k === 'sfx') Sfx.play('shot', 120); };
  }
  for (const b of $$('.btnAudio')) b.onclick = () => { Sfx.init(); panel.hidden = !panel.hidden; };
  $('#auClose').onclick = () => { panel.hidden = true; };
}

// ---------- soundtrack: an original riff, sequenced and synthesised live ----------
const Music = {
  mode: 'garage', heat: 0, step: 0, next: 0, tm: null, bpm: 128,
  start() {
    if (this.tm || !Sfx.ctx) return; const c = Sfx.ctx;
    this.bus = c.createGain(); this.bus.gain.value = .55; this.bus.connect(Sfx.gMusic);
    const ws = c.createWaveShaper(), n = 512, cv = new Float32Array(n); for (let i = 0; i < n; i++) cv[i] = Math.tanh((i / (n - 1) * 2 - 1) * 7); ws.curve = cv; ws.oversample = '2x';
    const lp = c.createBiquadFilter(), hp = c.createBiquadFilter(), out = c.createGain(); lp.type = 'lowpass'; lp.frequency.value = 2900; hp.type = 'highpass'; hp.frequency.value = 95; out.gain.value = .15;
    this.gtr = c.createGain(); this.gtr.gain.value = .55; this.gtr.connect(ws); ws.connect(hp); hp.connect(lp); lp.connect(out); out.connect(this.bus);
    this.next = c.currentTime + .1; this.tm = setInterval(() => this.sched(), 80);
  },
  sched() { const c = Sfx.ctx, sp = 60 / this.bpm / 4; if (this.next < c.currentTime) this.next = c.currentTime + .05; while (this.next < c.currentTime + .3) { this.note(this.step, this.next, sp); this.step = (this.step + 1) % 64; this.next += sp; } },
  env(g, t, v, dur) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + dur); },
  osc(type, f, t, dur, vol, dest, f1) { const c = Sfx.ctx, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur); this.env(g, t, vol, dur); o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .02); },
  hit(t, dur, vol, type, freq) { const c = Sfx.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = Sfx.nb; f.type = type; f.frequency.value = freq; this.env(g, t, vol, dur); s.connect(f); f.connect(g); g.connect(this.bus); s.start(t, Math.random() * .5, dur + .05); },
  chug(t, f, dur, vol) { for (const m of [1, 1.498, 2]) this.osc('sawtooth', f * m, t, dur, vol * .34, this.gtr); },
  note(s, t, sp) {
    const bar = (s >> 4) & 3, i = s & 15, cb = this.mode === 'combat', hot = cb ? .55 + this.heat * .45 : 0, root = [82.41, 82.41, 98, 110][bar], N = null;
    if (i % 8 === 0 || (cb && (i === 6 || (bar & 1 && i === 11)))) this.osc('sine', 150, t, .2, .95, this.bus, 42);
    if (i === 4 || i === 12) { this.hit(t, .16, cb ? .5 : .3, 'bandpass', 1900); this.osc('triangle', 190, t, .09, .25, this.bus, 120); }
    if (cb ? (i % 2 === 0 || hot > .85) : i % 4 === 2) this.hit(t, .04, i % 4 === 2 ? .13 : .07, 'highpass', 7000);
    const riff = cb ? [0, N, 0, 3, N, 0, 5, N, 0, N, 0, 7, 5, N, 3, N] : [0, N, N, 0, N, N, 7, N, 0, N, N, 0, N, 5, N, 3], v = riff[i];
    if (v !== N) { const c = Sfx.ctx, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(); o.type = 'sawtooth'; o.frequency.value = root * 2 ** (v / 12); f.type = 'lowpass'; f.frequency.value = 420; this.env(g, t, .5, sp * 1.8); o.connect(f); f.connect(g); g.connect(this.bus); o.start(t); o.stop(t + sp * 2); }
    if (cb) { const lead = bar === 3 && i >= 8 ? [12, N, 10, N, 7, 10, 12, 15][i - 8] : v; if (lead !== N && lead !== undefined) this.chug(t, root * 2 * 2 ** (lead / 12), sp * (i % 4 === 0 ? 1.9 : 1.05), hot); }
    else if (i === 4 || i === 12 || (bar === 3 && i === 14)) this.chug(t, root * 2, sp * .7, .3);
  },
  // After a decisive hit the band drops out for a breath, then comes back.
  duck() { if (!this.bus) return; const t = Sfx.ctx.currentTime; this.bus.gain.cancelScheduledValues(t); this.bus.gain.setTargetAtTime(.1, t, .05); this.bus.gain.setTargetAtTime(.55, t + 1.2, .5); }
};
