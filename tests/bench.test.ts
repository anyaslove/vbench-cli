import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseArgs } from '../src/bench.ts';
import { cosine, parseVectors, percentile, rank } from '../src/scoring.ts';

test('cosine handles orthogonal vectors', () => {
  assert.equal(cosine([1, 0], [0, 1]), 0);
});

test('rank orders by score then id', () => {
  const hits = rank([1, 0], [
    { id: 'b', values: [0.5, 0.5] },
    { id: 'a', values: [1, 0] },
    { id: 'c', values: [0, 1] },
  ]);
  assert.deepEqual(hits.map((hit) => hit.id), ['a', 'b', 'c']);
});

test('percentile uses nearest rank', () => {
  assert.equal(percentile([1, 2, 3, 4, 5], 95), 5);
  assert.equal(percentile([], 95), 0);
});

test('parseVectors rejects malformed values', () => {
  assert.throws(() => parseVectors([{ id: 'x', values: [1, '2'] }]), /finite/);
});

test('parseArgs reads flags', () => {
  const options = parseArgs(['vectors.json', '--iters', '20', '--top', '3']);
  assert.equal(options.file, 'vectors.json');
  assert.equal(options.iters, 20);
  assert.equal(options.top, 3);
});
