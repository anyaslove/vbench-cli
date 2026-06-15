#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { pathToFileURL } from 'node:url';
import { parseVectors, percentile, rank, type VectorRecord } from './scoring.ts';

interface Options {
  file: string;
  iters: number;
  query: string;
  top: number;
}

export function parseArgs(argv: string[]): Options {
  let file = '';
  let iters = 200;
  let query = 'q';
  let top = 5;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--iters') {
      const value = argv[++i];
      if (!value) {
        throw new Error('--iters needs a value');
      }
      iters = Number.parseInt(value, 10);
    } else if (arg === '--query') {
      query = argv[++i] ?? '';
    } else if (arg === '--top') {
      top = Number.parseInt(argv[++i] ?? '', 10);
    } else if (arg.startsWith('--')) {
      throw new Error(`unknown flag ${arg}`);
    } else if (!file) {
      file = arg;
    } else {
      throw new Error(`unexpected argument ${arg}`);
    }
  }
  if (!file) {
    throw new Error('usage: vbench vectors.json [--iters 200] [--query q] [--top 5]');
  }
  if (!Number.isInteger(iters) || iters < 1) {
    throw new Error('--iters must be a positive integer');
  }
  if (!Number.isInteger(top) || top < 1) {
    throw new Error('--top must be a positive integer');
  }
  return { file, iters, query, top };
}

export function loadVectors(path: string): VectorRecord[] {
  const raw = JSON.parse(readFileSync(path, 'utf8')) as unknown;
  return parseVectors(raw);
}

function main(argv: string[]): number {
  try {
    const options = parseArgs(argv);
    const records = loadVectors(options.file);
    if (records.length === 0) {
      throw new Error('vector file is empty');
    }
    const queryRecord = records.find((record) => record.id === options.query) ?? records[0];
    const dims = records[0].values.length;
    for (const record of records) {
      if (record.values.length !== dims) {
        throw new Error(`dimension mismatch at ${record.id}`);
      }
    }
    const samples: number[] = [];
    let result = rank(queryRecord.values, records).slice(0, options.top);
    for (let i = 0; i < options.iters; i += 1) {
      const started = performance.now();
      result = rank(queryRecord.values, records).slice(0, options.top);
      samples.push(performance.now() - started);
    }
    const mean = samples.reduce((sum, value) => sum + value, 0) / samples.length;
    const p50 = percentile(samples, 50);
    const p95 = percentile(samples, 95);
    console.log(`vectors=${records.length} dims=${dims} iters=${options.iters} query=${queryRecord.id}`);
    console.log(`mean=${mean.toFixed(3)}ms p50=${p50.toFixed(3)}ms p95=${p95.toFixed(3)}ms`);
    for (const hit of result) {
      console.log(`${hit.id}\t${hit.score.toFixed(4)}`);
    }
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`vbench: ${message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  process.exitCode = main(process.argv.slice(2));
}
