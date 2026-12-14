export const NON_AFFILIATION_NOTICE = "RxVerify is an independent tool and is not affiliated with NAFDAC.";

/** "2026-12-14T12:58:37Z" -> "14 Dec 2026" */
export function shortDate(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" });
}

/** Build the result URL for a check, carrying any pack details so the result can be shared or reloaded. */
export function resultHref(details: {
  nrn: string;
  productName?: string | null;
  manufacturer?: string | null;
  expiry?: string | null;
  batchNumber?: string | null;
}): string {
  const params = new URLSearchParams();
  if (details.productName?.trim()) params.set("name", details.productName.trim());
  if (details.manufacturer?.trim()) params.set("maker", details.manufacturer.trim());
  if (details.expiry?.trim()) params.set("exp", details.expiry.trim());
  if (details.batchNumber?.trim()) params.set("batch", details.batchNumber.trim());
  const qs = params.toString();
  return `/result/${encodeURIComponent(details.nrn.trim().toUpperCase())}${qs ? `?${qs}` : ""}`;
}
