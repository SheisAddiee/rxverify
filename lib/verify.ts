import { cleanNrn } from "./nrn";
import { companySimilarity, productSimilarity, MATCH, CLOSE } from "./match";
import { parseExpiry, expiryEnd, formatExpiry, formatIsoDate } from "./expiry";
import type { RegisterStore } from "./store";
import type { Check, PackDetails, Product, Verdict, VerdictStatus } from "./types";

const DAY = 24 * 60 * 60 * 1000;

function has(v: string | null | undefined): v is string {
  return typeof v === "string" && v.trim().length > 0;
}

/** Pick the register entry that best fits the pack when one number maps to several entries. */
function bestRecord(records: Product[], pack: PackDetails): Product {
  if (records.length === 1 || !has(pack.productName)) {
    return records.find((r) => r.status === "Active") ?? records[0];
  }
  return [...records].sort(
    (a, b) => productSimilarity(pack.productName!, b.name) - productSimilarity(pack.productName!, a.name),
  )[0];
}

function nameCheck(pack: PackDetails, record: Product): Check {
  if (!has(pack.productName)) {
    return {
      id: "name",
      label: "Product name",
      result: "skip",
      detail: "Not compared, because no name was given. Check that the pack shows this name.",
    };
  }
  const score = productSimilarity(pack.productName, record.name);
  if (score >= MATCH) {
    return { id: "name", label: "Product name", result: "pass", detail: `Matches the register: ${record.name}.` };
  }
  if (score >= CLOSE) {
    return {
      id: "name",
      label: "Product name",
      result: "warn",
      detail: `Close but not the same. Pack says "${pack.productName}", register says "${record.name}". Check the spelling on the pack.`,
    };
  }
  return {
    id: "name",
    label: "Product name",
    result: "fail",
    detail: `This number belongs to "${record.name}", but the pack says "${pack.productName}".`,
  };
}

function manufacturerCheck(pack: PackDetails, record: Product): Check {
  const names = [record.manufacturer, record.applicant].filter(has);
  if (!has(pack.manufacturer)) {
    return {
      id: "manufacturer",
      label: "Manufacturer",
      result: "skip",
      detail: names.length
        ? "Not compared, because no manufacturer was given. Check that the pack shows this company."
        : "No manufacturer given, and the register entry lists none.",
    };
  }
  if (!names.length) {
    return {
      id: "manufacturer",
      label: "Manufacturer",
      result: "skip",
      detail: "The register entry has no manufacturer listed.",
    };
  }
  const score = Math.max(...names.map((n) => companySimilarity(pack.manufacturer!, n)));
  const registered = names.join(" / ");
  if (score >= MATCH) {
    return {
      id: "manufacturer",
      label: "Manufacturer",
      result: "pass",
      detail: `Matches the register: ${registered}.`,
    };
  }
  if (score >= CLOSE) {
    return {
      id: "manufacturer",
      label: "Manufacturer",
      result: "warn",
      detail: `Close but not the same. Pack says "${pack.manufacturer}", register says "${registered}".`,
    };
  }
  return {
    id: "manufacturer",
    label: "Manufacturer",
    result: "fail",
    detail: `The register lists "${registered}" for this number, but the pack says "${pack.manufacturer}".`,
  };
}

function expiryCheck(pack: PackDetails, today: Date): Check {
  if (!has(pack.expiry)) {
    return { id: "expiry", label: "Pack expiry date", result: "skip", detail: "No expiry date given." };
  }
  const parsed = parseExpiry(pack.expiry);
  if (!parsed) {
    return {
      id: "expiry",
      label: "Pack expiry date",
      result: "warn",
      detail: `Couldn't read "${pack.expiry}" as a date. Check it on the pack.`,
    };
  }
  const end = expiryEnd(parsed);
  const label = formatExpiry(parsed);
  if (end.getTime() < today.getTime()) {
    return { id: "expiry", label: "Pack expiry date", result: "fail", detail: `Expired (${label}). Do not use it.` };
  }
  if (end.getTime() - today.getTime() < 90 * DAY) {
    return { id: "expiry", label: "Pack expiry date", result: "warn", detail: `Expires soon (${label}).` };
  }
  return { id: "expiry", label: "Pack expiry date", result: "pass", detail: `In date until ${label}.` };
}

function statusCheck(record: Product): Check {
  if (!record.status || record.status.toLowerCase() === "active") {
    return { id: "status", label: "Register status", result: "pass", detail: "Listed as active on the register." };
  }
  return {
    id: "status",
    label: "Register status",
    result: "warn",
    detail: `Listed as "${record.status}" on the register, so it may no longer be approved for sale.`,
  };
}

