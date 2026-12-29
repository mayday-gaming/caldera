// Musica adattiva ed effetti, tutto sintetizzato: nessun file da scaricare.
let A, master, fxBus, musBus, verb, muf, mode = 0, noiseB, timer; // mode: 0 tutto, 1 solo effetti, 2 muto
const hz = m => 440 * 2 ** ((m - 69) / 12), R = Math.random;
function env(g, t, a, v, d, s = 0, r = .05) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(Math.max(.0002, s ? v * s : .0002), t + a + d); if (s) g.gain.exponentialRampToValueAtTime(.0002, t + a + d + r); }
function osc(type, f, t, len, dst, to, det = 0) { const o = A.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len); o.detune.value = det; o.connect(dst); o.start(t); o.stop(t + len + .1); return o; }
const gain = (dst, v = 0) => { const g = A.createGain(); g.gain.value = v; g.connect(dst); return g; };
const filt = (type, f, q, dst) => { const b = A.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; b.connect(dst); return b; };
function nz(t, len, dst, rate = 1) { const s = A.createBufferSource(); s.buffer = noiseB; s.loop = true; s.playbackRate.value = rate; s.connect(dst); s.start(t, R()); s.stop(t + len + .05); return s; }
const out = (bus, pan = 0, wet = 0) => { const p = A.createStereoPanner(); p.pan.value = pan; p.connect(bus); if (wet) { const w = gain(verb, wet); p.connect(w); } return p; };

