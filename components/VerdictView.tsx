import { formatIsoDate } from "@/lib/expiry";
import type { Check, CheckResult, Product, Verdict, VerdictStatus } from "@/lib/types";

interface PackFields {
  nrn: string;
  productName: string;
  manufacturer: string;
  expiry: string;
  batchNumber: string;
}

const TONE: Record<VerdictStatus, { band: string; text: string; word: string }> = {
  match: { band: "bg-pharm", text: "text-white", word: "Match" },
  caution: { band: "bg-amber-wash", text: "text-amber", word: "Caution" },
  danger: { band: "bg-danger", text: "text-white", word: "Warning" },
  not_found: { band: "bg-danger", text: "text-white", word: "Not found" },
  invalid: { band: "bg-amber-wash", text: "text-amber", word: "Missing details" },
};

const MARK: Record<CheckResult, { label: string; color: string; path: string }> = {
  pass: { label: "Matches", color: "#0b6e4f", path: "M7 12.5l3.2 3.2L17 9" },
  warn: { label: "Warning", color: "#8a5300", path: "M12 7.5v6M12 16.5v.5" },
  fail: { label: "Problem", color: "#a8231b", path: "M8.5 8.5l7 7M15.5 8.5l-7 7" },
  skip: { label: "Not checked", color: "#7d918a", path: "M8 12h8" },
};

function Mark({ result }: { result: CheckResult }) {
  const m = MARK[result];
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" className="shrink-0" role="img" aria-label={m.label}>
      <circle cx="12" cy="12" r="10.5" fill="none" stroke={m.color} strokeWidth="1.8" />
      <path d={m.path} fill="none" stroke={m.color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** What the pack said and what the register says, for the checks that compare the two. */
function sides(check: Check, pack: PackFields, record: Product | null): [string | null, string | null] | null {
  switch (check.id) {
    case "number":
      return [pack.nrn || null, record?.nrn ?? "Not listed"];
    case "name":
      return [pack.productName || null, record?.name ?? null];
    case "manufacturer":
      return [pack.manufacturer || null, record?.manufacturer ?? record?.applicant ?? null];
    default:
      return null;
  }
}

function Row({ check, pack, record }: { check: Check; pack: PackFields; record: Product | null }) {
  const pair = sides(check, pack, record);
  return (
    <li className="flex gap-3 border-t border-rule py-4 first:border-t-0">
      <Mark result={check.result} />
      <div className="min-w-0 flex-1">
        <p className="font-bold">{check.label}</p>
        {pair && (check.result !== "skip" || pair[1]) && (
          <dl className="mt-1.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-sm">
            <dt className="text-ink-soft">Pack</dt>
            <dd className={`break-words ${check.id === "number" ? "nrn" : ""}`}>{pair[0] ?? "Not given"}</dd>
            <dt className="text-ink-soft">Register</dt>
            <dd className={`break-words ${check.id === "number" ? "nrn" : ""}`}>{pair[1] ?? "Not listed"}</dd>
          </dl>
        )}
        <p className="mt-1.5 text-sm text-ink-soft">{check.detail}</p>
      </div>
    </li>
  );
}

function RecordDetails({ record }: { record: Product }) {
  const rows: Array<[string, string | null]> = [
    ["Product", record.name],
    ["Manufacturer", record.manufacturer],
    [
      "Applicant",
      record.applicant && record.applicant.toLowerCase() !== record.manufacturer?.toLowerCase()
        ? record.applicant
        : null,
    ],
    ["Active ingredients", record.ingredients.join(", ") || null],
    ["Strength", record.strength],
    ["Form", record.dosageForm],
    ["Pack size", record.packSize],
    ["Made in", record.manufacturerCountry ? titleCase(record.manufacturerCountry) : null],
    [
      "Registered",
      record.approvedAt && record.expiresAt
        ? `${formatIsoDate(record.approvedAt)} to ${formatIsoDate(record.expiresAt)}`
        : record.approvedAt
          ? formatIsoDate(record.approvedAt)
          : null,
    ],
  ];
  const shown = rows.filter((r): r is [string, string] => !!r[1]);
  if (!shown.length) return null;
  return (
    <section className="mt-6">
      <h3 className="font-bold">On the register for {record.nrn}</h3>
      <p className="text-sm text-ink-soft">Compare these with the pack and the leaflet inside.</p>
      <dl className="mt-3 divide-y divide-rule rounded-lg border border-rule bg-slip">
        {shown.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[9rem_1fr] gap-3 px-4 py-2.5 text-sm">
            <dt className="text-ink-soft">{k}</dt>
            <dd className="break-words">{v}</dd>
          </div>
        ))}
      </dl>
      {record.detailUrl?.startsWith("https://greenbook.nafdac.gov.ng") && (
        <a
          href={record.detailUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block font-bold text-pharm underline underline-offset-4"
        >
          See this entry on the NAFDAC Greenbook
        </a>
      )}
    </section>
  );
}

function titleCase(s: string) {
  return s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export default function VerdictView({ verdict, pack }: { verdict: Verdict; pack: PackFields }) {
  const tone = TONE[verdict.status];
  return (
    <article className="stamp-in" aria-live="polite">
      <div className="overflow-hidden rounded-xl border border-rule bg-slip shadow-[0_1px_0_#c8d5cf]">
        <div className={`${tone.band} ${tone.text} px-5 pt-4 pb-5`}>
          <p className="text-sm font-bold opacity-90">{tone.word}</p>
          <h2 className="mt-0.5 text-2xl leading-tight font-bold">{verdict.headline}</h2>
        </div>
        <div className="perforated">
          <p className="px-5 pt-3 text-[1.0625rem]">{verdict.summary}</p>
          {verdict.checks.length > 0 && (
            <ul className="mt-2 px-5 pb-2">
              {verdict.checks.map((c) => (
                <Row key={c.id} check={c} pack={pack} record={verdict.record} />
              ))}
            </ul>
          )}
        </div>
      </div>

      {verdict.otherMatches.length > 0 && (
        <section className="mt-6 rounded-lg border-2 border-danger/40 bg-danger-wash p-4">
          <h3 className="font-bold text-danger">A product with this name is registered under another number</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {verdict.otherMatches.map((p) => (
              <li key={`${p.nrn}-${p.name}`}>
                <span className="nrn font-bold">{p.nrn}</span> {p.name}
                {p.manufacturer ? `, ${p.manufacturer}` : ""}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-sm">If the pack shows a different number from these, treat it as suspect.</p>
        </section>
      )}

      {verdict.record && <RecordDetails record={verdict.record} />}
    </article>
  );
}
