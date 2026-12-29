import test from 'node:test';
import assert from 'node:assert/strict';
import { genWorld } from '../js/world.js';
import * as sim from '../js/sim.js';
import { GOALS, optionsFor, progress, target, holdTime } from '../js/goals.js';

const setup = (goal, house = 1) => {
  const world = genWorld(11, 0), state = sim.newGame(world, 1, house), game = sim.makeSim(world);
  state.nx = 1e9; state.t = 300; game.goals(state, 0); state.fac[0].obj = { k: goal, t: 0, seen: true, lv: 0 };
  return { world, state, game, run: s => { for (let i = 0; i < s * 10; i++) game.step(state, .1); } };
};

test('every leader has two objectives, defined for the three map sizes', () => {
  for (const id of [0, 1, 2, 3]) assert.equal(optionsFor(id).length, 2);
  for (const g of Object.values(GOALS)) { assert.equal(g.need.length, 3); assert.ok(g.clue && g.stop && g.d(5)); }
});

test('each faction draws an objective of its own leader', () => {
  const { state } = setup('sky');
  state.fac.forEach((f, o) => { if (o) assert.equal(GOALS[f.obj.k].id, sim.FAC[o].id); });
});

test('completing and holding the objective wins the match', () => {
  const c = setup('sky'); c.state.prov[1].u = [0, 0, target(c.state, 0)]; c.state.fac[0].res = [900, 900, 900, 900];
  c.run(sim.SURE + 1);
  assert.equal(sim.closing(c.state), 0);
  assert.equal(c.state.win, null);
  c.run(holdTime(c.state, 0));
  assert.deepEqual(c.state.win, { o: 0, how: 'goal' });
});

test('losing the requirement resets the countdown', () => {
  const c = setup('sky'); c.state.prov[1].u = [0, 0, target(c.state, 0)]; c.run(20);
  c.state.prov[1].u = [0, 0, 1]; c.run(1);
  assert.equal(c.state.fac[0].obj.t, 0);
  assert.ok(c.game.ev.some(e => e.type === 'goalstop'));
});

test('isolated foundries do not count', () => {
  const c = setup('forge', 0), p = c.state.prov[1];
  p.b[1] = { k: 'fnd', l: 0 }; assert.equal(progress(c.state, c.world, 0)[0], 1);
  p.iso = 3; assert.equal(progress(c.state, c.world, 0)[0], 0);
});

test('a scout over a rival capital reveals its objective', () => {
  const c = setup('sky'), capital = c.world.prov.findIndex(p => p.cap === 2);
  c.state.fac[0].res[0] = 500; assert.ok(!c.state.fac[2].obj.seen);
  assert.ok(c.game.scout(c.state, capital)); c.run(20);
  assert.ok(c.state.fac[2].obj.seen);
});