// ---------- strumenti ----------
const I = {
  bass(m, t, v = .5) { const g = gain(out(musBus, 0, .05)), f = filt('lowpass', 900, 2, g); f.frequency.setValueAtTime(1100, t); f.frequency.exponentialRampToValueAtTime(180, t + .22); osc('triangle', hz(m), t, .4, f); osc('sawtooth', hz(m), t, .4, f, 0, 5); env(g, t, .006, v, .34); },
  pizz(m, t, v = .16, p = -.35) { const g = gain(out(musBus, p, .25)), f = filt('lowpass', 2600, 1, g); osc('triangle', hz(m), t, .25, f); osc('square', hz(m), t, .08, gain(f, .25)); env(g, t, .003, v, .2); },
  xylo(m, t, v = .15, p = .4) { const g = gain(out(musBus, p, .35)); osc('sine', hz(m), t, .4, g); env(g, t, .002, v, .3); const h = gain(out(musBus, p, .2)); osc('sine', hz(m) * 3.93, t, .1, h); env(h, t, .001, v * .5, .06); },
  clar(m, t, len, v = .1, p = .12) { const g = gain(out(musBus, p, .3)), f = filt('lowpass', 1500, 1.5, g), o = osc('square', hz(m) * .985, t, len + .1, f); o.frequency.linearRampToValueAtTime(hz(m), t + .05); const l = A.createOscillator(), lg = gain(o.frequency, hz(m) * .007); l.frequency.value = 5.6; l.connect(lg); l.start(t + .12); l.stop(t + len + .15); env(g, t, .025, v, len, .7, .07); },
  brass(ms, t, len, v = .09, p = 0) { for (const m of ms) { const g = gain(out(musBus, p, .35)), f = filt('lowpass', 500, 2.5, g); f.frequency.setValueAtTime(420, t); f.frequency.linearRampToValueAtTime(2300, t + .05); f.frequency.exponentialRampToValueAtTime(800, t + len + .1); for (const d of [-7, 6]) osc('sawtooth', hz(m), t, len + .1, f, 0, d); env(g, t, .02, v, len, .55, .06); } },
  pad(ms, t, len, v = .03) { for (const m of ms) { const g = gain(out(musBus, 0, .5)), f = filt('lowpass', 850, .5, g); osc('sawtooth', hz(m), t, len + .4, f, 0, -9); osc('sawtooth', hz(m), t, len + .4, f, 0, 9); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .5); g.gain.linearRampToValueAtTime(.0001, t + len + .4); } },
  stacc(m, t, v = .07, p = 0) { for (const d of [-8, 7]) { const g = gain(out(musBus, p, .3)), f = filt('lowpass', 1900, .8, g); f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(500, t + .13); osc('sawtooth', hz(m), t, .16, f, 0, d); env(g, t, .006, v, .12); } },
  harp(m, t, v = .1, p = .4) { const g = gain(out(musBus, p, .5)); osc('triangle', hz(m), t, .9, g); osc('sine', hz(m) * 2, t, .4, gain(g, .3)); env(g, t, .003, v, .8); },
  horn(m, t, len, v = .12, p = -.15) { const g = gain(out(musBus, p, .5)), f = filt('lowpass', 700, 1, g); f.frequency.setValueAtTime(350, t); f.frequency.linearRampToValueAtTime(1150, t + .12); f.frequency.linearRampToValueAtTime(700, t + len); osc('sawtooth', hz(m), t, len + .1, f, 0, -4); osc('triangle', hz(m), t, len + .1, f, 0, 4); env(g, t, .05, v, len, .75, .12); },
  oud(m, t, v = .15, p = .2) { const g = gain(out(musBus, p, .35)), f = filt('bandpass', 1100, .7, g); osc('sawtooth', hz(m), t, .5, f, hz(m) * .995); osc('square', hz(m), t, .3, gain(f, .3)); env(g, t, .002, v * 1.6, .42); },
  choir(ms, t, len, v = .03) { for (const m of ms) for (const [fr, q, a] of [[600, 5, 1], [1050, 7, .5]]) { const g = gain(out(musBus, 0, .6)), f = filt('bandpass', fr, q, g); osc('sawtooth', hz(m), t, len + .3, f, 0, R() * 16 - 8); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * a * 3, t + .35); g.gain.linearRampToValueAtTime(.0001, t + len + .3); } },
  taiko(t, v = .5, hi = 0) { const g = gain(out(musBus, hi ? .3 : -.1, .45)); osc('sine', hi ? 165 : 98, t, .34, g, hi ? 95 : 48); env(g, t, .002, v, .3); const n = gain(out(musBus, 0, .3)), f = filt('lowpass', hi ? 1500 : 800, 1, n); nz(t, .06, f); env(n, t, .001, v * .45, .05); },
  clock(t, v = .06, b = 0) { const g = gain(out(musBus, b ? .55 : -.55, .25)), f = filt('bandpass', b ? 2700 : 3500, 9, g); nz(t, .03, f); env(g, t, .001, v * 4, .022); },
  swell(t, len, v = .07) { const g = gain(out(musBus, 0, .4)), f = filt('highpass', 4500, .6, g); nz(t, len, f); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + len); g.gain.exponentialRampToValueAtTime(.0001, t + len + .05); },
  kick(t, v = .6) { const g = gain(out(musBus)); osc('sine', 130, t, .22, g, 42); env(g, t, .002, v, .2); },
  snare(t, v = .2) { const g = gain(out(musBus, .1, .15)), f = filt('bandpass', 2100, .7, g); nz(t, .14, f); env(g, t, .001, v, .11); const h = gain(out(musBus, .1)); osc('triangle', 210, t, .08, h, 150); env(h, t, .001, v * .5, .06); },
  tick(t, v = .05) { const g = gain(out(musBus, -.25)), f = filt('highpass', 7500, 1, g); nz(t, .05, f); env(g, t, .001, v, .035); },
  block(t, v = .08, hi = 0) { const g = gain(out(musBus, .5, .2)); osc('sine', hi ? 1250 : 930, t, .07, g); env(g, t, .001, v, .05); },
  timp(m, t, v = .4) { const g = gain(out(musBus, -.1, .4)); osc('sine', hz(m) * 1.15, t, .6, g, hz(m)); env(g, t, .003, v, .5); const n = gain(out(musBus)), f = filt('lowpass', 300, 1, n); nz(t, .08, f); env(n, t, .001, v * .5, .06); }
};
// ---------- partitura: re minore, stanza di guerra. Un ostinato 3+3+2 regge tutto; i livelli entrano con la partita ----------
const X = null, CH = { d: [38, [50, 53, 57]], b: [34, [50, 53, 58]], g: [31, [50, 55, 58]], a: [33, [49, 52, 57]], f: [29, [48, 53, 57]], c: [36, [48, 52, 55]], e: [39, [51, 55, 58]] };
// melodie: [sedicesimo, semitoni sopra il re4, durata]
const SEC = {
  M: { ch: 'ddbbggaa', mel: [[[0, 0, 6], [6, 3, 2], [8, 7, 8]], [[0, 5, 4], [4, 3, 4], [8, 2, 4], [12, 0, 4]], [[0, 3, 6], [6, 5, 2], [8, 8, 8]], [[0, 7, 4], [4, 5, 4], [8, 3, 8]], [[0, 5, 6], [6, 8, 2], [8, 12, 8]], [[0, 10, 4], [4, 8, 4], [8, 5, 8]], [[0, 7, 8], [8, 11, 8]], [[0, 7, 12]]] },
  N: { ch: 'dfcgdbea', mel: [[[0, 12, 8], [8, 10, 4], [12, 8, 4]], [[0, 7, 12], [12, 3, 4]], [[0, 10, 8], [8, 5, 8]], [[0, 8, 12], [12, 7, 4]], [[0, 7, 8], [8, 3, 8]], [[0, 8, 6], [6, 7, 2], [8, 3, 8]], [[0, 13, 8], [8, 5, 8]], [[0, 11, 14]]] },
  H: { ch: 'bcddbcaa', mel: [[[0, 3, 4], [4, 8, 4], [8, 12, 8]], [[0, 10, 4], [4, 14, 12]], [[0, 15, 12], [12, 14, 4]], [[0, 12, 14]], [[0, 15, 8], [8, 12, 8]], [[0, 14, 8], [8, 10, 8]], [[0, 11, 8], [8, 14, 8]], [[0, 11, 14]]] },
  W: { ch: 'ddgdbfaa', mel: [[], [], [], [], [], [], [], []] } };
