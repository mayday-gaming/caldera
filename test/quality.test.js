import test from 'node:test';
import assert from 'node:assert/strict';
import { Quality } from '../js/quality.js';

const run = (cost, samples = 12) => { const applied = [], q = new Quality(n => applied.push(n)); for (let i = 0; i < samples; i++) q.sample(cost(q.level)); return { q, applied }; };

test('a fast machine keeps full quality', () => assert.deepEqual(run(() => 16.7).applied, []));
test('a browser frame cap does not lower quality', () => assert.equal(run(() => 33.3).q.level, 0));
test('a slow GPU settles on the first smooth level', () => assert.equal(run(l => [50, 33, 20, 12][l]).q.level, 2));
test('a scene that gets much heavier is probed again', () => {
  const { q } = run(() => 33.3);
  for (let i = 0; i < 6; i++) q.sample([70, 40, 34, 20][q.level]);
  assert.ok(q.level >= 1);
});
