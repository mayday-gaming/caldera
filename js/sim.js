import { optionsFor, progress, holdTime } from './goals.js';
// Regole del gioco. Lo stato S è JSON puro: si salva, si ricarica, si prova in Node.
export const RES = ['Corone', 'Carbone', 'Ferro', 'Acciaio'];
export const HOUSES = [
  {id: 0, n: 'Casata Ambra', c: '#ffb02e', cap: 'Porta Ambra', lead: 'Livia Ambrosi', role: 'Ingegnera capo', agg: .5, trade: .6, d: 'Inventori: spingono le macchine oltre il limite.', say: 'Se fischia, funziona. Se smette di fischiare, corri.', pas: 'La pressione sale più lentamente', pw: 'Sovraccarico', pd: 'Per 20 secondi produzione e arruolamento salgono del 40%'},
  {id: 1, n: 'Lega di Cobalto', c: '#4c94ff', cap: 'Cobaltina', lead: 'Vesna Orlo', role: 'Ammiraglia dell’aria', agg: .3, trade: .9, d: 'Mercanti: preferiscono i patti alle cannonate.', say: 'Il cielo non ha frontiere. Ha tariffe.', pas: 'I mercati rendono il 40% in più', pw: 'Squadra volante', pd: 'Cinque dirigibili arrivano nella tua capitale'},
  {id: 2, n: 'Dominio Cremisi', c: '#ec3f42', cap: 'Rocca Cremisi', lead: 'Otto Dorn', role: 'Maresciallo', agg: .95, trade: .25, d: 'Conquistatori: rispettano solo la forza.', say: 'Ho perso un occhio in guerra. Loro hanno perso la guerra.', pas: 'Le truppe fanno il 24% di danni in più', pw: 'Cannone ferroviario', pd: 'Distrugge metà di una guarnigione ostile vicina', aim: 1},
  {id: 3, n: 'Gilda Verderame', c: '#2fd3a6', cap: 'Verderama', lead: 'Ilse Rame', role: 'Maestra di gilda', agg: .6, trade: .6, d: 'Opportunisti: stanno con chi vince.', say: 'Ogni porta ha un prezzo. Io ho già pagato.', pas: 'Gli edifici costano il 20% in meno e sorgono in metà tempo', pw: 'Oro ai disertori', pd: 'Una provincia ribelle vicina, fino a 12 difensori, passa con te. In guerra, un terzo di una guarnigione nemica diserta da te', aim: 1}];
export const FAC = [...HOUSES]; // il giocatore è sempre FAC[0]
export const CD = 110;
export function seat(S, W) { const h = S.h || 0; FAC.splice(0, 4, HOUSES[h], ...HOUSES.filter(x => x.id !== h)); for (const p of W.prov) if (p.cap >= 0) p.name = FAC[p.cap].cap; }
export const B = {
  mkt: {n: 'Mercato', c: [70, 0, 0, 0], t: 7, d: '+1,2 corone/s, doppio in pianura'},
  coal: {n: 'Miniera di carbone', c: [60, 0, 0, 0], t: 7, d: '+1,3 carbone/s', dep: 'coal'},
  iron: {n: 'Miniera di ferro', c: [60, 0, 0, 0], t: 7, d: '+1,3 ferro/s', dep: 'iron'},
  fnd: {n: 'Fonderia', c: [110, 0, 30, 0], t: 10, d: 'Carbone e ferro diventano +0,7 acciaio/s'},
  ars: {n: 'Arsenale', c: [90, 0, 40, 0], t: 9, d: 'Arruola truppe in questa provincia'},
  lab: {n: 'Laboratorio', c: [90, 0, 30, 0], t: 9, d: '+0,7 ingegno/s per le scoperte'},
  bas: {n: 'Bastione', c: [70, 0, 50, 0], t: 9, d: 'Difesa +50% e vista più lunga'}};
// Scoperte: quattro epoche, in ognuna si sceglie un solo ramo (0 industria, 1 guerra, 2 diplomazia)
export const BRANCH = [{n: 'Industria', c: '#e0762e', sp: 'Produzione +10%'}, {n: 'Guerra', c: '#c8383a', sp: 'Danni di tutte le truppe +8%'}, {n: 'Diplomazia', c: '#3a74c8', sp: 'Il potere del leader torna il 30% prima'}];
export const ERA = [60, 150, 260, 390];
export const TECH = [
  [{n: 'Trivelle a vapore', d: 'Le miniere rendono il 20% in più'}, {n: 'Canne rigate', d: 'I fucilieri colpiscono il 25% più forte'}, {n: 'Telegrafo', d: 'Vedi una provincia più lontano, +0,3 corone/s per provincia'}],
  [{n: 'Catena di montaggio', d: 'Arruoli truppe il 35% più in fretta'}, {n: 'Corazze rivettate', d: 'I camminatori resistono il 30% in più'}, {n: 'Libero scambio', d: 'Patti e alleanze rendono il doppio'}],
  [{n: 'Altiforni', d: 'Le fonderie danno il 20% di acciaio in più'}, {n: 'Bombe a gravità', d: 'I dirigibili colpiscono il 30% più forte'}, {n: 'Governatori', d: 'Conquisti senza perdere edifici, +0,6 corone/s per provincia'}],
  [{n: 'Valvola di sicurezza', d: 'La pressione alta non fa più esplodere nulla'}, {n: 'Artiglieria d’assedio', d: 'I bastioni nemici non contano, danni +10%'}, {n: 'Mandato dell’isola', d: 'Ti servono 3 province in meno per vincere'}]];
