/**
 * Runs the Apify "Nigeria NAFDAC Greenbook Registered Products" actor (a-g-d/ng-nafdac),
 * saves the raw results to data/raw/, then imports them into data/greenbook.json.
 *
 *   APIFY_TOKEN=... npm run fetch:greenbook              # all drugs
 *   APIFY_TOKEN=... npm run fetch:greenbook -- --max 50  # small test run first (cheap)
 *   APIFY_TOKEN=... npm run fetch:greenbook -- --all-categories
 *
 * The actor charges per product record (about $1 per 1,000 at the time of writing),
 * so do a --max 50 run before the full one.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";

const ACTOR = "a-g-d~ng-nafdac";
const API = "https://api.apify.com/v2";

function arg(name: string): string | null {
  const i = process.argv.indexOf(name);
  return i >= 0 ? (process.argv[i + 1] ?? null) : null;
}

async function api<T>(url: string, token: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Apify ${res.status}: ${body.slice(0, 300)}`);
  }
  return res.json() as Promise<T>;
}

interface Run {
  id: string;
  status: string;
  defaultDatasetId: string;
  usageTotalUsd?: number;
}

async function main() {
  const token = process.env.APIFY_TOKEN;
  if (!token) {
    console.error("Set APIFY_TOKEN first (Apify Console > Settings > API & Integrations), e.g. in .env.local");
    process.exit(1);
  }

  const max = Number(arg("--max") ?? 20000);
  const input = {
    category: process.argv.includes("--all-categories") ? "" : "drugs",
    status: "",
    includeManufacturer: true,
    includeManufacturerCountry: true,
    maxItems: max,
  };

  console.log(`Starting ${ACTOR} for up to ${max} products (${input.category || "all categories"})...`);
  let { data: run } = await api<{ data: Run }>(`${API}/acts/${ACTOR}/runs`, token, {
    method: "POST",
    body: JSON.stringify(input),
  });

  const started = Date.now();
  while (["READY", "RUNNING"].includes(run.status)) {
    await new Promise((r) => setTimeout(r, 5000));
    ({ data: run } = await api<{ data: Run }>(`${API}/actor-runs/${run.id}`, token));
    process.stdout.write(`\r  ${run.status} after ${Math.round((Date.now() - started) / 1000)}s   `);
  }
  console.log();

  if (run.status !== "SUCCEEDED") {
    console.error(`Run ended as ${run.status}. See https://console.apify.com/actors/runs/${run.id}`);
    process.exit(1);
  }

  const items = await api<unknown[]>(`${API}/datasets/${run.defaultDatasetId}/items?format=json&clean=true`, token);
  const dir = path.join(process.cwd(), "data", "raw");
  mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `greenbook-${new Date().toISOString().slice(0, 10)}.json`);
  writeFileSync(file, JSON.stringify(items));
  console.log(`Saved ${items.length} records to ${path.relative(process.cwd(), file)}`);
  if (run.usageTotalUsd !== undefined) console.log(`Apify usage for this run: $${run.usageTotalUsd.toFixed(2)}`);

  execFileSync(process.execPath, [require.resolve("tsx/cli"), path.join(__dirname, "import-greenbook.ts"), file], {
    stdio: "inherit",
  });
}

main().catch((err) => {
  const msg = err instanceof Error ? err.message : String(err);
  console.error(
    msg === "fetch failed" ? "Couldn't reach api.apify.com. Check your internet connection and try again." : msg,
  );
  process.exit(1);
});
