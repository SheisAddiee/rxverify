import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { nrnKey } from "./nrn";
import { productSimilarity } from "./match";
import type { Product, RegisterFile, RegisterMeta } from "./types";

export interface RegisterStore {
  meta: RegisterMeta;
  findByNrn(nrn: string): Product[];
  searchByName(name: string, limit?: number): Array<{ product: Product; score: number }>;
}

export function createStore(file: RegisterFile): RegisterStore {
  const byKey = new Map<string, Product[]>();
  for (const p of file.products) {
    const list = byKey.get(p.key);
    if (list) list.push(p);
    else byKey.set(p.key, [p]);
  }

  return {
    meta: file.meta,
    findByNrn(nrn) {
      const found = byKey.get(nrnKey(nrn)) ?? [];
      // Rare key collisions ("A4-1100" vs "A41-100"): prefer the exact spelling.
      const exact = found.filter((p) => p.nrn.toUpperCase() === nrn.toUpperCase());
      return exact.length ? exact : found;
    },
    searchByName(name, limit = 5) {
      const scored: Array<{ product: Product; score: number }> = [];
      for (const product of file.products) {
        const score = productSimilarity(name, product.name);
        if (score >= 0.8) scored.push({ product, score });
      }
      return scored.sort((a, b) => b.score - a.score).slice(0, limit);
    },
  };
}

const EMPTY: RegisterFile = {
  meta: { source: "none", fetchedAt: null, importedAt: null, count: 0 },
  products: [],
};

let cached: RegisterStore | null = null;

/** Loads data/greenbook.json once per server instance. */
export function getStore(): RegisterStore {
  if (cached) return cached;
  const file = path.join(process.cwd(), "data", "greenbook.json");
  const data: RegisterFile = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : EMPTY;
  cached = createStore(data);
  return cached;
}
