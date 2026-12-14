/** One product from the NAFDAC Greenbook, trimmed to what RxVerify needs. */
export interface Product {
  /** Registration number as written on the register, e.g. "B4-7079" */
  nrn: string;
  /** Lookup key: the NRN with everything except letters and digits removed */
  key: string;
  name: string;
  category: string | null;
  /** "Active" or "Inactive" on the register */
  status: string | null;
  applicant: string | null;
  manufacturer: string | null;
  manufacturerCountry: string | null;
  ingredients: string[];
  dosageForm: string | null;
  strength: string | null;
  packSize: string | null;
  /** Registration approval date, YYYY-MM-DD */
  approvedAt: string | null;
  /** Registration expiry date, YYYY-MM-DD (not the pack's expiry) */
  expiresAt: string | null;
  detailUrl: string | null;
}

export interface RegisterMeta {
  source: string;
  /** When the copy of the register was fetched (ISO timestamp), if known */
  fetchedAt: string | null;
  importedAt: string | null;
  count: number;
}

export interface RegisterFile {
  meta: RegisterMeta;
  products: Product[];
}

/** What we read off a pack (by photo or typed in). All optional except nrn for a check. */
export interface PackDetails {
  nrn?: string | null;
  productName?: string | null;
  manufacturer?: string | null;
  expiry?: string | null;
  batchNumber?: string | null;
}

export type CheckResult = "pass" | "warn" | "fail" | "skip";

export interface Check {
  id: "number" | "status" | "registration" | "name" | "manufacturer" | "expiry";
  label: string;
  result: CheckResult;
  detail: string;
}

export type VerdictStatus = "match" | "caution" | "danger" | "not_found" | "invalid";

export interface Verdict {
  status: VerdictStatus;
  headline: string;
  summary: string;
  checks: Check[];
  /** The register entry for the number on the pack, if any */
  record: Product | null;
  /** Register entries whose name matches the pack, when they differ from the number given */
  otherMatches: Product[];
  registerMeta: RegisterMeta;
}
