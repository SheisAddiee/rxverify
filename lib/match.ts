/**
 * Fuzzy comparison of product and company names.
 * Packs and the register rarely spell things identically: "Aflotin 80/480 Tabs" vs
 * "AFLOTIN 80/480 TABLETS", "Ajanta Pharma Ltd" vs "Ajanta Pharma Limited".
 */

const PRODUCT_NOISE = new Set([
  "TABLET",
  "TABLETS",
  "TAB",
  "TABS",
  "CAPSULE",
  "CAPSULES",
  "CAP",
  "CAPS",
  "CAPLET",
  "CAPLETS",
  "SYRUP",
  "SUSPENSION",
  "SUSP",
  "SOLUTION",
  "INJECTION",
  "INJ",
  "CREAM",
  "OINTMENT",
  "GEL",
  "DROPS",
  "ELIXIR",
  "POWDER",
  "SACHET",
  "SACHETS",
  "FILM",
  "COATED",
  "FC",
  "ORAL",
  "FOR",
  "MG",
  "ML",
  "MCG",
  "G",
  "IU",
  "BP",
  "USP",
  "PH",
  "EUR",
  "AND",
  "THE",
  "OF",
  "WITH",
  "X",
]);

const COMPANY_NOISE = new Set([
  "LTD",
  "LIMITED",
  "PLC",
  "INC",
  "CO",
  "COMPANY",
  "CORP",
  "CORPORATION",
  "PVT",
  "PRIVATE",
  "NIG",
  "NIGERIA",
  "INDUSTRIES",
  "INDUSTRY",
  "LABORATORIES",
  "LABORATORY",
  "LABS",
  "LAB",
  "PHARMACEUTICAL",
  "PHARMACEUTICALS",
  "PHARMA",
  "AND",
  "THE",
  "OF",
  "GROUP",
  "INTERNATIONAL",
  "INTL",
  "HEALTHCARE",
  "MANUFACTURED",
  "BY",
  "MFD",
  "MARKETED",
]);

function tokens(text: string, noise: Set<string>): string[] {
  return (
    text
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, " ")
      .split(" ")
      // Drop filler words and strengths like "500", "500MG", "5ML".
      .filter((t) => t.length > 0 && !noise.has(t) && !/^\d+[A-Z]{0,3}$/.test(t))
  );
}

/** Classic edit distance. Strings here are short, so O(n*m) is fine. */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length];
}

function ratio(a: string, b: string): number {
  const longest = Math.max(a.length, b.length);
  return longest === 0 ? 1 : 1 - levenshtein(a, b) / longest;
}

/** Share of the pack's words that have a close partner on the register side. */
function tokenCoverage(packTokens: string[], registerTokens: string[]): number {
  if (!packTokens.length || !registerTokens.length) return 0;
  let hit = 0;
  for (const t of packTokens) {
    if (registerTokens.some((r) => r === t || (t.length >= 4 && ratio(t, r) >= 0.8))) hit++;
  }
  return hit / packTokens.length;
}

function similarity(a: string, b: string, noise: Set<string>): number {
  const ta = tokens(a, noise);
  const tb = tokens(b, noise);
  if (!ta.length || !tb.length) return 0;
  const joined = ratio(ta.join(""), tb.join(""));
  // Count coverage both ways and take the weaker side, so "PANADOL" vs "PANADOL EXTRA" is not a full match.
  const coverage = Math.min(tokenCoverage(ta, tb), tokenCoverage(tb, ta));
  // A brand name that matches exactly is the strongest signal even if the rest differs.
  const firstWord = ta[0] === tb[0] ? 0.85 : 0;
  return Math.max(joined, coverage, firstWord);
}

export function productSimilarity(pack: string, register: string): number {
  return similarity(pack, register, PRODUCT_NOISE);
}

export function companySimilarity(pack: string, register: string): number {
  return similarity(pack, register, COMPANY_NOISE);
}

export const MATCH = 0.8;
export const CLOSE = 0.55;
