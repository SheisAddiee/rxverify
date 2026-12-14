/**
 * NAFDAC registration numbers (NRNs) look like "A4-1234", "B4-7079", "04-5678" or "A11-100025".
 * On packs they appear with stray spaces, odd dashes or a prefix such as "NAFDAC REG. NO:".
 */

/** Letters and digits only, upper case. "a4 – 1234" -> "A41234" */
export function nrnKey(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

const NRN_PATTERN = /([A-Z]{0,2}\d{1,2})\s*[-–—_.\/\s]\s*(\d{3,7})/;

/**
 * Tidy a typed or OCR'd number into register form ("A4-1234").
 * Returns null when nothing that looks like an NRN is present.
 */
export function cleanNrn(input: string | null | undefined): string | null {
  if (!input) return null;
  let text = input.toUpperCase();
  // Drop common label text so it isn't mistaken for the letter prefix.
  text = text.replace(/NAFDAC|REG(ISTRATION)?\.?|NO\.?|NRN|NUMBER|[:#]/g, " ").trim();

  const m = text.match(NRN_PATTERN);
  if (m) return `${m[1]}-${m[2]}`;

  // Written without a separator, e.g. "A41234": keep as typed, lookup goes by key.
  const compact = nrnKey(text);
  if (/^[A-Z]{0,2}\d{4,9}$/.test(compact)) return compact;
  return null;
}
