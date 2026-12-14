// All products in these tests are fictional fixtures (Z-prefixed numbers), not real register entries.
import { describe, it, expect, beforeAll } from "vitest";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { cleanNrn, nrnKey } from "@/lib/nrn";
import { parseExpiry, expiryEnd } from "@/lib/expiry";
import { productSimilarity, companySimilarity, MATCH, CLOSE } from "@/lib/match";
import { createStore, type RegisterStore } from "@/lib/store";
import { verifyPack } from "@/lib/verify";
import type { RegisterFile } from "@/lib/types";

const root = path.resolve(__dirname, "..");
const TODAY = new Date("2026-12-14T12:00:00Z");

function runImport(fixture: string): RegisterFile {
  const out = path.join(mkdtempSync(path.join(tmpdir(), "rxv-")), "greenbook.json");
  execFileSync(
    path.join(root, "node_modules/.bin/tsx"),
    [path.join(root, "scripts/import-greenbook.ts"), path.join(__dirname, "fixtures", fixture)],
    {
      cwd: root,
      env: { ...process.env, GREENBOOK_OUT: out },
    },
  );
  return JSON.parse(readFileSync(out, "utf8"));
}

describe("NAFDAC number cleaning", () => {
  it.each([
    ["A4-1234", "A4-1234"],
    ["a4 – 1234", "A4-1234"],
    ["NAFDAC REG. NO: B4-7079", "B4-7079"],
    ["NRN A11-100025", "A11-100025"],
    ["04-5678", "04-5678"],
    ["A4 1234", "A4-1234"],
    ["A41234", "A41234"],
  ])("%s -> %s", (input, expected) => {
    expect(cleanNrn(input)).toBe(expected);
  });

  it("rejects text with no number", () => {
    expect(cleanNrn("paracetamol")).toBeNull();
    expect(cleanNrn("")).toBeNull();
  });

  it("keys ignore separators", () => {
    expect(nrnKey("A4-1234")).toBe(nrnKey("a4 1234"));
  });
});

describe("expiry parsing", () => {
  it.each([
    ["EXP 12/2027", 2027, 12, null],
    ["12-27", 2027, 12, null],
    ["DEC 2027", 2027, 12, null],
    ["Dec-27", 2027, 12, null],
    ["2027-12", 2027, 12, null],
    ["31/12/2027", 2027, 12, 31],
    ["EXP: 05 JAN 2026", 2026, 1, 5],
  ])("%s", (input, year, month, day) => {
    expect(parseExpiry(input)).toEqual({ year, month, day });
  });

  it("month-only dates run to the end of the month", () => {
    expect(expiryEnd(parseExpiry("02/2028")!).toISOString().slice(0, 10)).toBe("2028-02-29");
  });

  it("rejects nonsense", () => {
    expect(parseExpiry("13/2027")).toBeNull();
    expect(parseExpiry("hello")).toBeNull();
  });
});

describe("name matching", () => {
  it("ignores dosage-form words and case", () => {
    expect(productSimilarity("Testamol 500mg Tabs", "TESTAMOL 500MG TABLETS")).toBeGreaterThanOrEqual(MATCH);
  });
  it("tolerates a small misread", () => {
    expect(productSimilarity("TESTAM0L", "TESTAMOL 500MG TABLETS")).toBeGreaterThanOrEqual(CLOSE);
  });
  it("tells different products apart", () => {
    expect(productSimilarity("Samploxin", "TESTAMOL 500MG TABLETS")).toBeLessThan(CLOSE);
  });
  it("matches company names with different suffixes", () => {
    expect(companySimilarity("Example Pharma Ltd", "Example Pharma Limited")).toBeGreaterThanOrEqual(MATCH);
    expect(companySimilarity("Other Drugs Co", "Example Pharma Limited")).toBeLessThan(CLOSE);
  });
});

describe("importer", () => {
  it("reads the Apify JSON format", () => {
    const file = runImport("apify-sample.json");
    expect(file.meta.count).toBe(3);
    expect(file.meta.fetchedAt).toBe("2026-12-02T09:30:00Z");
    const p = file.products.find((x) => x.nrn === "Z11-100003")!;
    expect(p.manufacturer).toBe("Placeholder Pharmaceuticals Pvt Ltd");
    expect(p.applicant).toBe("Placeholder Pharma Nig Ltd");
    expect(p.ingredients).toEqual(["Artemether", "Lumefantrine"]);
  });

  it("reads the Apify CSV format", () => {
    const file = runImport("apify-sample.csv");
    expect(file.meta.count).toBe(2);
    const p = file.products.find((x) => x.nrn === "Z11-100003")!;
    expect(p.manufacturer).toBe("Placeholder Pharmaceuticals Pvt Ltd");
    expect(p.ingredients).toEqual(["Artemether", "Lumefantrine"]);
  });
});

describe("verdicts", () => {
  let store: RegisterStore;
  beforeAll(() => {
    store = createStore(runImport("apify-sample.json"));
  });

  it("asks for a number when none is given", () => {
    expect(verifyPack({ productName: "Testamol" }, store, TODAY).status).toBe("invalid");
  });

  it("all details match", () => {
    const v = verifyPack(
      {
        nrn: "Z9 0001",
        productName: "Testamol 500mg Tablets",
        manufacturer: "Example Pharma Ltd",
        expiry: "EXP 06/2028",
      },
      store,
      TODAY,
    );
    expect(v.status).toBe("match");
    expect(v.headline).toBe("Matches the register");
  });

  it("number only is registered but not fully checked", () => {
    const v = verifyPack({ nrn: "Z9-0001" }, store, TODAY);
    expect(v.status).toBe("match");
    expect(v.headline).toBe("Number is registered");
  });

  it("flags a borrowed number", () => {
    const v = verifyPack({ nrn: "Z9-0001", productName: "Mockatem 80/480" }, store, TODAY);
    expect(v.status).toBe("danger");
    expect(v.headline).toBe("Number belongs to a different product");
    expect(v.otherMatches.map((p) => p.nrn)).toContain("Z11-100003");
  });

  it("flags an expired pack", () => {
    const v = verifyPack({ nrn: "Z9-0001", productName: "Testamol", expiry: "03/2025" }, store, TODAY);
    expect(v.status).toBe("danger");
    expect(v.headline).toBe("This pack has expired");
  });

  it("warns on inactive and lapsed registrations", () => {
    const v = verifyPack({ nrn: "Z9-0002", productName: "Samploxin 250mg" }, store, TODAY);
    expect(v.status).toBe("caution");
    expect(v.checks.find((c) => c.id === "status")?.result).toBe("warn");
    expect(v.checks.find((c) => c.id === "registration")?.result).toBe("warn");
  });

  it("unknown number, with the name registered elsewhere", () => {
    const v = verifyPack({ nrn: "Z9-9999", productName: "Mockatem 80/480 tablets" }, store, TODAY);
    expect(v.status).toBe("not_found");
    expect(v.otherMatches[0].nrn).toBe("Z11-100003");
  });

  it("unknown number, nothing similar", () => {
    const v = verifyPack({ nrn: "Z9-9999" }, store, TODAY);
    expect(v.status).toBe("not_found");
    expect(v.headline).toBe("Not found on the register");
  });

  it("manufacturer mismatch is a danger", () => {
    const v = verifyPack({ nrn: "Z9-0001", productName: "Testamol", manufacturer: "Unrelated Drugs Co" }, store, TODAY);
    expect(v.status).toBe("danger");
    expect(v.checks.find((c) => c.id === "manufacturer")?.result).toBe("fail");
  });
});