function registrationCheck(record: Product, today: Date): Check {
  if (!record.expiresAt) {
    return {
      id: "registration",
      label: "Registration dates",
      result: "skip",
      detail: "The register entry has no expiry date.",
    };
  }
  const ends = new Date(`${record.expiresAt}T23:59:59Z`);
  if (ends.getTime() < today.getTime()) {
    return {
      id: "registration",
      label: "Registration dates",
      result: "warn",
      detail: `The registration ran out on ${formatIsoDate(record.expiresAt)}. It may have been renewed since our copy was made.`,
    };
  }
  return {
    id: "registration",
    label: "Registration dates",
    result: "pass",
    detail: `Registered until ${formatIsoDate(record.expiresAt)}.`,
  };
}

function overall(checks: Check[]): VerdictStatus {
  if (checks.some((c) => c.result === "fail")) return "danger";
  if (checks.some((c) => c.result === "warn")) return "caution";
  return "match";
}

export function verifyPack(pack: PackDetails, store: RegisterStore, today = new Date()): Verdict {
  const registerMeta = store.meta;
  const nrn = cleanNrn(pack.nrn);

  if (!nrn) {
    return {
      status: "invalid",
      headline: "We need the NAFDAC number",
      summary: 'Enter the number exactly as it appears on the pack, for example "A4-1234".',
      checks: [],
      record: null,
      otherMatches: [],
      registerMeta,
    };
  }

  const records = store.findByNrn(nrn);
  const sameName = has(pack.productName) ? store.searchByName(pack.productName) : [];

  if (!records.length) {
    const otherMatches = sameName.map((s) => s.product);
    const checks: Check[] = [
      {
        id: "number",
        label: "NAFDAC number",
        result: "fail",
        detail: `${nrn} is not in our copy of the register.`,
      },
    ];
    checks.push(expiryCheck(pack, today));
    return {
      status: "not_found",
      headline: otherMatches.length ? "Number not on the register" : "Not found on the register",
      summary: otherMatches.length
        ? `${nrn} isn't registered, but a product with this name is registered under a different number. That is a common sign of a falsified pack. Don't use it until a pharmacist has checked it.`
        : `${nrn} isn't in our copy of the register. Check that you typed it correctly. If it is correct, don't use the medicine until a pharmacist has checked it.`,
      checks,
      record: null,
      otherMatches,
      registerMeta,
    };
  }

  const record = bestRecord(records, pack);
  const checks: Check[] = [
    { id: "number", label: "NAFDAC number", result: "pass", detail: `${record.nrn} is on the register.` },
    statusCheck(record),
    registrationCheck(record, today),
    nameCheck(pack, record),
    manufacturerCheck(pack, record),
    expiryCheck(pack, today),
  ];

  const status = overall(checks);
  const nameFailed = checks.find((c) => c.id === "name")?.result === "fail";
  const expired = checks.find((c) => c.id === "expiry")?.result === "fail";
  // If the pack's name is registered under a different number, show that number.
  const otherMatches = nameFailed ? sameName.map((s) => s.product).filter((p) => p.key !== record.key) : [];

  let headline: string;
  let summary: string;
  if (nameFailed) {
    headline = "Number belongs to a different product";
    summary =
      "The number on this pack is registered to another medicine. Falsified packs often borrow a real product's number. Don't use it until a pharmacist has checked it.";
  } else if (expired) {
    headline = "This pack has expired";
    summary = "The register details look fine, but the pack is past its expiry date. Don't use it.";
  } else if (status === "danger") {
    headline = "Details don't match the register";
    summary =
      "Some details on the pack don't match the register entry for this number. Ask a pharmacist before using it.";
  } else if (status === "caution") {
    headline = "Mostly matches, with warnings";
    summary = "The number is registered, but check the warnings below before using it.";
  } else {
    const compared = checks.filter((c) => (c.id === "name" || c.id === "manufacturer") && c.result === "pass").length;
    headline = compared > 0 ? "Matches the register" : "Number is registered";
    summary =
      compared > 0
        ? "The number is registered and the pack's details match. Falsified packs can copy real details, so also buy from a licensed pharmacy and check the packaging."
        : "The number is registered. Add the product name to check that the number belongs to this product.";
  }

  return { status, headline, summary, checks, record, otherMatches, registerMeta };
}