const FORM = ['W', 'M', 'W', 'N', 'M', 'H', 'W', 'N', 'M', 'H'], LEAD = [(m, t, l, v) => I.clar(m, t, l, v * .95), (m, t, l, v) => I.horn(m, t, l, v * 1.25), (m, t, l, v) => I.brass([m - 12], t, l * .9, v * 1.1), (m, t, l, v) => { I.oud(m, t, v * 1.5); if (l > .5) I.oud(m, t + l * .5, v * .7); }];
let heat = 0, want = 0, calm = 0, bar = 0, next = 0, info = {lead: 0, adv: 0, land: 0};
function playBar(n, t, h, q = info) { // h: 0 si pianifica, 1 mobilitazione, 2 battaglia
  const sec = FORM[Math.floor(n / 8) % FORM.length], S = SEC[sec], i = n % 8, [root, tri] = CH[S.ch[i]], st = 60 / [88, 100, 118][h] / 4, at = k => t + k * st, ACC = [0, 3, 6, 8, 11, 14], pass = Math.floor(n / 80) % 2, late = q.land > .6;
  // ostinato: la stessa cellula, sempre più piena
  const cell = [root + 12, tri[0], tri[2], tri[1], root + 12, tri[2], tri[0] + 12, tri[2]];
  if (h === 0) for (let k = 0; k < 16; k += 2) { const a = ACC.includes(k); I.pizz(cell[k / 2 % 8], at(k), a ? .15 : .08, k % 4 ? .3 : -.3); }
  else for (let k = 0; k < 16; k++) { const a = ACC.includes(k); if (h === 1 && !a && k % 2) continue; I.stacc(cell[k % 8], at(k), a ? .085 : .042, k % 2 ? .35 : -.35); }
  // basso
  if (h < 2) { I.bass(root, at(0), .42); I.bass(root, at(6), .3); if (i % 2) I.bass(root + 7, at(11), .28); if (i === 7) I.bass(root + 11 > 45 ? root - 1 : root + 1, at(14), .28); } else ACC.forEach(k => I.bass(root, at(k), k ? .34 : .46));
  // l'orologio della pianificazione
  if (h < 2) for (let k = 0; k < 16; k += 4) I.clock(at(k), h ? .035 : .05, k % 8);
  // arpa: idee che si accendono
  if (h === 0 && (sec === 'W' || i % 4 === 3)) [tri[0] + 12, tri[1] + 12, tri[2] + 12, tri[0] + 24, tri[2] + 12, tri[1] + 24].forEach((m, k) => I.harp(m, at(4 + k * 2), .075, k / 4 - .6));
  I.pad(tri, t, st * 15, h ? .022 : .028); if (h === 2 || late) I.choir([tri[0] + 12, tri[2] + 12], t, st * 15, h === 2 ? .034 : .022);
  // tema: ogni leader ha il suo strumento
  for (const [k, m, l] of S.mel[i]) { const len = l * st, up = q.adv > .3 && h ? 12 : 0; if (h === 0) { if (pass || sec !== 'N') LEAD[q.lead](62 + m, at(k), len, .085); else I.harp(74 + m, at(k), .13, .1); } else { LEAD[q.lead](62 + m + (q.lead === 2 ? 0 : up), at(k), len, .1); if (h === 2 || late) I.horn(50 + m, at(k), len, .11, .25); } }
  // tamburi
  if (h === 0) { I.taiko(at(0), .24); if (i % 2) I.taiko(at(11), .13, 1); } else if (h === 1) { I.taiko(at(0), .42); I.taiko(at(6), .3); I.taiko(at(11), .22, 1); I.taiko(at(14), .16, 1); if (i % 2) I.snare(at(12), .07); }
  else { ACC.forEach((k, j) => I.taiko(at(k), j ? .4 : .58, j === 2 || j === 4)); [4, 12].forEach(k => I.snare(at(k), .17)); [7, 15].forEach(k => I.snare(at(k), .06)); if (i % 2 === 0) { I.brass([tri[0], tri[2]], at(0), st * 2, .075, -.2); I.brass([tri[0], tri[2]], at(6), st * 1.4, .06, -.2); } }
  if (h && i % 4 === 3) { for (let k = 0; k < 6; k++) I.taiko(at(10 + k), .1 + k * .045, k % 2); I.swell(at(8), st * 8, h > 1 ? .07 : .045); }
  if (h && q.adv < -.3) { I.stacc(root + 25, at(2), .06); I.stacc(root + 25, at(10), .06); I.taiko(at(9), .3); } // stai perdendo: semitono che stringe
  if (i === 0 && h === 2) I.timp(root + 12, at(0), .4);
  return st * 16;
}
function pump() { if (!A || mode || document.hidden) { next = 0; return; } if (next < A.currentTime) next = A.currentTime + .08; while (next < A.currentTime + .7) { if (want > heat) FX.mobilize(next); heat = want; next += playBar(bar++, next, heat); } }

