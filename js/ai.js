// Le menti delle fazioni rivali.
import { closing, isolates, SAB, ready, need, B, U, FAC, WAR, PEACE, TRADE, ALLY, rnd, sum, val, owned, power, allU, canPay, forecast, path, heartT } from './sim.js';
export function makeAI(W, G) {
  const foreign = (S, o, p) => W.prov[p].adj.some(n => S.prov[n].o !== o && !(S.prov[n].o >= 0 && S.st[o][S.prov[n].o] === ALLY));
  const enemy = (S, o, p) => { const w = S.prov[p].o; return w < 0 || (w !== o && S.st[o][w] === WAR); };
  function economy(S, o) {
    const mine = S.prov.map((p, i) => i).filter(i => S.prov[i].o === o && !S.bat[i]), cnt = {}; for (const i of mine) for (const b of S.prov[i].b) if (b) cnt[b.k] = (cnt[b.k] || 0) + 1;
    const n = k => cnt[k] || 0, f = S.fac[o]; let best = null, bs = 0;
    for (const i of mine) { const slot = S.prov[i].b.indexOf(null); if (slot < 0) continue; const w = W.prov[i];
      for (const k in B) { if (B[k].dep && B[k].dep !== w.dep) continue; if (S.prov[i].b.some(b => b && b.k === k) && k !== 'mkt') continue; let s = 0;
        if (k === 'mkt') s = (w.dep === 'plain' ? 5 : 2.6) - n('mkt') * .5; if (k === 'coal') s = 5 - n('coal') * 1.4; if (k === 'iron') s = 5.2 - n('iron') * 1.4;
        if (k === 'fnd') s = n('coal') + n('iron') > n('fnd') * 2 ? 5.4 - n('fnd') : 0; if (k === 'ars') s = foreign(S, o, i) ? 3.4 - n('ars') * 1.1 : 0; if (k === 'bas') s = W.prov[i].adj.some(a => S.prov[a].o >= 0 && S.prov[a].o !== o) ? 2.2 - n('bas') * .5 : 0;
        if (k === 'lab') s = mine.length > 1 ? 3.3 - n('lab') * 1.6 : 0;
        const goal = f.obj?.k; if ((goal === 'forge' && k === 'fnd') || (goal === 'mind' && k === 'lab')) s += 1.8 + (s > 0 ? n(k) * .8 : 0); if (goal === 'forge' && (k === 'coal' || k === 'iron')) s += .7; if (goal === 'vault' && k === 'mkt') s += .8 + n('mkt') * .4;
        s += rnd(S) * .8; if (s > bs) { bs = s; best = [i, slot, k]; } } }
    if (best && bs > 1.2) G.build(S, o, ...best);
    const foe = [0, 0, 0]; FAC.forEach((_, k) => { if (k !== o && S.st[o][k] === WAR) allU(S, k).forEach((x, j) => foe[j] += x); });
    const arsenals = mine.filter(i => G.canTrain(S, i) && S.prov[i].q.length < 3); const save = best && bs > 3 ? 60 : 0;
    for (const i of arsenals) { let k = f.obj?.k === 'sky' && f.res[3] >= 16 && rnd(S) < .6 ? 2 : f.res[3] >= 16 ? (sum(foe) > 3 ? [2, 0, 1][foe.indexOf(Math.max(...foe))] === 0 ? 0 : (foe[0] >= foe[1] ? 1 : 2) : rnd(S) < .5 ? 1 : 2) : 0; if (f.res[0] > U[k].c[0] + save || rnd(S) < .25) G.train(S, o, i, k); }
    f.valve = f.heat > 70 ? 0 : f.heat < 15 && rnd(S) < .3 ? 2 : f.valve === 2 && f.heat < 70 ? 2 : 1;
  }
  function lead(S, o) { const f = S.fac[o]; if (f.cd > 0) return; const id = FAC[o].id; if (id < 2) { if (rnd(S) < .3) G.power(S, o); return; } const t = S.prov.map((p, i) => i).filter(i => G.canPower(S, o, i) && (id === 3 || sum(S.prov[i].u) > 8)); if (t.length) G.power(S, o, t.reduce((a, b) => val(S.prov[b].u) > val(S.prov[a].u) ? b : a)); }
  function saboteurs(S, o) { // colpisce dove isola di più, o dove sta già attaccando
    const f = S.fac[o]; if (f.sb > 0 || f.res[0] < SAB.cost + 90 || rnd(S) > .22) return; let best = -1, bs = 1.5;
    S.prov.forEach((p, i) => { if (p.o === o || !G.canSab(S, o, i)) return; const s = isolates(S, W, p.o, -1, i) + (S.bat[i]?.o === o ? 1.5 : 0) + rnd(S) * .3; if (s > bs) { bs = s; best = i; } }); if (best >= 0) G.sabotage(S, o, best); }
  function military(S, o) {
    saboteurs(S, o);
    if (ready(S, o)) G.learn(S, o, rnd(S) < .6 ? [0, 2, 1, 2][FAC[o].id] : Math.floor(rnd(S) * 3));
    lead(S, o);
    const mine = S.prov.map((p, i) => i).filter(i => S.prov[i].o === o && !S.bat[i]); let best = null, bs = -9; const fronts = mine.filter(i => W.prov[i].adj.some(n => enemy(S, o, n)));
    const seen = new Set();
    for (const i of fronts) for (const t of W.prov[i].adj) { if (!enemy(S, o, t) || seen.has(t)) continue; seen.add(t); if (S.arm.some(a => a.o === o && a.r[a.r.length - 1] === t)) continue;
      const src = W.prov[t].adj.filter(n => S.prov[n].o === o && !S.bat[n]), u = [0, 0, 0]; const parts = src.map(n => { const hot = W.prov[n].adj.some(a => a !== t && S.prov[a].o >= 0 && S.prov[a].o !== o && S.st[o][S.prov[a].o] === WAR), q = S.prov[n].u.map(x => Math.floor(x * (hot ? .7 : .92))); q.forEach((x, j) => u[j] += x); return [n, q]; });
      if (sum(u) < 2) continue; const b = S.bat[t]; if (b && b.o !== o) continue; const f = forecast(S, W, u, t, o, src[0]); if (f < (S.prov[t].o === 0 ? .3 : .22) && !(b && f > -.4)) continue;
      const wo = S.prov[t].o; const goal = S.fac[o].obj?.k; let s = f * 2 + (W.prov[t].cap >= 0 ? (goal === 'crowns' ? 3.4 : 1.4) : 0) + (goal === 'burn' && wo >= 0 ? .8 : 0) + (goal === 'deep' && W.prov[t].dep !== 'plain' ? 1 : 0) + (wo >= 0 && closing(S) === wo ? 1.5 : 0) + (W.prov[t].heart ? 1.2 + (S.heart.t / heartT(S)) * 4 : 0) + S.prov[t].b.filter(Boolean).length * .3 + (wo >= 0 ? .5 : .3) + (W.prov[t].dep !== 'plain' ? .3 : 0) + rnd(S) * .5; if (wo >= 0) s += Math.min(1.2, isolates(S, W, wo, t) * .4); if (W.prov[t].adj.some(n => S.prov[n].o === o && S.prov[n].iso > 0) && src.some(n => !(S.prov[n].iso > 0))) s += .8; if (s > bs) { bs = s; best = [t, parts]; } }
    if (best) { for (const [n, q] of best[1]) if (sum(q) >= 1) G.send(S, o, n, best[0], q); return; }
    if (!fronts.length) return; // radunata verso il fronte
    const rally = fronts.reduce((a, b) => val(S.prov[b].u) > val(S.prov[a].u) ? b : a);
    for (const i of mine) if (i !== rally && sum(S.prov[i].u) >= 3) { const front = fronts.includes(i), q = S.prov[i].u.map(x => Math.floor(x * (front ? .5 : .85))); if (sum(q) >= 2 && rnd(S) < .5 && path(S, W, o, i, rally)) { G.send(S, o, i, rally, q); break; } }
  }
  function diplomacy(S, o) {
    const me = FAC[o], pw = power(S, o), others = FAC.map((_, k) => k).filter(k => k !== o && S.fac[k].alive); if (!others.length) return; const wars = others.filter(k => S.st[o][k] === WAR);
    const touch = k => S.prov.some((p, i) => p.o === o && W.prov[i].adj.some(n => S.prov[n].o === k));
    const free = S.prov.some((p, i) => p.o === o && W.prov[i].adj.some(n => S.prov[n].o < 0 && n !== 0));
    const danger = others.find(k => S.fac[k].obj?.t > 5 || owned(S, k) >= need(S, k) - 3 || (S.heart.o === k && S.heart.t > heartT(S) * .4));
    if (danger !== undefined && S.st[o][danger] !== WAR && S.t - S.since[o][danger] > (S.fac[danger].obj?.t > 5 ? 8 : 30) && rnd(S) < .75) return G.war(S, o, danger);
    for (const k of wars) { const px = power(S, k), len = S.t - S.since[o][k]; if (k !== danger && len > 40 && (pw < px * .6 || (len > 100 && rnd(S) < .35))) { G.propose(S, o, k, 'peace'); return; } }
    const k = others[Math.floor(rnd(S) * others.length)], s = S.st[o][k], r = S.rel[o][k]; if (s === WAR) return;
    if (s === PEACE && r > -5 && rnd(S) < (S.fac[o].obj?.k === 'web' ? .9 : me.trade * .6)) { G.propose(S, o, k, 'trade'); return; }
    if (s < ALLY && r > 30 && !others.some(j => S.st[o][j] === ALLY) && rnd(S) < .4) { G.propose(S, o, k, 'ally'); return; }
    if (s === ALLY && wars.length && S.st[k][wars[0]] !== WAR && rnd(S) < .5) { G.propose(S, o, k, 'help', wars[0]); return; }
    const calm = [480, 330, 220][S.diff] * (S.pace || 1), px = power(S, k);
    if (k === 0 && s === PEACE && S.t > calm && touch(0) && pw > px * 1.3 && me.agg > .5 && rnd(S) < .3) { G.propose(S, o, 0, 'tribute'); return; }
    if (s < ALLY && !wars.length && S.t > (k === 0 ? calm : 240 * (S.pace || 1)) && S.t - S.since[o][k] > 60 && touch(k) && r < 10 + me.agg * 25 && pw > px * (1.55 - .5 * me.agg) && (!free || rnd(S) < me.agg * .35)) G.war(S, o, k);
  }
  return (S, dt) => { for (let o = 0; o < 4; o++) { const f = S.fac[o]; if (!f.ai || !f.alive || S.win) continue; const a = f.ai, z = [1.5, 1, .8][S.diff];
    if ((a.b -= dt) < 0) { a.b = 4.5 * z; economy(S, o); } if ((a.m -= dt) < 0) { a.m = 7 * z * (.4 + .6 * (S.pace || 1)); military(S, o); } if ((a.d -= dt) < 0) { a.d = 16 + rnd(S) * 6; diplomacy(S, o); } } };
}
