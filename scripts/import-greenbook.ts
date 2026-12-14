/**
 * Turns an Apify "Nigeria NAFDAC Greenbook Registered Products" export into data/greenbook.json.
 *
 *   npm run import:greenbook -- data/raw/dataset.json
 *   npm run import:greenbook -- data/raw/dataset.csv
 *
 * Accepts JSON (array), JSONL, or CSV (Apify flattens nested fields to "manufacturer/name" etc.).
 * Column names are matched loosely, so exports from other scrapers usually work too.
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { parse } from "csv-parse/sync";
import { nrnKey } from "../lib/nrn";
import type { Product, RegisterFile } from "../lib/types";

type Row = Record<string, unknown>;

function loadRows(file: string): Row[] {
  const text = readFileSync(file, "utf8").replace(/^﻿/, "");
  const ext = path.extname(file).toLowerCase();
  if (ext === ".csv") return parse(text, { columns: true, skip_empty_lines: true, relax_column_count: true }) as Row[];
  if (ext === ".jsonl" || ext === ".ndjson") {
    return text
      .split("\n")
      .filter((l) => l.trim())
      .map((l) => JSON.parse(l));
  }
  const data = JSON.parse(text);
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.items)) return data.items;
  if (Array.isArray(data.products)) return data.products;
  throw new Error(`${file}: expected a JSON array of products`);
}

/** Read a value by trying several possible keys, including flattened "a/b" and "a.b" forms. */
function pick(row: Row, ...keys: string[]): unknown {
  const lower = new Map(Object.keys(row).map((k) => [k.toLowerCase().replace(/[\s_.\/-]/g, ""), k]));
  for (const key of keys) {
    // nested access, e.g. "manufacturer.name"
    const parts = key.split(".");
    let v: unknown = row;
    for (const p of parts) v = v && typeof v === "object" ? (v as Row)[p] : undefined;
    if (v !== undefined && v !== null && v !== "") return v;
    // flattened access, e.g. "manufacturer/name" or "Manufacturer Name"
    const real = lower.get(key.toLowerCase().replace(/[\s_.\/-]/g, ""));
    if (real && row[real] !== undefined && row[real] !== null && row[real] !== "") return row[real];
  }
  return null;
}

function str(v: unknown): string | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "object") return str((v as Row).name ?? null);
  const s = String(v).trim();
  return s.length ? s : null;
}

function date(v: unknown): string | null {
  const s = str(v);
  if (!s) return null;
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : null;
}

function ingredients(row: Row): string[] {
  const v = pick(row, "activeIngredients", "active_ingredients", "ingredients", "activeIngredient");
  if (Array.isArray(v)) return v.map(String).filter(Boolean);
  if (typeof v === "string")
    return v
      .split(/[;,|]/)
      .map((s) => s.trim())
      .filter(Boolean);
  // CSV flattening: activeIngredients/0, activeIngredients/1 ...
  return Object.keys(row)
    .filter((k) => /^activeingredients[\/.]\d+$/i.test(k))
    .map((k) => str(row[k]))
    .filter((s): s is string => !!s);
}

function toProduct(row: Row): Product | null {
  const nrn = str(
    pick(row, "registrationNumber", "nrn", "nafdacNumber", "nafdac_reg_no", "regNo", "registration_no", "NAFDAC No"),
  );
  const name = str(pick(row, "productName", "product_name", "name", "brandName", "product"));
  if (!nrn || !name) return null;
  return {
    nrn: nrn.toUpperCase().replace(/\s+/g, ""),
    key: nrnKey(nrn),
    name,
    category: str(pick(row, "category", "productCategory")),
    status: str(pick(row, "status", "registrationStatus")),
    applicant: str(pick(row, "applicant.name", "applicantName", "applicant")),
    manufacturer: str(pick(row, "manufacturer.name", "manufacturerName", "manufacturer")),
    manufacturerCountry: str(pick(row, "manufacturer.country", "manufacturerCountry", "country")),
    ingredients: ingredients(row),
    dosageForm: str(pick(row, "dosageForm", "dosage_form", "form")),
    strength: str(pick(row, "strength")),
    packSize: str(pick(row, "packSize", "pack_size")),
    approvedAt: date(pick(row, "approvedAt", "approvalDate", "approved_at", "dateApproved")),
    expiresAt: date(pick(row, "expiresAt", "expiryDate", "expires_at", "expiry_date")),
    detailUrl: str(pick(row, "detailUrl", "url")),
  };
}

/** Keep one entry per NRN + product name: active first, then the most recent approval. */
function dedupe(products: Product[]): Product[] {
  const best = new Map<string, Product>();
  for (const p of products) {
    const id = `${p.key}|${p.name.toUpperCase()}`;
    const cur = best.get(id);
    const better =
      !cur ||
      (cur.status !== "Active" && p.status === "Active") ||
      (cur.status === p.status && (p.approvedAt ?? "") > (cur.approvedAt ?? ""));
    if (better) best.set(id, p);
  }
  return [...best.values()].sort((a, b) => a.nrn.localeCompare(b.nrn));
}

function main() {
  const files = process.argv.slice(2);
  if (!files.length) {
    console.error("Usage: npm run import:greenbook -- <export.json|export.csv> [more files...]");
    process.exit(1);
  }

  const rows = files.flatMap(loadRows);
  let skipped = 0;
  let latestFetch: string | null = null;
  const products: Product[] = [];
  for (const row of rows) {
    const p = toProduct(row);
    if (!p) {
      skipped++;
      continue;
    }
    const fetched = str(pick(row, "fetchedAt", "scrapedAt"));
    if (fetched && (!latestFetch || fetched > latestFetch)) latestFetch = fetched;
    products.push(p);
  }

  const unique = dedupe(products);
  const out: RegisterFile = {
    meta: {
      source: "NAFDAC Greenbook (greenbook.nafdac.gov.ng), via Apify export",
      fetchedAt: latestFetch,
      importedAt: new Date().toISOString(),
      count: unique.length,
    },
    products: unique,
  };

  const target = process.env.GREENBOOK_OUT ?? path.join(process.cwd(), "data", "greenbook.json");
  mkdirSync(path.dirname(target), { recursive: true });
writeFileSync(target, JSON.stringify(out, null, 2) + "\n");


  const active = unique.filter((p) => p.status === "Active").length;
  console.log(`Read ${rows.length} rows, skipped ${skipped} without a number or name.`);
  console.log(`Wrote ${unique.length} products (${active} active) to data/greenbook.json`);
  if (!latestFetch) console.log("Note: no fetchedAt field found, so the app won't show how recent the data is.");
}

main();