export const has = (S, o, t, b) => o >= 0 && S.fac[o].tech?.[t] === b;
export const spec = (S, o, b) => o >= 0 && (S.fac[o].tech || []).filter(x => x === b).length >= 3;
export const heartT = S => S.pace > 1.6 ? 480 : S.pace > 1 ? 360 : 240;
export const LAND = [14, 22, 32];
export const PACE = [1, 1.55, 1.9];
export const era = (S, t) => Math.round(ERA[t] * (S.pace || 1) / 10) * 10;
export const need = (S, o) => LAND[S.prov.length > 50 ? 2 : S.prov.length > 30 ? 1 : 0] - (has(S, o, 3, 2) ? 3 : 0);
export const wit = (S, o) => { let v = 1; for (const p of S.prov) if (p.o === o) { v += .06; if (p.dis <= 0) for (const b of p.b) if (b && b.k === 'lab' && b.l <= 0) v += .7; } return v; };
export const ready = (S, o) => { const n = (S.fac[o].tech || []).length; return n < 4 && (S.fac[o].ing || 0) >= era(S, n); };
const mods = (S, o) => { const g = (spec(S, o, 1) ? 1.08 : 1) * (has(S, o, 3, 1) ? 1.1 : 1) * (o >= 0 && FAC[o].id === 2 ? 1.24 : 1); return {a: [g * (has(S, o, 0, 1) ? 1.25 : 1), g, g * (has(S, o, 2, 1) ? 1.3 : 1)], h: [1, has(S, o, 1, 1) ? 1.3 : 1, 1]}; };
export const U = [
  {n: 'Fucilieri', c: [20, 0, 6, 0], t: 4, hp: 10, a: 1, v: 1, d: 'Forti contro i dirigibili'},
  {n: 'Camminatori', c: [30, 0, 0, 16], t: 7.5, hp: 30, a: 2.6, v: 2.9, d: 'Forti contro i fucilieri'},
  {n: 'Dirigibili', c: [35, 12, 0, 16], t: 8, hp: 24, a: 2.9, v: 2.8, d: 'Forti contro i camminatori, viaggiano veloci'}];
