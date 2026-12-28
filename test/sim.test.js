import test from 'node:test';
import assert from 'node:assert/strict';
import { genWorld } from '../js/world.js';
import * as sim from '../js/sim.js';
import { makeAI } from '../js/ai.js';

const match = (seed, size, limit = 9000) => {
  const world = genWorld(seed, size), game = sim.makeSim(world), ai = makeAI(world, game), state = sim.newGame(world, 1, seed % 4);
  state.fac[0].ai = { b: 0, m: 0, d: 20 };
  while (!state.win && state.t < limit) { game.step(state, .1); ai(state, .1); game.ev.length = 0; }
  return state;
};

test('map generation is deterministic and has the expected size', () => {
  [23, 37, 55].forEach((count, size) => {
    const world = genWorld(42, size);
    assert.equal(world.prov.length, count);
    assert.equal(new Set(world.prov.map(p => p.name)).size, count);
    assert.deepEqual(genWorld(42, size).prov, world.prov);
  });
});

test('every province is reachable by rail', () => {
  for (let seed = 1; seed <= 40; seed++) {
    const { prov } = genWorld(seed, 1), seen = new Set([0]), open = [0];
    while (open.length) for (const n of prov[open.pop()].adj) if (!seen.has(n)) { seen.add(n); open.push(n); }
    assert.equal(seen.size, prov.length, `seed ${seed}`);
  }
});

test('AI matches reach a winner with valid troop counts', () => {
  for (let seed = 1; seed <= 6; seed++) {
    const state = match(seed, 0);
    assert.ok(state.win, `seed ${seed} has a winner`);
    for (const p of state.prov) assert.ok(p.u.every(n => n >= 0), 'no negative troops');
  }
});

test('battle orders form a cycle', () => {
  for (const s of [0, 1, 2]) { assert.ok(sim.beats(s, (s + 1) % 3)); assert.ok(!sim.beats((s + 1) % 3, s)); assert.ok(!sim.beats(s, s)); }
});

test('the winning battle order leaves the attacker with more troops', () => {
  const fight = stance => {
    const world = genWorld(7, 0), game = sim.makeSim(world), state = sim.newGame(world, 1, 0), target = world.prov[1].adj[0];
    Object.assign(state.prov[target], { o: -1, u: [20, 0, 0] });
    state.bat[target] = { o: 0, u: [30, 0, 0], from: 1, t: 0, s: [stance, 1], c: [0, 0], n: [99, 99], man: 1 };
    for (let i = 0; i < 60; i++) game.step(state, .1);
    return sim.sum(state.bat[target].u) - sim.sum(state.prov[target].u);
  };
  assert.ok(fight(0) > fight(1));
  assert.ok(fight(1) > fight(2));
});

test('a reloaded match continues exactly like the original', () => {
  const original = match(3, 0, 120), reloaded = JSON.parse(JSON.stringify(original));
  const resume = state => {
    const world = genWorld(3, 0), game = sim.makeSim(world), ai = makeAI(world, game);
    for (let i = 0; i < 600; i++) { game.step(state, .1); ai(state, .1); game.ev.length = 0; }
    return JSON.stringify(state);
  };
  assert.equal(resume(reloaded), resume(original));
});
