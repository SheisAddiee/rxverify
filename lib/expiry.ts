/**
 * Pack expiry dates come in many shapes: "EXP 12/2027", "12-27", "DEC 2027", "2027-12", "31/12/2027".
 * Month-only dates mean the end of that month.
 */

export interface PackExpiry {
  year: number;
  month: number; // 1-12
  day: number | null;
}

const MONTHS: Record<string, number> = {
  JAN: 1,
  FEB: 2,
  MAR: 3,
  APR: 4,
  MAY: 5,
  JUN: 6,
  JUL: 7,
  AUG: 8,
  SEP: 9,
  SEPT: 9,
  OCT: 10,
  NOV: 11,
  DEC: 12,
};

function fullYear(y: number): number {
  return y < 100 ? 2000 + y : y;
}

function valid(e: PackExpiry): PackExpiry | null {
  if (e.month < 1 || e.month > 12) return null;
  if (e.year < 2000 || e.year > 2100) return null;
  if (e.day !== null && (e.day < 1 || e.day > 31)) return null;
  return e;
}

export function parseExpiry(input: string | null | undefined): PackExpiry | null {
  if (!input) return null;
  const text = input
    .toUpperCase()
    .replace(/EXP(IRY)?\.?|DATE|USE BY|BEST BEFORE|[:]/g, " ")
    .trim();

  // Month name: "DEC 2027", "DEC-27", "31 DEC 2027"
  const named = text.match(
    /(?:(\d{1,2})\s*[-\/ ]?\s*)?(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEPT?|OCT|NOV|DEC)[A-Z]*\.?\s*[-\/ ,]?\s*(\d{2,4})/,
  );
  if (named) {
    return valid({
      day: named[1] ? Number(named[1]) : null,
      month: MONTHS[named[2]],
      year: fullYear(Number(named[3])),
    });
  }

  // Year first: "2027-12" or "2027-12-31"
  const ymd = text.match(/(\d{4})\s*[-\/.]\s*(\d{1,2})(?:\s*[-\/.]\s*(\d{1,2}))?/);
  if (ymd) {
    return valid({ year: Number(ymd[1]), month: Number(ymd[2]), day: ymd[3] ? Number(ymd[3]) : null });
  }

  // Day first: "31/12/2027" (Nigerian packs use day/month order)
  const dmy = text.match(/(\d{1,2})\s*[-\/.]\s*(\d{1,2})\s*[-\/.]\s*(\d{2,4})/);
  if (dmy) {
    return valid({ day: Number(dmy[1]), month: Number(dmy[2]), year: fullYear(Number(dmy[3])) });
  }

  // Month/year: "12/2027" or "12-27"
  const my = text.match(/(\d{1,2})\s*[-\/.]\s*(\d{2,4})/);
  if (my) {
    return valid({ day: null, month: Number(my[1]), year: fullYear(Number(my[2])) });
  }
  return null;
}

/** Last moment the pack is in date, as a UTC date. */
export function expiryEnd(e: PackExpiry): Date {
  if (e.day !== null) return new Date(Date.UTC(e.year, e.month - 1, e.day, 23, 59, 59));
  return new Date(Date.UTC(e.year, e.month, 0, 23, 59, 59)); // day 0 of next month = last day of this month
}

export function formatExpiry(e: PackExpiry): string {
  const month = new Date(Date.UTC(e.year, e.month - 1, 1)).toLocaleString("en-GB", { month: "short", timeZone: "UTC" });
  return e.day !== null ? `${e.day} ${month} ${e.year}` : `${month} ${e.year}`;
}

/** "2029-01-09" -> "9 Jan 2029" */
export function formatIsoDate(iso: string): string {
  const d = new Date(`${iso}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}
