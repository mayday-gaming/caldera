// Generazione della mappa: esagoni, province, ferrovie. Nessuna dipendenza grafica.
export const SQ3 = Math.sqrt(3);
export const DIRS = [[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
export const mulberry = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const NAMES = ['Valfuliggine','Monteferro','Cenerina','Volano','Ponte Biella','Altoforno','Lampara','Nebbiola','Carbonaia','Torre Cardano','Ruggine','Scintilla','Pian del Vapore','Molavecchia','Rocca Stantuffo','Bronzetta','Grisù','Forgiascura','Borgo Caldaia','Ventola','Manometria','Fumaria'];
const CAPS = ['Porta Ambra','Cobaltina','Rocca Cremisi','Verderama'];

const MORE = ['Pistone Alto','Valvanera','Santa Pressa','Ottonara','Rivetta','Tubalia','Cimaferro','Bocca di Mantice','Stagnaro','Guado Lento','Caligo','Dinamo','Selva Rossa','Orologeria'];

const FAR = ['Sbuffo','Ottantabielle','Pozzo Cupo','Alba di Ghisa','Tenaglia','Vetrofumo','Monte Incudine','Fiammarola','Lanterna','Passo del Fabbro','Bulloneto','Gorgo Nero','Campanaro','Sirena','Crogiolo','Roccaleva','Piombara','Nido del Corvo'];
export const sizeOf = n => n > 50 ? 2 : n > 30 ? 1 : 0;

export function genWorld(seed, size = 1) {
  const big = size > 0, K = [1, 1.29, 1.58][size], CNT = [23, 37, 55][size], RM = [13, 17, 21][size], QM = [20, 27, 33][size];
  const rnd = mulberry(seed), g = Array.from({length: 1024}, rnd);
  const lat = (x, y) => g[(x * 73 + y * 151 & 1023 + 0) >>> 0 & 1023];
  const noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y), s = t => t * t * (3 - 2 * t), u = s(x - a), v = s(y - b), m = (p, q, t) => p + (q - p) * t; return m(m(lat(a, b), lat(a + 1, b), u), m(lat(a, b + 1), lat(a + 1, b + 1), u), v); };
  const tiles = [], idx = new Map();
  for (let r = -RM; r <= RM; r++) for (let q = -QM; q <= QM; q++) {
    const x = SQ3 * (q + r / 2), z = 1.5 * r, d = Math.hypot(x, z), a = Math.atan2(z, x);
    if (d < 15.4 * K + 2.6 * (noise(Math.cos(a) * 2.4 + 20, Math.sin(a) * 2.4 + 20) - .35)) { idx.set(q + ',' + r, tiles.length); tiles.push({q, r, x, z, d}); }
  }
  // sedi: cuore, 4 capitali, poi le altre distanziate e rilassate
  const seeds = [{x: 0, z: 0, fix: 1}];
  for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; seeds.push({x: Math.cos(a) * 11.6 * K, z: Math.sin(a) * 11.6 * K, fix: 1}); }
  while (seeds.length < CNT) {
    let best = null, bd = -1;
    for (let k = 0; k < 14; k++) { const t = tiles[Math.floor(rnd() * tiles.length)]; const d = Math.min(...seeds.map(s => Math.hypot(s.x - t.x, s.z - t.z))); if (d > bd) { bd = d; best = t; } }
    seeds.push({x: best.x, z: best.z});
  }
  const near = t => { let b = 0, bd = 1e9; seeds.forEach((s, i) => { const d = Math.hypot(s.x - t.x, s.z - t.z); if (d < bd) { bd = d; b = i; } }); return b; };
  for (let it = 0; it < 6; it++) {
    const acc = seeds.map(() => [0, 0, 0]);
    for (const t of tiles) { const a = acc[near(t)]; a[0] += t.x; a[1] += t.z; a[2]++; }
    seeds.forEach((s, i) => { if (!s.fix && acc[i][2]) { s.x = acc[i][0] / acc[i][2]; s.z = acc[i][1] / acc[i][2]; } });
  }
  const names = [...NAMES, ...(big ? MORE : []), ...(size > 1 ? FAR : [])].sort(() => rnd() - .5);
  const prov = seeds.map((s, i) => ({id: i, tiles: [], adj: [], name: i === 0 ? 'Il Cuore' : i < 5 ? CAPS[i - 1] : names[i - 5], cap: i >= 1 && i <= 4 ? i - 1 : -1, heart: i === 0, dep: 'plain'}));
  tiles.forEach((t, i) => { t.p = near(t); prov[t.p].tiles.push(i); });
  const at = (q, r) => { const i = idx.get(q + ',' + r); return i === undefined ? -1 : i; };
  const share = new Map();
  tiles.forEach(t => { t.n = DIRS.map(d => at(t.q + d[0], t.r + d[1])); t.n.forEach(j => { if (j >= 0 && tiles[j].p !== t.p) { const k = t.p + '-' + tiles[j].p; share.set(k, (share.get(k) || 0) + 1); } }); });
  for (const [k, n] of share) if (n >= 2) { const [a, b] = k.split('-').map(Number); prov[a].adj.push(b); }
  for (const p of prov) {
    const s = seeds[p.id];
    p.c = p.tiles.reduce((b, i) => Math.hypot(tiles[i].x - s.x, tiles[i].z - s.z) < Math.hypot(tiles[b].x - s.x, tiles[b].z - s.z) ? i : b, p.tiles[0]);
    p.x = tiles[p.c].x; p.z = tiles[p.c].z;
  }
  // giacimenti: ogni capitale ha accanto carbone e ferro
  const used = new Set([0, 1, 2, 3, 4]);
  for (const want of ['coal', 'iron']) for (let c = 1; c <= 4; c++) { const n = prov[c].adj.find(a => !used.has(a)); if (n !== undefined) { prov[n].dep = want; used.add(n); } }
  const pool = ['iron', 'plain', 'coal']; let pi = Math.floor(rnd() * 3);
  for (const p of prov) if (!used.has(p.id)) p.dep = pool[pi++ % 3];
  // tracciati ferroviari
  const rails = [];
  for (const p of prov) for (const b of p.adj) if (b > p.id) {
    const o = prov[b], L = Math.hypot(o.x - p.x, o.z - p.z), ux = (o.x - p.x) / L, uz = (o.z - p.z) / L, pts = [], n = Math.round((L - 1.7) / .42);
    for (let i = 0; i <= n; i++) { const d = .85 + (L - 1.7) * i / n; pts.push([p.x + ux * d, 0, p.z + uz * d]); }
    rails.push({a: p.id, b, len: L, pts});
  }
  const railDist = (x, z) => { let m = 9; for (const e of rails) { const A = e.pts[0], B = e.pts[e.pts.length - 1], dx = B[0] - A[0], dz = B[2] - A[2], t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (z - A[2]) * dz) / (dx * dx + dz * dz))); m = Math.min(m, Math.hypot(x - A[0] - dx * t, z - A[2] - dz * t)); } return m; };
  tiles.forEach(t => t.rail = railDist(t.x, t.z));
  for (const p of prov) {
    const cand = p.tiles.filter(i => i !== p.c).map(i => { const t = tiles[i], d = Math.hypot(t.x - p.x, t.z - p.z); return {i, s: Math.min(t.rail, .95) * 3 - d * .42}; }).sort((a, b) => b.s - a.s).map(o => o.i);
    p.slots = cand.slice(0, p.cap >= 0 ? 4 : p.heart ? 2 : 3); p.camp = cand[p.slots.length] ?? p.c;
    const base = p.heart ? 1.2 : .3 + Math.round(noise(p.x * .13 + 9, p.z * .13 + 9) * 4) * .26 + (p.dep === 'iron' ? .3 : 0);
    const flat = new Set([p.c, p.camp, ...p.slots]);
    for (const i of p.tiles) {
      const t = tiles[i], n = noise(t.x * .33 + 40, t.z * .33 + 40); t.flat = flat.has(i); t.h = base; t.v = rnd();
      if (t.flat) continue;
      t.h = base + (Math.round(n * 3) - 1) * .2;
      if (noise(t.x * .27 + 70, t.z * .27 + 70) < .27 && t.rail > .8 && !p.heart) { t.water = true; t.h = base - .22; }
      else if (t.rail > .62) t.deco = p.dep === 'iron' ? (rnd() < .5 ? 'peak' : 'rock') : p.dep === 'coal' ? (rnd() < .82 ? 'wood' : 'rock') : (rnd() < .5 ? 'field' : 'tree');
      else t.deco = rnd() < .35 ? 'tuft' : null;
    }
  }
  const tileAt = (x, z) => { const r = z / 1.5, q = x / SQ3 - r / 2, s = -q - r; let a = Math.round(q), b = Math.round(r), c = Math.round(s); const da = Math.abs(a - q), db = Math.abs(b - r), dc = Math.abs(c - s); if (da > db && da > dc) a = -b - c; else if (db > dc) b = -a - c; return at(a, b); };
  for (const e of rails) {
    const h = e.pts.map(p => { const i = tileAt(p[0], p[2]); return i < 0 ? -9 : tiles[i].h; });
    const mx = h.map((_, i) => Math.max(...h.slice(Math.max(0, i - 2), i + 3)));
    e.pts.forEach((p, i) => { const w = mx.slice(Math.max(0, i - 2), i + 3); p[1] = Math.max(h[i], w.reduce((a, b) => a + b) / w.length) + .05; p[3] = h[i]; });
  }
  const railOf = (a, b) => rails.find(e => e.a === Math.min(a, b) && e.b === Math.max(a, b));
  const ids = new Map(rails.map((e, i) => [e.a + '-' + e.b, i])), railId = (a, b) => ids.get(Math.min(a, b) + '-' + Math.max(a, b));
  return {railId, seed, size, R: 17 * K, tiles, prov, rails, tileAt, railOf};
}
