export type Vector = number[];

export interface VectorRecord {
  id: string;
  values: Vector;
}

export interface Score {
  id: string;
  score: number;
}

export function dot(a: Vector, b: Vector): number {
  if (a.length !== b.length) {
    throw new Error(`dimension mismatch: ${a.length} vs ${b.length}`);
  }
  let total = 0;
  for (let i = 0; i < a.length; i += 1) {
    total += a[i] * b[i];
  }
  return total;
}

export function norm(a: Vector): number {
  return Math.sqrt(dot(a, a));
}

export function cosine(a: Vector, b: Vector): number {
  const denom = norm(a) * norm(b);
  if (denom === 0) {
    return 0;
  }
  return dot(a, b) / denom;
}

export function rank(query: Vector, records: VectorRecord[]): Score[] {
  return records
    .map((record) => ({ id: record.id, score: cosine(query, record.values) }))
    .sort((left, right) => right.score - left.score || left.id.localeCompare(right.id));
}

export function percentile(values: number[], p: number): number {
  if (values.length === 0) {
    return 0;
  }
  const sorted = [...values].sort((a, b) => a - b);
  const index = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(sorted.length - 1, index))];
}

export function parseVectors(raw: unknown): VectorRecord[] {
  if (!Array.isArray(raw)) {
    throw new Error('vectors must be an array');
  }
  return raw.map((entry, index) => {
    if (typeof entry !== 'object' || entry === null) {
      throw new Error(`entry ${index} must be an object`);
    }
    const record = entry as Record<string, unknown>;
    if (typeof record.id !== 'string' || record.id.length === 0) {
      throw new Error(`entry ${index} needs id`);
    }
    if (!Array.isArray(record.values)) {
      throw new Error(`entry ${index} needs values`);
    }
    const values = record.values.map((value, pos) => {
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new Error(`entry ${index} value ${pos} must be finite`);
      }
      return value;
    });
    return { id: record.id, values };
  });
}