// ---------- effetti ----------
const tn = (f, t, d, type = 'triangle', v = .12, to = 0, p = 0, wet = .1) => { const g = gain(out(fxBus, p, wet)); osc(type, f, t, d, g, to); env(g, t, .004, v, d); };
const ns = (t, d, type, f, v, to = 0, p = 0, q = 1, wet = .08) => { const g = gain(out(fxBus, p, wet)), b = filt(type, f, q, g); if (to) { b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); } nz(t, d, b); env(g, t, .004, v, d); };
const seq = (ns_, t, st, fn) => ns_.forEach((n, i) => n !== X && fn(hz(n), t + i * st, i));
const fan = (ms, t, d, v = .1) => { const old = musBus; musBus = fxBus; I.brass(ms, t, d, v * .36); musBus = old; };
const stomp = (t, v = .5, p = 0) => { tn(95, t, .16, 'sine', v * .55, 38, p); ns(t, .09, 'lowpass', 500, v * .35, 0, p); ns(t + .03, .06, 'bandpass', 2400, v * .05, 0, p, 4); };
const clank = (t, f = 700, v = .1, p = 0) => { for (const k of [1, 2.76, 5.4]) tn(f * k, t, .28 / k, 'sine', v / k, 0, p, .35); };
const FX = {
  mobilize: t => { for (let i = 0; i < 9; i++) tn(82, t - .02 + i * .055, .12, 'sine', .05 + i * .02, 60, 0, .4); fan([50, 57], t + .5, .5, .11); },
  // materiali del terreno, quando selezioni
  t_coal: t => { ns(t, .04, 'bandpass', 2600, .2, 0, 0, 3); for (let i = 0; i < 4; i++) ns(t + .07 + R() * .16, .03, 'bandpass', 900 + R() * 900, .13, 0, 0, 3); }, t_iron: t => clank(t, 640, .09), t_plain: t => { [2100, 2500, 2300].forEach((f, i) => tn(f, t + i * .07, .05, 'sine', .035, f * 1.18, .4)); },
  t_heart: t => { tn(55, t, .5, 'sine', .25, 44); tn(55, t + .3, .5, 'sine', .18, 44); ns(t + .1, .5, 'highpass', 3000, .05); }, t_cap: t => clank(t, 392, .1), wind: t => ns(t, .8, 'bandpass', 420, .22, 900, 0, 3, .4), swords: t => { clank(t, 1500, .06, -.2); clank(t + .09, 1850, .06, .2); },
  // edifici: ognuno ha la sua voce
  b_mkt: t => FX.coins(t), b_coal: t => { for (let i = 0; i < 3; i++) { ns(t + i * .19, .04, 'bandpass', 2600, .22, 0, 0, 3); ns(t + i * .19 + .05, .1, 'lowpass', 700, .16); } }, b_iron: t => { for (let i = 0; i < 10; i++) ns(t + i * .035, .03, 'bandpass', 1300, .14, 0, 0, 4); clank(t + .4, 560, .08); }, b_fnd: t => { ns(t, .9, 'lowpass', 500, .3, 1600); clank(t + .3, 330, .1); }, b_ars: t => { clank(t, 880, .07); ns(t + .14, .04, 'bandpass', 1900, .25); ns(t + .24, .05, 'bandpass', 1300, .3); }, b_lab: t => { for (let i = 0; i < 9; i++) tn(500 + R() * 1300, t + i * .06, .07, 'sine', .06, 0, R() - .5, .4); tn(2200, t + .55, .25, 'sawtooth', .02, 300); }, b_bas: t => { stomp(t, .6); stomp(t + .2, .5); ns(t + .2, .35, 'lowpass', 900, .2, 200); },
  blueprint: t => { ns(t, .16, 'bandpass', 2400, .13, 4200, 0, 1); ns(t + .15, .05, 'lowpass', 900, .2); }, scroll: t => { ns(t, .3, 'bandpass', 1500, .15, 4800, -.2, 1.2); tn(660, t + .22, .16, 'triangle', .07); }, crumble: t => { for (let i = 0; i < 9; i++) ns(t + i * .06 + R() * .03, .1, 'lowpass', 1500 - i * 130, .26 - i * .018, 0, R() - .5); tn(80, t, .5, 'sine', .3, 34); },
  // reclute e truppe
  rec0: t => { tn(1318, t, .05, 'square', .035); ns(t + .07, .04, 'bandpass', 1900, .2); ns(t + .15, .05, 'bandpass', 1300, .24); }, rec1: t => { tn(1318, t, .05, 'square', .035); clank(t + .06, 300, .1); ns(t + .12, .25, 'highpass', 3000, .08); }, rec2: t => { tn(1318, t, .05, 'square', .035); ns(t + .06, .45, 'bandpass', 500, .16, 1500, 0, 2); },
  unit0: (t, p, v) => { [0, .11].forEach(d => ns(t + d, .05, 'lowpass', 500, .4 * v, 0, p)); tn(587, t + .2, .12, 'sawtooth', .035 * v, 0, p); }, unit1: (t, p, v) => { stomp(t, .7 * v, p); stomp(t + .24, .6 * v, p); }, unit2: (t, p, v) => { for (let i = 0; i < 10; i++) tn(95 + i * 3, t + i * .055, .05, 'sawtooth', .05 * v, 0, p); tn(196, t + .5, .4, 'triangle', .1 * v, 0, p, .4); },
  sel0: t => ns(t, .05, 'bandpass', 1700, .24), sel1: t => stomp(t, .5), sel2: t => ns(t, .2, 'bandpass', 600, .16, 1400, 0, 2), off: t => tn(420, t, .08, 'triangle', .1, 260), ratchet: t => [0, .035, .07].forEach(d => ns(t + d, .015, 'bandpass', 3200, .2, 0, 0, 5)),
  go1: t => { for (let i = 0; i < 4; i++) stomp(t + i * .26, .5, i % 2 ? .25 : -.25); }, go2: t => { for (let i = 0; i < 20; i++) tn(88 + i * 2, t + i * .05, .045, 'sawtooth', .045, 0, i / 10 - 1); }, charge: t => { [[62, 0, .1], [67, .11, .1], [71, .22, .1], [74, .33, .42]].forEach(([m, d, l]) => fan([m], t + d, l, .15)); },
  arrive: (t, p, v) => { [0, .13].forEach(d => ns(t + d, .06, 'lowpass', 420, .4 * v, 0, p)); tn(784, t + .22, .2, 'triangle', .08 * v, 0, p, .3); }, recall: t => { [74, 71, 67, 62].forEach((m, i) => fan([m], t + i * .16, .15, .12)); for (let i = 0; i < 6; i++) ns(t + .4 + i * .12, .05, 'lowpass', 420, .3); },
  rally: t => { ns(t, .22, 'bandpass', 700, .24, 1900, 0, 1.5); stomp(t + .2, .4); [67, 74].forEach((m, i) => fan([m], t + .28 + i * .15, .15, .12)); }, muster: t => { for (let i = 0; i < 12; i++) ns(t + i * .06, .05, 'bandpass', 2100, .08 + i * .012); [[62, .7], [62, .84], [69, .98]].forEach(([m, d]) => fan([m, m + 5], t + d, .13, .12)); for (let i = 0; i < 8; i++) ns(t + 1.1 + i * .15, .06, 'lowpass', 420, .35, 0, i % 2 ? .4 : -.4); },
  // ferrovie
  sab: t => { for (let i = 0; i < 6; i++) ns(t + i * .07, .03, 'bandpass', 3600, .16, 0, 0, 5); FX.boom(t + .45, -.3, .9); FX.boom(t + .62, .3, .9); clank(t + .8, 330, .12); clank(t + 1, 270, .09); }, railcut: t => { clank(t, 300, .13); ns(t + .02, .5, 'bandpass', 2600, .12, 700, 0, 5); tn(233, t + .3, .5, 'sawtooth', .05, 185); }, whistle: t => { for (const [d, l] of [[0, .22], [.3, .7]]) for (const f of [587, 740, 880]) tn(f * .985, t + d, l, 'triangle', .055, f, .2, .4); for (let i = 0; i < 6; i++) ns(t + 1 + i * .16, .07, 'lowpass', 900, .3 - i * .03, 0, .2); }, starve: t => { tn(196, t, .3, 'triangle', .13, 165); tn(155, t + .3, .55, 'triangle', .13, 123); },
  // ordini di battaglia
  st0: t => { FX.charge(t); for (let i = 0; i < 14; i++) { const f = 140 + R() * 170; tn(f, t + .3 + R() * .35, .32, 'sawtooth', .028, f * 1.35, R() - .5, .3); } }, st1: t => { ns(t, .04, 'bandpass', 1900, .22); for (let i = 0; i < 9; i++) { const d = .2 + i * .045 + R() * .02, p = i / 4.5 - 1; ns(t + d, .07, 'bandpass', 1700, .3, 450, p, .8, .3); tn(240, t + d, .05, 'square', .05, 80, p); } }, st2: t => { [0, .24].forEach(d => { ns(t + d, .14, 'bandpass', 1500, .24, 500, 0, 1); ns(t + d + .13, .07, 'lowpass', 400, .4); }); clank(t + .5, 420, .08); }, cue: t => { tn(311, t, .1, 'square', .045); tn(294, t + .12, .2, 'square', .045); },
  // leve, porte, poteri
  valve0: t => { FX.lever(t); ns(t + .1, .8, 'highpass', 5000, .13, 1800, -.4); }, valve1: t => FX.lever(t), valve2: t => { FX.lever(t); tn(240, t + .1, .8, 'sawtooth', .05, 900, -.4); ns(t + .1, .8, 'highpass', 2000, .13, 7500, -.4); }, winch: t => { for (let i = 0; i < 7; i++) ns(t + i * .045, .02, 'bandpass', 2200 + i * 130, .18, 0, 0, 5); }, door: t => { ns(t, .06, 'lowpass', 600, .5); ns(t + .13, .06, 'lowpass', 600, .45); }, crest: t => { clank(t, 260, .13); fan([50, 57, 62], t + .08, .6, .1); }, whoosh: t => ns(t, .28, 'bandpass', 500, .2, 1700, 0, 1.2), clock: t => { ns(t, .025, 'bandpass', 3400, .4, 0, 0, 7); },
  pw0: t => { FX.valve2(t); FX.power(t + .1); }, pw1: t => { FX.go2(t); fan([57, 62, 66], t + .5, .6, .1); }, pw2: t => { tn(1600, t, .55, 'sine', .07, 420, 0, .3); FX.boom(t + .55, 0, 1.2); FX.boom(t + .85, .3, .7); }, pw3: t => { FX.coins(t); [50, 53, 56, 59].forEach((m, i) => tn(hz(m + 12), t + .3 + i * .1, .25, 'triangle', .08, 0, 0, .4)); },
  wonder0: t => { FX.wonder(t); FX.b_fnd(t + .3); }, wonder1: t => { FX.wonder(t); FX.charge(t + .4); }, wonder2: t => { FX.wonder(t); FX.pact(t + .45); },
  wardrum: t => { [0, .3, .6, .75, .9].forEach((d, i) => { tn(78, t + d, .35, 'sine', .2, 40, 0, .4); ns(t + d, .06, 'lowpass', 700, .2); }); fan([50, 56], t + .95, .9, .11); }, alliance: t => { FX.pact(t); fan([62, 66, 69], t + .3, .25, .1); fan([67, 71, 74], t + .62, .8, .1); }, bells: t => [0, .4, .8].forEach((d, i) => clank(t + d, [523, 392, 523][i], .1, i / 2 - .5)), cheer: t => { for (let i = 0; i < 22; i++) { const f = 260 + R() * 300; tn(f, t + R() * .5, .35, 'sawtooth', .017, f * 1.3, R() * 1.4 - .7, .4); } ns(t, .8, 'bandpass', 1500, .08, 2600); },
  click: t => { tn(900, t, .04, 'square', .07); tn(1500, t + .025, .04, 'triangle', .08); },
  hover: t => tn(1900, t, .03, 'sine', .05),
  deal: t => { for (let i = 0; i < 4; i++) ns(t + i * .055, .07, 'bandpass', 1800 + i * 350, .13, 5200, -.2 + i * .15, 1.4); },
  shut: t => ns(t, .13, 'bandpass', 3800, .12, 900, 0, 1.2),
  nope: t => { tn(190, t, .11, 'square', .07, 150); tn(140, t + .12, .18, 'square', .07, 95); },
  aim: t => { tn(520, t, .06, 'triangle', .1); tn(780, t + .07, .09, 'triangle', .1); },
  coin: t => { tn(1318, t, .08, 'square', .05); tn(1976, t + .07, .32, 'square', .05); },
  coins: t => { for (let i = 0; i < 6; i++) tn(1500 + R() * 1400, t + i * .055, .14, 'square', .03, 0, R() - .5, .3); },
  build: t => [0, .17, .34, .44].forEach((d, i) => { ns(t + d, .05, 'highpass', 2600, .16); tn([420, 500, 420, 640][i], t + d, .09, 'triangle', .13, 0, .1); }),
  done: t => { tn(1046, t, .5, 'sine', .15, 0, 0, .4); tn(1568, t + .1, .6, 'sine', .12, 0, 0, .4); ns(t, .3, 'highpass', 5200, .06, 2500); },
  unit: t => { tn(392, t, .07, 'square', .05); tn(523, t + .08, .13, 'square', .05); },
  march: t => { for (let i = 0; i < 6; i++) { ns(t + i * .17, .06, 'lowpass', 420, .4, 0, i % 2 ? .25 : -.25); ns(t + i * .17 + .02, .03, 'bandpass', 3000, .05); } seq([67, 67, 72], t, .17, (f, s) => tn(f, s, .13, 'sawtooth', .04, 0, 0, .3)); },
  shot: (t, p, v) => { ns(t, .06, 'bandpass', 1700, .3 * v, 500, p, .8, .2); tn(260, t, .04, 'square', .05 * v, 90, p); },
  boom: (t, p, v) => { ns(t, .55, 'lowpass', 1400, .5 * v, 70, p, 1, .4); tn(120, t, .5, 'sine', .42 * v, 32, p); for (let i = 0; i < 4; i++) ns(t + .15 + R() * .3, .03, 'bandpass', 2500, .06 * v, 0, p); },
  pow: (t, p, v) => { tn(300, t, .16, 'square', .07 * v, 900, p); tn(1200, t + .05, .1, 'triangle', .07 * v, 500, p); },
  horn: t => { fan([50, 57], t, .45, .13); fan([50, 57, 62], t + .5, .9, .13); },
  win: t => { [[62, 0], [62, .13], [62, .26], [67, .39]].forEach(([m, d]) => fan([m, m + 4], t + d, .1, .09)); fan([67, 71, 74], t + .52, .7, .09); ns(t + .52, .9, 'highpass', 5000, .09); },
  lose: t => [[64, 0], [63, .28], [62, .56]].forEach(([m, d]) => fan([m - 5], t + d, .22, .13)) || fan([56], t + .84, .9, .13),
  victory: t => { [[62, 0, .12], [62, .15, .12], [62, .3, .12], [66, .45, .35], [64, .85, .12], [66, 1, .12], [69, 1.15, .4], [74, 1.6, 1.4]].forEach(([m, d, l]) => fan([m, m - 5, m - 8], t + d, l, .085)); for (let i = 0; i < 9; i++) tn(hz(74 + [0, 4, 7][i % 3] + 12 * (i / 3 | 0)), t + 1.7 + i * .08, .5, 'sine', .06, 0, i / 5 - .9, .5); },
  offer: t => { seq([81, 86, 81, 86], t, .09, (f, s) => tn(f, s, .12, 'sine', .11, 0, .2, .4)); },
  telegraph: t => [0, 1, 0, 0, 1, 0].reduce((d, l) => { tn(1050, t + d, l ? .13 : .045, 'square', .035, 0, .3); return d + (l ? .19 : .1); }, 0),
  wonder: t => { [74, 78, 81, 86, 90, 93].forEach((m, i) => tn(hz(m), t + i * .075, .6, 'sine', .09, 0, i / 4 - .6, .6)); ns(t + .1, .7, 'highpass', 6000, .05); },
  fly: t => { for (let i = 0; i < 16; i++) tn(150 + i * 7, t + i * .05, .04, 'sawtooth', .05 + i * .001, 0, -.6 + i * .075); ns(t, .9, 'bandpass', 700, .1, 2200, 0, 1.2); },
  loot: t => { ns(t, .18, 'bandpass', 500, .2, 1400, 0, 3); FX.coins(t + .16); tn(1046, t + .5, .5, 'sine', .1, 0, 0, .5); },
  hiss: t => ns(t, .5, 'highpass', 2600, .16, 6500, -.4), lever: t => { ns(t, .04, 'bandpass', 900, .3); tn(170, t, .07, 'square', .09, 110, -.4); FX.hiss(t + .05); },
  alarm: t => { tn(880, t, .1, 'square', .05, 0, -.5); tn(660, t + .14, .12, 'square', .05, 0, -.5); },
  blast: t => { ns(t, .35, 'highpass', 1500, .16, 7000); FX.boom(t + .1, 0, 1); ns(t + .2, 1.7, 'highpass', 2200, .11, 800); },
  riot: t => { for (let i = 0; i < 26; i++) { const f = 160 + R() * 240; tn(f, t + R() * 1.1, .16, 'sawtooth', .022, f * (.75 + R() * .5), R() * 1.4 - .7, .3); } for (let i = 0; i < 4; i++) ns(t + i * .25, .05, 'bandpass', 1300, .2); },
  thunder: t => { ns(t, .12, 'highpass', 1800, .35, 0, .3); ns(t + .06, 2.4, 'lowpass', 700, .7, 60, 0, 1, .5); },
  gift: t => { seq([72, 76, 79, 84], t, .07, (f, s) => tn(f, s, .2, 'triangle', .1, 0, 0, .3)); },
  pact: t => { ns(t, .05, 'lowpass', 600, .5); seq([67, 71, 74], t + .1, .02, (f, s) => tn(f, s, .7, 'triangle', .08, 0, 0, .4)); },
  power: t => { tn(110, t, .7, 'sawtooth', .13, 880); ns(t, .7, 'bandpass', 400, .15, 5000, 0, 2); fan([62, 69, 74], t + .65, .5, .1); }
};
const VOICE = [[330, 'triangle', .075], [262, 'square', .085], [98, 'sawtooth', .1], [220, 'triangle', .095]]; // il borbottio dei quattro leader
const last = {};
export const Sound = {
  start() { if (A) { A.resume(); return; } try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; } this.wire(A); try { mode = +(localStorage.getItem('caldera.audio') || 0) || 0; } catch {} this.apply(); timer = setInterval(pump, 250); pump(); },
  wire(ctx) { A = ctx; const n = Math.floor(A.sampleRate * 2); noiseB = A.createBuffer(1, n, A.sampleRate); const x = noiseB.getChannelData(0); for (let i = 0; i < n; i++) x[i] = R() * 2 - 1; const sh = A.createWaveShaper(), cv = new Float32Array(1025); for (let i = 0; i < 1025; i++) cv[i] = Math.tanh((i / 512 - 1) * 1.15) / Math.tanh(1.15) * .95; sh.curve = cv; sh.connect(A.destination); master = gain(sh, 1.35); const c = A.createDynamicsCompressor(); c.threshold.value = -14; c.ratio.value = 5; c.connect(master); fxBus = gain(c, 2.3); muf = filt('lowpass', 18000, .3, c); musBus = gain(muf, .5); const ir = A.createBuffer(2, A.sampleRate * 1.3, A.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < d.length; i++) d[i] = (R() * 2 - 1) * (1 - i / d.length) ** 3; } verb = A.createConvolver(); verb.buffer = ir; verb.connect(gain(c, .32)); },
  apply() { if (!A) return; const t = A.currentTime; master.gain.setTargetAtTime(mode === 2 ? 0 : 1.35, t, .05); musBus.gain.setTargetAtTime(mode === 0 ? .5 : 0, t, .1); },
  get mode() { return mode; },
  cycle() { mode = (mode + 1) % 3; try { localStorage.setItem('caldera.audio', mode); } catch {} this.apply(); pump(); return mode; },
  mood(h, muffled, x) { want = h; if (x) info = x; if (A && calm !== muffled) { calm = muffled; muf.frequency.setTargetAtTime(muffled ? 520 : 18000, A.currentTime, .25); } }, // in pausa la musica si ovatta
  play(k, p = 0, v = 1) { if (!A || mode === 2 || !FX[k] || v < .04) return; const t = A.currentTime, gap = {shot: .05, boom: .1, pow: .15, march: .4, telegraph: .8, hover: .04}[k] ?? .06; if (t - (last[k] ?? -9) < gap) return; last[k] = t; FX[k](t + .005, Math.max(-1, Math.min(1, p)), v); },
  talk(id, text = '') { if (!A || mode === 2) return; const [f, w, st] = VOICE[id], n = Math.min(16, Math.max(5, Math.round(text.length / 4))), t = A.currentTime + .05; for (let i = 0; i < n; i++) if (R() < .88) { const q = f * (.82 + R() * .42) * (i === n - 1 ? 1.2 : 1), g = gain(out(fxBus, 0, .1)), b = filt('bandpass', 600 + R() * 1500, 2.2, g); osc(w, q, t + i * st, st * .8, b, q * (.85 + R() * .3)); env(g, t + i * st, .008, .34, st * .75); } },
  _bar: playBar, _fx: FX
};