const M = [[1, .6, 1.8], [1.8, 1, .6], [.6, 1.8, 1]];
export const WAR = 0, PEACE = 1, TRADE = 2, ALLY = 3, DIP = ['Guerra', 'Pace', 'Patto commerciale', 'Alleanza'];
export const VALVE = [.7, 1, 1.5], HEAT = [-6, -1.5, 2.8];
export const NEED = 22, HEART_T = 240;
// Ordini di battaglia: ognuno batte il successivo (assalto > tiro > trincea > assalto)
export const STANCE = [{n: 'Assalto', d: 'Travolge chi spara da lontano'}, {n: 'Tiro', d: 'Stana chi è in trincea'}, {n: 'Trincea', d: 'Ferma chi va all’assalto'}];
export const beats = (a, b) => b === (a + 1) % 3, EDGE = 1.4;
export const SCOUT = 40, SCOUTS = 3;
const N = 4, sum = u => u[0] + u[1] + u[2];
export { sum };
// Quello che il giocatore sa di una provincia: 2 la vede, 1 la ricorda, 0 la ignora (null)
export const seen = (S, i) => !S.fog || S.fog[i] === 2 ? S.prov[i] : S.fog[i] === 1 ? S.mem[i] : null;
export const vis = (S, i) => !S.fog || S.fog[i] === 2;
export const known = (S, o) => S.prov.reduce((n, _, i) => n + (seen(S, i)?.o === o), 0);
export const armSeen = (S, a) => a.o === 0 || S.st[0][a.o] === ALLY || vis(S, a.i < a.r.length - 1 && a.p > .5 ? a.r[a.i + 1] : a.r[a.i]);
export const rnd = S => { let s = S.rs = S.rs + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const val = u => u[0] * U[0].v + u[1] * U[1].v + u[2] * U[2].v;

export function newGame(W, diff = 1, h = 0) {
  const S = {v: 1, h, pace: PACE[W.size], nx: 140, fx: [], seed: W.seed, rs: W.seed ^ 0x5bd1, t: 0, diff, id: 1, arm: [], bat: {}, offers: [], heart: {o: -1, t: 0}, win: null, tut: {}};
  seat(S, W);
  S.fac = FAC.map((f, i) => ({cd: 40, boost: 0, ing: 0, tech: [], res: [220, 80, 90, 20], valve: 1, heat: 0, alive: true, ai: i ? {b: i, m: i * .7, d: 14 + i * 7} : null, gift: 0}));
  S.rel = FAC.map((_, a) => FAC.map((_, b) => a === b ? 100 : 0)); S.st = FAC.map((_, a) => FAC.map((_, b) => a === b ? ALLY : PEACE)); S.since = FAC.map(() => FAC.map(() => 0));
  S.prov = W.prov.map(p => {
    if (p.cap >= 0) return {o: p.cap, u: [9, 0, 0], b: [{k: 'ars', l: 0}, null, null, null], q: [], dis: 0};
    const far = Math.min(1, Math.hypot(p.x, p.z) / (W.R * .82)), near = p.adj.some(a => W.prov[a].cap >= 0);
    const u = p.heart ? [24, 14, 11] : [near ? 4 + Math.floor(rnd(S) * 2) : 11 + Math.floor(rnd(S) * 6), near ? 0 : 2 + Math.round((1 - far) * 6), 0];
    if (!near) u[0] = Math.round(u[0] * (.6 + S.pace * .4)), u[1] = Math.round(u[1] * S.pace); return {o: -1, u, b: p.heart ? [null, null] : [null, null, null], q: [], dis: 0};
  });
  S.sc = []; S.loot = {}; W.prov.forEach((p, i) => { if (p.cap < 0 && !p.heart && Math.hypot(p.x - W.prov[1].x, p.z - W.prov[1].z) > 9 && rnd(S) < .6) S.loot[i] = [[0, 120], [1, 80], [2, 80], [3, 45], [4, 45]][Math.floor(rnd(S) * 5)]; });
  return S;
}
export const SURE = 5; // secondi prima di dare l'annuncio
// il racconto pubblico: chi sta per vincere con il suo obiettivo
export const closing = S => S.fac.findIndex(f => f.alive && f.obj?.t >= SURE);
export const owned = (S, o) => S.prov.reduce((n, p) => n + (p.o === o), 0);
export const power = (S, o) => { let v = 0; for (const p of S.prov) if (p.o === o) v += val(p.u); for (const a of S.arm) if (a.o === o) v += val(a.u); for (const k in S.bat) if (S.bat[k].o === o) v += val(S.bat[k].u); return v; };
export const allU = (S, o) => { const v = [0, 0, 0], ad = u => u.forEach((n, i) => v[i] += n); for (const p of S.prov) if (p.o === o) ad(p.u); for (const a of S.arm) if (a.o === o) ad(a.u); for (const k in S.bat) if (S.bat[k].o === o) ad(S.bat[k].u); return v; };
export const canPay = (S, o, c) => c.every((n, i) => S.fac[o].res[i] >= n);
const pay = (S, o, c) => c.forEach((n, i) => S.fac[o].res[i] -= n);

export const price = (o, k) => FAC[o].id === 3 ? B[k].c.map(n => Math.round(n * .8)) : B[k].c;

export function rates(S, W, o) {
  const r = [0, 0, 0, 0], f = S.fac[o], v = VALVE[f.valve] * (f.boost > 0 ? 1.4 : 1) * (spec(S, o, 0) ? 1.1 : 1) * (o ? [.72, 1, 1.3][S.diff] : 1); let fn = 0; const mi = has(S, o, 0, 0) ? 1.56 : 1.3, fy = has(S, o, 2, 0) ? .84 : .7;
  S.prov.forEach((p, i) => {
    if (p.o !== o) return; const w = W.prov[i];
    if (S.fx) for (const x of S.fx) if (x.k === 'gold' && x.pid === i) r[0] += 5; if (w.cap >= 0) { r[0] += 2; r[1] += .8; r[2] += .9; } else if (w.heart) { r[0] += 2; r[1] += 1; r[3] += .6; } else r[0] += .55; r[0] += (has(S, o, 0, 2) ? .3 : 0) + (has(S, o, 2, 2) ? .6 : 0);
    if (p.dis > 0 || S.bat[i]) return;
    for (const b of p.b) if (b && b.l <= 0) { const q = p.iso > 0 ? .5 : 1; if (b.k === 'mkt') r[0] += q * (w.dep === 'plain' ? 2.4 : 1.2) * (FAC[o].id === 1 ? 1.4 : 1); if (b.k === 'coal') r[1] += mi * q; if (b.k === 'iron') r[2] += mi * q; if (b.k === 'fnd') fn += q; }
  });
  for (let k = 0; k < N; k++) if (k !== o && S.fac[k].alive && S.st[o][k] >= TRADE) r[0] += has(S, o, 1, 2) ? 3.6 : 1.8;
  for (let i = 0; i < 4; i++) r[i] *= v;
  const u = allU(S, o), up = u[1] * .025 + u[2] * .035;
  if (fn) { // le fonderie lavorano quanto permettono scorte e flusso
    const want = fn * .8 * v, k = Math.min(1, f.res[1] > 5 ? 1 : Math.max(0, r[1] - up) / want, f.res[2] > 5 ? 1 : r[2] / want);
    r[1] -= want * k; r[2] -= want * k; r[3] += fn * fy * v * k;
  }
  r[0] -= u[0] * .02; r[1] -= up; return r;
}
const mult = (S, W, pid, by) => (!has(S, by, 3, 1) && S.prov[pid].b.some(b => b && b.k === 'bas' && b.l <= 0) ? 1.5 : 1) * 1.1;
function hit(u, v, k, dt, A, D) { // perdite inflitte da u a v
  const H = v[0] * 10 + v[1] * 30 + v[2] * 24 || 1, loss = [0, 0, 0];
  for (let j = 0; j < 3; j++) { const sh = v[j] * U[j].hp / H; for (let i = 0; i < 3; i++) loss[j] += u[i] * U[i].a * A.a[i] * M[i][j] * sh * k * dt / U[j].hp / D.h[j]; }
  return loss;
}
export function forecast(S, W, u, pid, o = 0, from = -1) {
  const X = mods(S, o), Y = mods(S, S.prov[pid].o);
  let a = [...u], d = [...S.prov[pid].u]; const m = mult(S, W, pid, o) * low(S.prov[pid]), kf = from < 0 ? 1 : fed(S, o, from), A = val(a) || 1, D = val(d) || 1;
  for (let i = 0; i < 400 && sum(a) > .5 && sum(d) > .5; i++) { const x = hit(a, d, .5 * kf, 1, X, Y), y = hit(d, a, .5 * m, 1, Y, X); d = d.map((n, j) => Math.max(0, n - x[j])); a = a.map((n, j) => Math.max(0, n - y[j])); }
  return sum(d) <= .5 ? val(a) / A : -val(d) / D;
}
export function path(S, W, o, from, to) {
  const dist = {[from]: 0}, prev = {}, open = [from];
  while (open.length) {
    open.sort((a, b) => dist[a] - dist[b]); const c = open.shift(); if (c === to) break;
    if (c !== from) { const w = S.prov[c].o; if (w < 0 || (w !== o && S.st[o][w] < ALLY) || (w !== o && S.bat[c])) continue; }
    for (const n of W.prov[c].adj) { const d = dist[c] + Math.hypot(W.prov[n].x - W.prov[c].x, W.prov[n].z - W.prov[c].z); if (d < (dist[n] ?? 1e9)) { dist[n] = d; prev[n] = c; open.push(n); } }
  }
  if (prev[to] === undefined) return null; const p = [to]; while (p[0] !== from) p.unshift(prev[p[0]]); return p;
}

// Rifornimenti: le province di o collegate per ferrovia a una sua capitale.
// Le linee passano per terre proprie o alleate; una battaglia o un sabotaggio le interrompe.
export const SAB = {cost: 60, t: 45, cd: 35}, LOW = .75, GRACE = 20;
export function network(S, W, o, lost = -1, cut = -1) { // lost: provincia data per persa; cut: provincia data per sabotata
  const mine = i => i !== lost && S.prov[i].o === o, pass = i => i !== lost && (S.prov[i].o === o || (S.prov[i].o >= 0 && S.st[o][S.prov[i].o] === ALLY));
  let hubs = W.prov.filter(p => p.cap >= 0 && mine(p.id)).map(p => p.id);
  if (!hubs.length) { const own = W.prov.filter(p => mine(p.id)).map(p => p.id), w = i => S.prov[i].b.filter(Boolean).length + (S.prov[i].b.some(b => b?.k === 'ars') ? 5 : 0); hubs = own.length ? [own.reduce((a, b) => w(b) > w(a) ? b : a)] : []; } // senza capitale si riparte dalla provincia più attrezzata
  const seen = new Set(hubs), open = [...hubs];
  while (open.length) { const c = open.pop(); if (S.bat[c] && !hubs.includes(c)) continue;
    for (const n of W.prov[c].adj) if (!seen.has(n) && pass(n) && c !== cut && n !== cut && !(S.sab?.[W.railId(c, n)] > 0)) { seen.add(n); open.push(n); } }
  return seen;
}
export const isolates = (S, W, o, lost, cut) => { const now = network(S, W, o), then = network(S, W, o, lost, cut); return S.prov.filter((p, i) => p.o === o && i !== lost && now.has(i) && !then.has(i)).length; };
const low = p => p?.iso > 0 ? LOW : 1;
const fed = (S, o, from) => { const p = S.prov[from]; return p && (p.o === o || (p.o >= 0 && o >= 0 && S.st[o][p.o] === ALLY)) ? low(p) : LOW; };

export function makeSim(W) {
  const ev = [], emit = (type, d = {}) => { ev.push({type, ...d}); if (ev.length > 300) ev.shift(); };
  const look = S => { // aggiorna la vista del giocatore
    if (S.demo) return; if (!S.fog) { S.fog = S.prov.map(() => 0); S.mem = S.prov.map(() => null); }
    const v = new Set(); if (S.win) S.prov.forEach((_, i) => v.add(i));
    S.prov.forEach((p, i) => { if (p.o === 0 || (p.o > 0 && S.st[0][p.o] === ALLY)) { v.add(i); for (const n of W.prov[i].adj) { v.add(n); if (p.o === 0 && (has(S, 0, 0, 2) || p.b.some(b => b && b.k === 'bas' && b.l <= 0))) for (const m of W.prov[n].adj) v.add(m); } } });
    for (const a of S.arm) if (a.o === 0) { v.add(a.r[a.i]); if (a.i < a.r.length - 1) v.add(a.r[a.i + 1]); } for (const k in S.bat) if (S.bat[k].o === 0) v.add(+k);
    for (const c of S.sc || []) W.prov.forEach((w, i) => { if (Math.hypot(w.x - c.x, w.z - c.z) < 5.4) v.add(i); });
    S.prov.forEach((p, i) => { if (v.has(i)) S.fog[i] = 2; else if (S.fog[i] === 2) { S.fog[i] = 1; S.mem[i] = {o: p.o, u: p.u.map(n => Math.round(n)), b: p.b.map(b => b ? {k: b.k, l: 0} : null), q: [], dis: 0, t: S.t}; } });
  };
  const supply = S => { // ricalcola le linee e fa pagare chi resta isolato
    for (let o = 0; o < N; o++) { if (!S.fac[o].alive) continue; const net = network(S, W, o), cut = [], back = [];
      S.prov.forEach((p, i) => { if (p.o !== o) return; if (net.has(i)) { if (p.iso > 0) back.push(i); p.iso = 0; p.hg = 0; return; }
        if (!(p.iso > 0)) cut.push(i); p.iso = (p.iso || 0) + .5;
        if (p.iso > GRACE && !S.bat[i] && p.u[0] + p.u[1] > 3 && (p.hg = (p.hg || 0) + .5) >= 8) { p.hg = 0; for (const k of [0, 1]) p.u[k] -= Math.min(p.u[k], Math.ceil(p.u[k] * .1)); emit('starve', {pid: i, o}); } }); // i dirigibili si riforniscono dal cielo
      if (cut.length) emit('cut', {o, list: cut, pid: cut[0]}); if (back.length) emit('linked', {o, list: back, pid: back[0]}); }
    S.prov.forEach(p => { if (p.o < 0) p.iso = 0; }); };
  const name = o => o < 0 ? 'Ribelli' : FAC[o].n;
  const G = {
    ev, look,
    learn(S, o, b) { if (!ready(S, o)) return false; const f = S.fac[o]; f.tech ||= []; const t = f.tech.length; f.ing -= era(S, t); f.tech.push(b); emit('tech', {o, t, b}); if (owned(S, o) >= need(S, o) && !S.win) S.win = {o, how: 'land'}; return true; },
    scout(S, pid) { // parte dalla provincia più vicina e vola in linea retta sopra ogni confine
      S.sc ||= []; if (S.sc.length >= SCOUTS || S.fac[0].res[0] < SCOUT) return false; const w = W.prov[pid], own = W.prov.filter((_, i) => S.prov[i].o === 0).sort((a, b) => Math.hypot(a.x - w.x, a.z - w.z) - Math.hypot(b.x - w.x, b.z - w.z))[0]; if (!own) return false;
      S.fac[0].res[0] -= SCOUT; S.sc.push({id: S.id++, x: own.x, z: own.z, pid, l: 45, ry: Math.atan2(w.x - own.x, w.z - own.z)}); S.tut.g = 1; emit('scout', {pid}); return true; },
    fate(S, dt) { // gli eventi dell'isola: colpiscono di più chi è cresciuto troppo in fretta
      S.fx ||= []; S.nx ??= S.t + 60;
      S.fx = S.fx.filter(x => { x.l -= dt; if (x.l > 0) return true; const p = S.prov[x.pid]; if (x.k === 'riot') { if (p.o === x.o && !S.bat[x.pid] && owned(S, x.o) > 3) { if (sum(p.u) < 5) { p.o = -1; p.u = [7 + Math.floor(rnd(S) * 5), 2 + Math.floor(rnd(S) * 3), 0]; p.q = []; emit('revolt', {pid: x.pid, o: x.o}); } else emit('calm', {pid: x.pid, o: x.o}); } } return false; });
      if (S.t < S.nx) return; S.nx = S.t + 55 + rnd(S) * 50; const r = rnd(S), L = S.prov.length, free = i => !S.fx.some(x => x.pid === i) && !S.bat[i];
      const big = [0, 1, 2, 3].filter(o => S.fac[o].alive && owned(S, o) >= L * .2).sort((a, b) => owned(S, b) - owned(S, a));
      if (big.length && r < .55) { const o = rnd(S) < .7 ? big[0] : big[Math.floor(rnd(S) * big.length)], c = S.prov.map((_, i) => i).filter(i => S.prov[i].o === o && W.prov[i].cap < 0 && !W.prov[i].heart && free(i) && sum(S.prov[i].u) < 5), n = Math.min(c.length, 1 + Math.floor(Math.max(0, owned(S, o) - L * .3) / (L * .09))); for (let k = 0; k < n; k++) { const pid = c.splice(Math.floor(rnd(S) * c.length), 1)[0]; S.fx.push({k: 'riot', pid, o, l: 40}); emit('riot', {pid, o}); } return; }
      if (r < .72) { const c = S.prov.map((_, i) => i).filter(i => W.prov[i].cap < 0 && !W.prov[i].heart && free(i)), pid = c[Math.floor(rnd(S) * c.length)]; S.fx.push({k: 'gold', pid, l: 110}); emit('gold', {pid}); return; }
      if (r < .85) { S.fx.push({k: 'storm', pid: -1, l: 40}); emit('storm'); return; }
      if (!S.fac[0].ai && S.offers.length < 3) { const e = 1 + Math.min(3, S.t / 500), u = [[Math.round(7 * e), 0, 0], [0, Math.round(3 * e), 0], [0, 0, Math.round(3 * e)]][Math.floor(rnd(S) * 3)]; S.offers.push({id: S.id++, from: -1, kind: 'merc', u, cost: Math.round(val(u) * 13 / 10) * 10, exp: 35, max: 35}); emit('offer', {from: -1}); } },
    goals(S, dt) { // obiettivi segreti: indizi, conto alla rovescia, vittoria
      S.fac.forEach((f, o) => { if (!f.alive) return; if (!f.obj) { const c = optionsFor(FAC[o].id); f.obj = {k: c[Math.floor(rnd(S) * c.length)], t: 0, seen: o === 0, lv: 0}; }
        const g = f.obj, [n, t] = progress(S, W, o), k = n / t; if (!g.seen && S.st[0][o] === ALLY) { g.seen = true; emit('goalseen', {o, how: 'ally'}); }
        if (g.lv < 1 && k >= .5 && S.t > 90) { g.lv = 1; if (!g.seen) emit('goalhint', {o}); }
        if (n >= t && S.t > 240 * (S.pace || 1)) { const was = g.t; g.t += dt; if (was < SURE && g.t >= SURE) { g.seen = true; emit('goalstart', {o}); } if (g.t >= holdTime(S, o) && !S.win) S.win = {o, how: 'goal'}; } else if (g.t > 0) { if (g.t >= SURE) emit('goalstop', {o}); g.t = 0; } }); },
    fly(S, dt) { S.sc = (S.sc || []).filter(c => { const w = W.prov[c.pid], dx = w.x - c.x, dz = w.z - c.z, d = Math.hypot(dx, dz); if (d > .1 && !c.on) { const k = Math.min(1, 2.4 * dt / d); c.x += dx * k; c.z += dz * k; return true; }
        if (!c.on) { c.on = 1; const g = S.loot?.[c.pid]; if (g) { if (g[0] === 4) S.fac[0].ing += g[1]; else S.fac[0].res[g[0]] += g[1]; delete S.loot[c.pid]; emit('loot', {pid: c.pid, k: g[0], n: g[1]}); } const h = S.prov[c.pid].o; if (h > 0 && W.prov[c.pid].cap === h && S.fac[h].obj && !S.fac[h].obj.seen) { S.fac[h].obj.seen = true; emit('goalseen', {o: h, how: 'scout'}); } }
        const p = S.prov[c.pid], foe = p.o > 0 && S.st[0][p.o] === WAR && p.u[0] >= 5; c.l -= dt * (foe ? 3 : 1); if (c.l > 0) return true; emit('scoutend', {pid: c.pid, shot: foe, x: c.x, z: c.z}); return false; }); },
    canSab(S, o, pid) { const p = S.prov[pid]; return !!p && p.o >= 0 && p.o !== o && S.st[o][p.o] === WAR && (W.prov[pid].adj.some(n => S.prov[n].o === o) || (o === 0 && (S.sc || []).some(c => c.on && c.pid === pid))); },
    sabotage(S, o, pid) { const f = S.fac[o]; if (f.sb > 0 || f.res[0] < SAB.cost || !G.canSab(S, o, pid)) return false; f.res[0] -= SAB.cost; f.sb = SAB.cd; S.sab ||= {}; for (const n of W.prov[pid].adj) S.sab[W.railId(pid, n)] = SAB.t; S.sk = 0; emit('sabotage', {pid, o, to: S.prov[pid].o}); return true; },
    build(S, o, pid, slot, k) { const p = S.prov[pid], b = {...B[k], c: price(o, k)}; if (p.o !== o || p.b[slot] || S.bat[pid] || (b.dep && W.prov[pid].dep !== b.dep) || !canPay(S, o, b.c)) return false; pay(S, o, b.c); p.b[slot] = {k, l: b.t}; emit('build', {pid, o}); return true; },
    raze(S, o, pid, slot) { const p = S.prov[pid]; if (p.o !== o || !p.b[slot] || S.bat[pid]) return false; S.fac[o].res[0] += B[p.b[slot].k].c[0] * .4; p.b[slot] = null; return true; },
    canTrain: (S, pid) => S.prov[pid].b.some(b => b && b.k === 'ars' && b.l <= 0),
    train(S, o, pid, k) { const p = S.prov[pid]; if (p.o !== o || p.q.length >= 12 || !G.canTrain(S, pid) || !canPay(S, o, U[k].c)) return false; pay(S, o, U[k].c); p.q.push({k, l: U[k].t}); emit('train', {pid, o}); return true; },
    send(S, o, from, to, u) {
      const p = S.prov[from]; if (p.o !== o || from === to) return 'no'; u = u.map((n, i) => Math.min(Math.floor(p.u[i] + 1e-6), Math.floor(n + 1e-6))); if (sum(u) < 1) return 'vuoto';
      const t = S.prov[to].o; if (t >= 0 && t !== o && (S.st[o][t] === PEACE || S.st[o][t] === TRADE)) return 'pace';
      const r = path(S, W, o, from, to); if (!r) return 'strada';
      u.forEach((n, i) => p.u[i] -= n); S.arm.push({id: S.id++, o, u, r, i: 0, p: 0}); emit('march', {pid: from, to, o}); return 'ok';
    },
    stance(S, pid, s) { const b = S.bat[pid]; if (!b) return false; const q = b.o === 0 ? 0 : S.prov[pid].o === 0 ? 1 : -1; if (q < 0 || b.c?.[q] > 0 || b.s?.[q] === s) return false; b.s ||= [1, 1]; b.c ||= [0, 0]; b.s[q] = s; b.c[q] = 4; b.man = 1; return true; },
    muster(S, pid) { // adunata: le retrovie marciano qui, lasciando 5 soldati di guardia
      let n = 0; S.prov.forEach((p, i) => { if (p.o !== 0 || i === pid || S.bat[i] || W.prov[i].adj.some(a => S.prov[a].o > 0 && S.prov[a].o !== 0 && S.st[0][S.prov[a].o] === WAR)) return; let keep = 5; const go = [0, 0, 0]; for (const k of [0, 1, 2]) { const x = Math.floor(p.u[k]), st = Math.min(x, keep); keep -= st; go[k] = x - st; } if (sum(go) >= 1 && G.send(S, 0, i, pid, go) === 'ok') n += sum(go); }); return n; },
    retreat(S, pid) { const b = S.bat[pid]; if (!b) return; delete S.bat[pid]; const u = b.u.map(n => Math.round(n * .8)); emit('retreat', {pid, o: b.o}); G.home(S, b.o, u, pid); },
    home(S, o, u, pid) { if (sum(u) < 1) return; let best = null, bl = 99; W.prov[pid].adj.forEach(n => { if (S.prov[n].o === o && !S.bat[n]) { const l = W.railOf(pid, n).len; if (l < bl) { bl = l; best = n; } } }); if (best !== null) S.arm.push({id: S.id++, o, u, r: [pid, best], i: 0, p: 0}); else emit('lost', {pid, o}); },
    setRel(S, a, b, d) { if (a === b) return; S.rel[a][b] = S.rel[b][a] = Math.max(-100, Math.min(100, S.rel[a][b] + d)); },
    setSt(S, a, b, s) { S.st[a][b] = S.st[b][a] = s; S.since[a][b] = S.since[b][a] = S.t; },
    war(S, a, b, called) {
      if (S.st[a][b] === WAR || a === b) return; const old = S.st[a][b];
      G.setSt(S, a, b, WAR); G.setRel(S, a, b, -55); emit('war', {a, b, called});
      if (old >= TRADE && !called) for (let k = 0; k < N; k++) if (k !== a && k !== b) G.setRel(S, a, k, old === ALLY ? -30 : -15);
      S.offers = S.offers.filter(f => !(f.from === a && b === 0));
      if (!called) for (let k = 0; k < N; k++) if (k !== a && k !== b && S.fac[k].alive && S.st[b][k] === ALLY && S.st[a][k] !== ALLY && S.st[a][k] !== WAR) { if (k === 0) S.offers.push({id: S.id++, from: b, kind: 'help', x: a, exp: 30, max: 30}); else G.war(S, k, a, true); }
    },
    peace(S, a, b) { G.setSt(S, a, b, PEACE); G.setRel(S, a, b, 25); emit('peace', {a, b});
      for (const k in S.bat) { const o = S.prov[k].o, x = S.bat[k]; if ((x.o === a && o === b) || (x.o === b && o === a)) { delete S.bat[k]; G.home(S, x.o, x.u.map(Math.round), +k); } } },
    // l'IA valuta una proposta di a verso b
    judge(S, a, b, kind, x) {
      const r = S.rel[a][b], pa = power(S, a), pb = power(S, b), foe = FAC.some((_, k) => k !== a && k !== b && S.fac[k].alive && S.st[a][k] === WAR && S.st[b][k] === WAR);
      const big = FAC.some((_, k) => k !== a && k !== b && owned(S, k) >= 8);
      if (kind === 'trade') return r + (FAC[b].trade ?? .5) * 30 > 12;
      if (kind === 'ally') return r + (foe ? 25 : 0) + (big ? 20 : 0) - owned(S, a) * 1.5 > 32;
      if (kind === 'peace') return S.t - S.since[a][b] > 25 && (pb < pa * .9 || S.t - S.since[a][b] > 100 || (foe ? 0 : r > -50));
      if (kind === 'help') return S.st[b][x] !== ALLY && r > 30 && pb + pa > power(S, x) * .9;
      return false;
    },
    accept(S, a, b, kind, x) {
      if (kind === 'trade') { G.setSt(S, a, b, TRADE); G.setRel(S, a, b, 12); emit('trade', {a, b}); }
      if (kind === 'ally') { G.setSt(S, a, b, ALLY); G.setRel(S, a, b, 20); emit('ally', {a, b}); }
      if (kind === 'peace') G.peace(S, a, b);
      if (kind === 'help') { G.war(S, b, x, true); G.setRel(S, a, b, 12); }
      if (kind === 'tribute') { const n = Math.min(150, S.fac[b].res[0]); S.fac[b].res[0] -= n; S.fac[a].res[0] += n; G.setRel(S, a, b, 18); emit('tribute', {a, b}); }
    },
    propose(S, a, b, kind, x) { // ritorna true/false, oppure null se tocca al giocatore decidere
      if (b === 0 && S.fac[0].ai === null) { if (S.offers.length < 3 && !S.offers.some(o => o.from === a)) { S.offers.push({id: S.id++, from: a, kind, x, exp: 30, max: 30}); emit('offer', {from: a}); } return null; }
      const ok = G.judge(S, a, b, kind, x); if (ok) G.accept(S, a, b, kind, x); else G.setRel(S, a, b, -2); return ok;
    },
    answer(S, id, yes) { const f = S.offers.find(o => o.id === id); if (!f) return; S.offers = S.offers.filter(o => o !== f);
      if (f.from < 0) { if (yes && S.fac[0].res[0] >= f.cost) { S.fac[0].res[0] -= f.cost; const own = S.prov.map((p, i) => i).filter(i => S.prov[i].o === 0), t = own.find(i => W.prov[i].cap === 0) ?? own[0]; f.u.forEach((n, i) => S.prov[t].u[i] += n); emit('merc', {pid: t, o: 0}); } return; }
      if (yes) G.accept(S, f.from, 0, f.kind, f.x); else { G.setRel(S, f.from, 0, f.kind === 'help' ? -30 : f.kind === 'tribute' ? -15 : -4); if (f.kind === 'help') { if (S.st[0][f.from] === ALLY) G.setSt(S, 0, f.from, PEACE); emit('broken', {a: f.from, b: 0}); } if (f.kind === 'tribute' && S.st[0][f.from] !== WAR && rnd(S) < .6) G.war(S, f.from, 0); } },
    gift(S, a, b) { if (S.fac[a].res[0] < 100) return false; S.fac[a].res[0] -= 100; S.fac[b].res[0] += 100; const g = S.fac[b].gift; G.setRel(S, a, b, Math.max(4, 18 - g * 4)); S.fac[b].gift = Math.min(3, g + 1); emit('gift', {a, b}); return true; },
    canPower(S, o, pid) { // il potere del leader può colpire questa provincia?
      const id = FAC[o].id; if (id < 2) return true; const p = S.prov[pid]; if (!p || S.bat[pid] && id === 3 || !W.prov[pid].adj.some(n => S.prov[n].o === o)) return false;
      if (id === 2) return p.o !== o && (p.o < 0 || S.st[o][p.o] === WAR) && sum(p.u) >= 1; return p.o < 0 ? !W.prov[pid].heart && sum(p.u) <= 12.5 : p.o !== o && S.st[o][p.o] === WAR && sum(p.u) >= 2; },
    power(S, o, pid) {
      const f = S.fac[o], id = FAC[o].id; if (f.cd > 0 || !G.canPower(S, o, pid)) return false; f.cd = CD;
      if (id === 0) f.boost = 20;
      if (id === 1) { const own = S.prov.map((p, i) => i).filter(i => S.prov[i].o === o); pid = own.find(i => W.prov[i].cap === o) ?? own[0]; S.prov[pid].u[2] += 5; }
      if (id === 2) S.prov[pid].u = S.prov[pid].u.map(n => S.bat[pid] ? n * .5 : Math.floor(n * .5));
      emit('power', {o, pid, id}); if (id === 3) { const p = S.prov[pid]; if (p.o < 0) G.take(S, pid, o, p.u.map(n => n * .5)); else { const go = p.u.map(n => Math.floor(n * .34)); go.forEach((n, i) => p.u[i] -= n); S.prov[W.prov[pid].adj.find(n => S.prov[n].o === o)].u = S.prov[W.prov[pid].adj.find(n => S.prov[n].o === o)].u.map((n, i) => n + go[i]); } } return true; },
    take(S, pid, o, u) {
      const p = S.prov[pid], old = p.o; p.o = o; p.u = u.map(n => Math.ceil(n - .2)); p.q = []; p.rc = null; if (S.rl === pid && o !== 0) { S.rl = -1; emit('rallylost', {pid}); } p.dis = 14 * (S.pace || 1); p.iso = 0; p.hg = 0; S.sk = 0;
      const live = p.b.map((b, i) => b ? i : -1).filter(i => i >= 0); if (live.length > 1 && !has(S, o, 2, 2)) p.b[live[Math.floor(rnd(S) * live.length)]] = null;
      emit('take', {pid, o, old}); if (old >= 0) { S.fac[o].won = (S.fac[o].won || 0) + 1; S.fac[old].won = Math.max(0, (S.fac[old].won || 0) - 1); G.setRel(S, o, old, -8); if (!owned(S, old)) { S.fac[old].alive = false; S.arm = S.arm.filter(a => a.o !== old); for (const k in S.bat) if (S.bat[k].o === old) delete S.bat[k]; S.offers = S.offers.filter(f => f.from !== old && f.x !== old); emit('dead', {o: old, by: o}); if (old === 0) S.win = {o, how: 'fall'}; } }
      if (owned(S, o) >= need(S, o) && !S.win) S.win = {o, how: 'land'};
    },
    arrive(S, a, pid) { // true se l'armata si ferma qui
      const p = S.prov[pid], last = a.i >= a.r.length - 1, o = a.o;
      if (p.o === o || (p.o >= 0 && S.st[o][p.o] === ALLY)) { if (!last) return false; a.u.forEach((n, i) => p.u[i] += n); if (o === 0) emit('arrive', {pid, o}); if (p.o !== o) { G.setRel(S, o, p.o, 6); emit('aid', {pid, o}); } return true; }
      if (p.o >= 0 && S.st[o][p.o] !== WAR) { G.home(S, o, a.u, pid); return true; }
      const b = S.bat[pid]; if (b) { if (b.o === o || S.st[b.o][o] === ALLY) { a.u.forEach((n, i) => b.u[i] += n); return true; } a.wait = true; return false; }
      if (sum(p.u) < .5) { G.take(S, pid, o, a.u); return true; }
      S.bat[pid] = {o, u: a.u.map(Number), from: a.r[a.i - 1], t: 0, a0: sum(a.u), d0: sum(p.u), s: [1, 1], c: [0, 0], n: [4 + rnd(S) * 4, 4 + rnd(S) * 4], man: 0}; emit('battle', {pid, o, d: p.o}); return true;
    },
    step(S, dt) {
      if (S.win) { if (S.fog?.some(f => f < 2)) look(S); return; } S.t += dt; G.fly(S, dt); G.fate(S, dt); G.goals(S, dt); if ((S.lk = (S.lk || 0) - dt) <= 0) { S.lk = .25; look(S); }
      if (S.sab) for (const k in S.sab) if ((S.sab[k] -= dt) <= 0) delete S.sab[k];
      if ((S.sk = (S.sk || 0) - dt) <= 0) { S.sk = .5; supply(S); }
      for (let o = 1; o < N; o++) { const n = owned(S, o), f = S.fac[o]; for (const lim of [need(S, o) - 8, need(S, o) - 3]) if (n >= lim && (f.rum || 0) < lim) { f.rum = lim; emit('rumor', {o, n}); } }
      for (let o = 0; o < N; o++) { const f = S.fac[o]; if (!f.alive) continue;
        const r = rates(S, W, o); for (let i = 0; i < 4; i++) f.res[i] = Math.max(0, Math.min(1500, f.res[i] + r[i] * dt));
        f.heat = Math.max(0, f.heat + HEAT[f.valve] * dt * (f.valve === 2 && FAC[o].id === 0 ? .65 : 1)); f.cd = Math.max(0, (f.cd || 0) - dt * (spec(S, o, 2) ? 1.43 : 1)); f.boost = Math.max(0, (f.boost || 0) - dt); f.gift = Math.max(0, f.gift - dt / 45); f.sb = Math.max(0, (f.sb || 0) - dt);
        if (has(S, o, 3, 0)) f.heat = Math.min(99, f.heat); { const was = ready(S, o); f.ing = (f.ing || 0) + wit(S, o) * dt; if (!was && ready(S, o)) emit('ready', {o}); }
        if (f.heat >= 100) { f.heat = 45; f.valve = 0; const c = S.prov.map((p, i) => p.o === o && p.b.some(Boolean) ? i : -1).filter(i => i >= 0); if (c.length) { const pid = c[Math.floor(rnd(S) * c.length)]; S.prov[pid].dis = 25; emit('blast', {pid, o}); } } }
      for (let i = 0; i < S.prov.length; i++) { const p = S.prov[i]; if (p.o < 0) continue; const v = VALVE[S.fac[p.o].valve], tv = v * (S.fac[p.o].boost > 0 ? 1.4 : 1) * (has(S, p.o, 1, 0) ? 1.35 : 1), bv = v * (FAC[p.o].id === 3 ? 2 : 1); if (p.dis > 0) p.dis -= dt; if (S.bat[i]) continue;
        for (const b of p.b) if (b && b.l > 0) { b.l -= dt * bv; if (b.l <= 0) { b.l = 0; emit('built', {pid: i, o: p.o, k: b.k}); } }
        if (p.q.length && p.dis <= 0 && !(p.iso > 0) && G.canTrain(S, i)) { const q = p.q[0]; q.l -= dt * tv; if (q.l <= 0) { p.u[q.k]++; p.q.shift(); if (p.o === 0 && S.rl >= 0 && S.rl !== i) { (p.rc ||= [0, 0, 0])[q.k]++; if (sum(p.rc) >= 4 || !p.q.length) { const go = p.rc; p.rc = [0, 0, 0]; if (S.prov[S.rl].o === 0) G.send(S, 0, i, S.rl, go); } } emit('unit', {pid: i, o: p.o, k: q.k}); } } }
      const list = S.arm; S.arm = []; // le armate nate durante il ciclo (ritirate) finiscono qui
      for (const a of list) {
        if (!S.fac[a.o].alive) continue;
        if (a.wait) { if (!S.bat[a.r[a.i]]) { a.wait = false; if (G.arrive(S, a, a.r[a.i])) continue; } S.arm.push(a); continue; }
        if (a.i >= a.r.length - 1) { if (!G.arrive(S, a, a.r[a.i])) S.arm.push(a); continue; }
        const e = W.railOf(a.r[a.i], a.r[a.i + 1]), fly = a.u[0] + a.u[1] < .5; a.p += dt * (S.fx?.some(x => x.k === 'storm') ? .55 : 1) * (fly ? 1.4 : .8) * [.85, 1, 1.3][S.fac[a.o].valve] * (S.sab?.[W.railId(a.r[a.i], a.r[a.i + 1])] > 0 ? .5 : 1) / e.len;
        if (a.p >= 1) { a.p = 0; a.i++; if (G.arrive(S, a, a.r[a.i])) continue; }
        S.arm.push(a);
      }
      for (const k in S.bat) { const b = S.bat[k], p = S.prov[k], m = mult(S, W, k, b.o), X = mods(S, b.o), Y = mods(S, p.o), wk = o => o >= 0 && S.fac[o].res[1] <= 0 ? .7 : 1; b.t += dt;
        b.s ||= [1, 1]; b.c ||= [0, 0]; b.n ||= [5, 6]; const side = [b.o, p.o];
        for (let q = 0; q < 2; q++) { b.c[q] = Math.max(0, b.c[q] - dt); if (side[q] === 0 && b.man) continue; if ((b.n[q] -= dt) > 0) continue; b.n[q] = 7 + rnd(S) * 6; const foe = side[1 - q] === 0 && b.man, sharp = foe && rnd(S) < [.15, .4, .62][S.diff], w = sharp ? (b.s[1 - q] + 2) % 3 : Math.floor(rnd(S) * 3); if (w !== b.s[q]) { b.s[q] = w; if (side[1 - q] === 0) emit('stance', {pid: +k, o: side[q], s: w}); } }
        const ka = beats(b.s[0], b.s[1]) ? EDGE : 1, kd = beats(b.s[1], b.s[0]) ? EDGE : 1;
        const x = hit(b.u, p.u, .34 * fed(S, b.o, b.from) * ka * wk(b.o) * (.85 + rnd(S) * .3), dt, X, Y), y = hit(p.u, b.u, .34 * low(p) * m * kd * wk(p.o) * (.85 + rnd(S) * .3), dt, Y, X);
        for (let j = 0; j < 3; j++) { p.u[j] = Math.max(0, p.u[j] - x[j]); b.u[j] = Math.max(0, b.u[j] - y[j]); }
        if (sum(p.u) < .5) { delete S.bat[k]; G.take(S, +k, b.o, b.u); } else if (sum(b.u) < .5) { delete S.bat[k]; p.u = p.u.map(n => Math.ceil(n - .2)); emit('held', {pid: +k, o: p.o, by: b.o}); } }
      const h = S.prov[0].o; if (h !== S.heart.o) S.heart = {o: h, t: 0}; else if (h >= 0) { S.heart.t += dt; if (S.heart.t >= heartT(S) && !S.win) S.win = {o: h, how: 'heart'}; }
      S.offers = S.offers.filter(f => { f.exp -= dt; if (f.exp > 0 && (f.from < 0 || S.fac[f.from].alive)) return true; if (f.kind === 'tribute' && S.st[0][f.from] !== WAR && rnd(S) < .5) G.war(S, f.from, 0); return false; });
      for (let a = 0; a < N; a++) for (let b = a + 1; b < N; b++) { const s = S.st[a][b], tgt = [-60, 0, 40, 65][s] - (owned(S, a) > 8 || owned(S, b) > 8 ? 25 : 0); G.setRel(S, a, b, (tgt - S.rel[a][b]) * dt * .008); }
    },
    name
  };
  return G;
}
