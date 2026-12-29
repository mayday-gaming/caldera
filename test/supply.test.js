import test from 'node:test';
import assert from 'node:assert/strict';
import { genWorld } from '../js/world.js';
import * as sim from '../js/sim.js';

// una catena di tre province: capitale - ponte - fondo, con il fondo raggiungibile solo dal ponte
const chain = () => {
  for (let seed = 1; seed < 200; seed++) {
    const world = genWorld(seed, 1), cap = 1;
    for (const bridge of world.prov[cap].adj) for (const end of world.prov[bridge].adj) {
      if (end === cap || world.prov[cap].adj.includes(end) || world.prov[end].cap >= 0 || world.prov[end].heart || world.prov[bridge].heart) continue;
      const state = sim.newGame(world, 1, 0), game = sim.makeSim(world);
      state.nx = 1e9;
      state.prov.forEach((p, i) => { if (![1, 2, 3, 4].includes(i)) { p.o = -1; } });
      for (const i of [bridge, end]) Object.assign(state.prov[i], { o: 0, u: [20, 10, 6], b: [{ k: 'ars', l: 0 }, null, null] });
      return { world, state, game, cap, bridge, end };
    }
  }
};
const run = (c, seconds) => { for (let i = 0; i < seconds * 10; i++) c.game.step(c.state, .1); };

test('provinces linked to the capital are supplied', () => {
  const c = chain(); run(c, 2);
  assert.ok(!(c.state.prov[c.end].iso > 0));
});

test('losing the bridge isolates what lies behind it', () => {
  const c = chain();
  assert.equal(sim.isolates(c.state, c.world, 0, c.bridge), 1);
  c.state.prov[c.bridge].o = -1; run(c, 2);
  assert.ok(c.state.prov[c.end].iso > 0);
  assert.ok(c.game.ev.some(e => e.type === 'cut' && e.o === 0 && e.list.includes(c.end)));
});

test('isolated provinces stop recruiting and lose ground troops, not airships', () => {
  const c = chain(); c.state.prov[c.bridge].o = -1; run(c, 1);
  c.state.fac[0].res = [500, 500, 500, 500]; assert.ok(c.game.train(c.state, 0, c.end, 0));
  run(c, 45);
  const { u, q } = c.state.prov[c.end];
  assert.equal(q.length, 1);
  assert.ok(u[0] < 20 && u[1] < 10);
  assert.equal(u[2], 6);
});

test('taking the bridge back restores supply', () => {
  const c = chain(); c.state.prov[c.bridge].o = -1; run(c, 5); c.state.prov[c.bridge].o = 0; run(c, 1);
  assert.equal(c.state.prov[c.end].iso, 0);
});

test('sabotage needs war, costs crowns and wears off', () => {
  const c = chain(), rival = 1; for (const i of [c.bridge, c.end]) c.state.prov[i].o = rival;
  const before = c.state.fac[0].res[0];
  assert.equal(c.game.sabotage(c.state, 0, c.bridge), false);
  c.state.st[0][rival] = c.state.st[rival][0] = sim.WAR;
  assert.equal(c.game.sabotage(c.state, 0, c.bridge), true);
  assert.equal(c.state.fac[0].res[0], before - sim.SAB.cost);
  assert.equal(c.game.sabotage(c.state, 0, c.bridge), false);
  run(c, sim.SAB.t + 1);
  assert.equal(Object.keys(c.state.sab).length, 0);
});

test('an unsupplied defender loses more easily', () => {
  const c = chain(), fed = sim.forecast(c.state, c.world, [30, 10, 5], c.end, 1);
  c.state.prov[c.end].iso = 5;
  assert.ok(sim.forecast(c.state, c.world, [30, 10, 5], c.end, 1) > fed);
});
