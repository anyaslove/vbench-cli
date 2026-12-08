import assert from 'node:assert/strict';
import { test } from 'node:test';
import { percentile } from '../src/scoring.ts';

test('p95 uses nearest rank on odd samples', () => {
  const samples = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  assert.equal(percentile(samples, 95), 10);
});

test('p95 stays bounded for small samples', () => {
  assert.equal(percentile([4, 8], 95), 8);
  assert.equal(percentile([], 95), 0);
});
