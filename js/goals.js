// Obiettivi segreti: ogni leader ne pesca uno tra due. n(S, W, o) dice a che punto è, need quanto serve per taglia di mappa.
const mine = (S, o) => S.prov.map((p, i) => i).filter(i => S.prov[i].o === o);
const works = (S, o, k) => mine(S, o).reduce((n, i) => n + (S.prov[i].iso > 0 ? 0 : S.prov[i].b.filter(b => b && b.k === k && b.l <= 0).length), 0);
const units = (S, o, k) => { let n = 0; for (const p of S.prov) if (p.o === o) n += p.u[k]; for (const a of S.arm) if (a.o === o) n += a.u[k]; for (const i in S.bat) if (S.bat[i].o === o) n += S.bat[i].u[k]; return Math.floor(n + .01); };
const pacts = (S, o) => S.fac.filter((f, k) => k !== o && f.alive && S.st[o][k] >= 2).length;
export const GOALS = {
  forge: {id: 0, n: 'La grande fornace', need: [6, 10, 14], u: 'fonderie', d: t => `Tieni accese ${t} fonderie rifornite nello stesso momento`, clue: 'compra carbone e ferro come se dovesse sfamare un drago', stop: 'conquista o isola le sue fonderie', n_: (S, W, o) => works(S, o, 'fnd')},
  mind: {id: 0, n: 'La mente dell’isola', need: [7, 8, 9], u: 'passi', d: t => `Completa le quattro epoche e tieni ${t - 4} laboratori riforniti`, clue: 'recluta professori e fa sparire libri dalle biblioteche', stop: 'conquista o isola i suoi laboratori', n_: (S, W, o, t) => S.fac[o].tech.length + Math.min(t - 4, works(S, o, 'lab'))},
  sky: {id: 1, n: 'Regina dei cieli', need: [26, 42, 58], u: 'dirigibili', d: t => `Comanda ${t} dirigibili nello stesso momento`, clue: 'ordina tela e corde per chilometri', stop: 'abbatti i suoi dirigibili con i fucilieri', n_: (S, W, o) => units(S, o, 2)},
  vault: {id: 1, n: 'La borsa dell’isola', need: [10, 17, 25], u: 'mercati', d: t => `Tieni aperti ${t} mercati riforniti nello stesso momento`, clue: 'compra botteghe in ogni piazza, anche dove non passa nessuno', stop: 'conquista o isola i suoi mercati', n_: (S, W, o) => works(S, o, 'mkt')},
  crowns: {id: 2, n: 'Collezionista di corone', need: [2, 3, 3], hold: 1.7, u: 'capitali', d: t => `Governa ${t} capitali nello stesso momento, compresa la tua`, clue: 'ha fatto preparare delle teche vuote, a forma di corona', stop: 'libera una delle capitali', n_: (S, W, o) => mine(S, o).filter(i => W.prov[i].cap >= 0).length},
  burn: {id: 2, n: 'Il conto è chiuso', need: [8, 13, 20], u: 'conquiste', d: t => `Strappa ai rivali ${t} province in tutto`, clue: 'tiene una lista di nomi e ne cancella uno alla volta', stop: 'togligli province: ogni perdita gli cancella una conquista', n_: (S, W, o) => S.fac[o].won || 0},
  web: {id: 3, n: 'La ragnatela', need: [7, 11, 16], u: 'fili', d: t => `Governa ${t - 1} province e tieni vivo almeno un patto o un’alleanza`, clue: 'scrive lettere a tutti e non dice a nessuno degli altri', stop: 'rompi un patto con lei, o portale via province', n_: (S, W, o, t) => Math.min(t - 1, mine(S, o).length) + Math.min(1, pacts(S, o))},
  deep: {id: 3, n: 'Mani sul sottosuolo', need: [6, 11, 17], u: 'giacimenti', d: t => `Governa ${t} province con carbone o ferro`, clue: 'paga i minatori perché le disegnino mappe', stop: 'riprendi un giacimento', n_: (S, W, o) => mine(S, o).filter(i => W.prov[i].dep !== 'plain' && W.prov[i].cap < 0 && !W.prov[i].heart).length}
};
export const optionsFor = id => Object.keys(GOALS).filter(k => GOALS[k].id === id);
export const target = (S, o) => GOALS[S.fac[o].obj.k].need[S.prov.length > 50 ? 2 : S.prov.length > 30 ? 1 : 0];
export const progress = (S, W, o) => { const t = target(S, o); return [Math.min(t, GOALS[S.fac[o].obj.k].n_(S, W, o, t)), t]; };
export const holdTime = (S, o) => Math.round(75 * (S.pace || 1) * (GOALS[S.fac[o].obj.k].hold || 1)); // quanto va mantenuto, sotto gli occhi di tutti
