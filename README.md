# vbench-cli

Benchmark cosine scoring over a small JSON vector set and report p50/p95 latency.

## Quick start

Create a vector file with an `id` and numeric `values` per row:

```json
[
  {"id":"q","values":[1,0,0]},
  {"id":"a","values":[0.9,0.1,0]},
  {"id":"b","values":[0,1,0]},
  {"id":"c","values":[0.2,0.2,0.9]}
]
```

Run 200 scoring passes:

```sh
node --experimental-strip-types src/bench.ts vectors.json --iters 200
```

Sample output:

```text
vectors=4 dims=3 iters=200 query=q
mean=0.087ms p50=0.071ms p95=0.142ms
q       1.0000
a       0.9939
c       0.2179
b       0.0000
```

## How it works

The CLI loads the vector set, uses the record named by `--query` as the query
(default: first record), and calls the cosine ranker for each iteration. Each
iteration is timed with `performance.now()`. Latency samples are sorted and
reported with a nearest-rank percentile helper.

The scoring code validates dimensions at load time and returns sorted hits with
ties broken by id, so repeated runs are deterministic.

## Input format

A JSON array of objects:

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `id` | string | yes | unique lookup key |
| `values` | number[] | yes | finite numbers, shared dimension |

## Options

| Flag | Default | Meaning |
| --- | --- | --- |
| `--iters` | `200` | timed scoring passes |
| `--query` | first id | record used as the query vector |
| `--top` | `5` | hits printed after the run |

Exit codes: `0` on success, `2` for invalid arguments or malformed input.

## Development

```sh
npm test
npm run check
```

Tests use `node:test` and cover cosine edge cases, ranking order, percentile
selection, JSON validation, and argument parsing.

## Limitations

This is a single-process microbenchmark for small sets. It does not build an
index, cache norms, or model real embedding workloads. Results depend on the
host and Node version.

## License

MIT. See `LICENSE`.
