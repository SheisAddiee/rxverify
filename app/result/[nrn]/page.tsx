import type { Metadata } from "next";
import Link from "next/link";
import { randomUUID } from "node:crypto";
import { AlertTriangle, CheckCircle2, MinusCircle, ShieldAlert, XCircle, type LucideIcon } from "lucide-react";
import { AddDetails } from "@/components/result/AddDetails";
import { Receipt } from "@/components/result/Receipt";
import { Footer } from "@/components/shared/Footer";
import { SubpageHeader } from "@/components/shared/SubpageHeader";
import { formatIsoDate } from "@/lib/expiry";
import { NON_AFFILIATION_NOTICE, shortDate } from "@/lib/site";
import { getStore } from "@/lib/store";
import type { Check, CheckResult, Product, VerdictStatus } from "@/lib/types";
import { verifyPack } from "@/lib/verify";

export const dynamic = "force-dynamic";

type Params = Promise<{ nrn: string }>;
type Search = Promise<Record<string, string | string[] | undefined>>;

function one(v: string | string[] | undefined): string {
  return (Array.isArray(v) ? v[0] : v)?.slice(0, 200) ?? "";
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { nrn } = await params;
  return { title: `${decodeURIComponent(nrn).toUpperCase()} | RxVerify` };
}

const TONE: Record<VerdictStatus, { label: string; Icon: LucideIcon; box: string; icon: string; receipt: string }> = {
  match: {
    label: "STATUS · MATCH",
    Icon: CheckCircle2,
    box: "bg-[var(--brand-soft)] border-[#BBD8CC] text-[var(--text)]",
    icon: "text-[var(--ok)]",
    receipt: "match",
  },
  caution: {
    label: "STATUS · CHECK THE WARNINGS",
    Icon: AlertTriangle,
    box: "bg-[var(--warning-bg)] border-[#EAD29B] text-[var(--warning-fg)]",
    icon: "text-[var(--warning-fg)]",
    receipt: "match_with_warnings",
  },
  danger: {
    label: "STATUS · DOESN'T MATCH",
    Icon: ShieldAlert,
    box: "bg-[var(--error-bg)] border-[#F2C2BE] text-[var(--error-fg)]",
    icon: "text-[var(--error-fg)]",
    receipt: "mismatch",
  },
  not_found: {
    label: "STATUS · NOT FOUND",
    Icon: XCircle,
    box: "bg-[var(--error-bg)] border-[#F2C2BE] text-[var(--error-fg)]",
    icon: "text-[var(--error-fg)]",
    receipt: "not_found",
  },
  invalid: {
    label: "STATUS · NUMBER NEEDED",
    Icon: AlertTriangle,
    box: "bg-[var(--warning-bg)] border-[#EAD29B] text-[var(--warning-fg)]",
    icon: "text-[var(--warning-fg)]",
    receipt: "invalid_number",
  },
};

const MARK: Record<CheckResult, { Icon: LucideIcon; color: string; label: string }> = {
  pass: { Icon: CheckCircle2, color: "var(--ok)", label: "Matches" },
  warn: { Icon: AlertTriangle, color: "var(--warning-fg)", label: "Warning" },
  fail: { Icon: XCircle, color: "var(--error-fg)", label: "Problem" },
  skip: { Icon: MinusCircle, color: "#8A9A95", label: "Not compared" },
};

/** What the pack said and what the register says, for the checks that compare the two. */
function sides(check: Check, pack: { nrn: string; name: string; maker: string }, record: Product | null) {
  switch (check.id) {
    case "number":
      return [pack.nrn || null, record?.nrn ?? "Not listed"] as const;
    case "name":
      return [pack.name || null, record?.name ?? null] as const;
    case "manufacturer":
      return [pack.maker || null, record?.manufacturer ?? record?.applicant ?? null] as const;
    default:
      return null;
  }
}

function CheckRow({
  check,
  pack,
  record,
}: {
  check: Check;
  pack: { nrn: string; name: string; maker: string };
  record: Product | null;
}) {
  const mark = MARK[check.result];
  const pair = sides(check, pack, record);
  const showPair = pair && (check.result !== "skip" || pair[1]);
  const mono = check.id === "number";
  return (
    <li className="px-6 py-4 flex gap-4">
      <mark.Icon className="w-6 h-6 shrink-0 mt-0.5" style={{ color: mark.color }} aria-label={mark.label} />
      <div className="min-w-0 flex-1">
        <h3 className="text-base font-semibold m-0">{check.label}</h3>
        {showPair && (
          <dl className="mt-2 grid grid-cols-[5.5rem_1fr] gap-x-3 gap-y-1 text-sm m-0">
            <dt className="text-[var(--text-muted)]">On the pack</dt>
            <dd className={`m-0 break-words ${mono ? "font-mono-code tabular-nums" : ""}`}>{pair[0] ?? "Not given"}</dd>
            <dt className="text-[var(--text-muted)]">Register</dt>
            <dd className={`m-0 break-words font-medium ${mono ? "font-mono-code tabular-nums" : ""}`}>
              {pair[1] ?? "Not listed"}
            </dd>
          </dl>
        )}
        <p className="mt-2 mb-0 text-sm text-[var(--text-muted)]">{check.detail}</p>
      </div>
    </li>
  );
}

function RecordRow({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <div className="px-6 py-3.5 grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-2">
      <dt className="text-sm text-[var(--text-muted)]">{label}</dt>
      <dd className={`sm:col-span-2 text-sm text-[var(--text)] m-0 ${mono ? "font-mono-code tabular-nums" : ""}`}>
        {children}
      </dd>
    </div>
  );
}

function ProductRecord({ record }: { record: Product }) {
  const active = !record.status || record.status.toLowerCase() === "active";
  const lapsed = record.expiresAt ? new Date(`${record.expiresAt}T23:59:59Z`).getTime() < Date.now() : false;
  const formStrength = [record.dosageForm, record.strength].filter(Boolean).join(" · ");
  const maker = [record.manufacturer, record.manufacturerCountry ? titleCase(record.manufacturerCountry) : null]
    .filter(Boolean)
    .join(", ");
  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden">
      <div className="px-6 py-4 border-b border-[var(--border)] flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold m-0">Register entry</h2>
        <span className="font-mono-code text-xs text-[var(--text-muted)]">{record.nrn}</span>
      </div>
      <dl className="divide-y divide-[var(--border)] m-0">
        <RecordRow label="Product name">
          <span className="font-medium">{record.name}</span>
        </RecordRow>
        {formStrength && <RecordRow label="Form & strength">{formStrength}</RecordRow>}
        {record.ingredients.length > 0 && (
          <RecordRow label="Active ingredients">{record.ingredients.join(", ")}</RecordRow>
        )}
        {record.packSize && <RecordRow label="Pack size">{record.packSize}</RecordRow>}
        <RecordRow label="Registration number" mono>
          <span className="font-semibold">{record.nrn}</span>
        </RecordRow>
        {record.applicant && <RecordRow label="Applicant (holder)">{record.applicant}</RecordRow>}
        {maker && <RecordRow label="Manufacturer & country">{maker}</RecordRow>}
        {record.approvedAt && (
          <RecordRow label="Approved" mono>
            {formatIsoDate(record.approvedAt)}
          </RecordRow>
        )}
        {record.expiresAt && (
          <RecordRow label="Valid until">
            <span className="flex flex-wrap items-center gap-3">
              <span className="font-mono-code tabular-nums">{formatIsoDate(record.expiresAt)}</span>
              <span
                className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold ${
                  active && !lapsed
                    ? "bg-[var(--brand-soft)] text-[var(--brand)]"
                    : "bg-[var(--warning-bg)] text-[var(--warning-fg)]"
                }`}
              >
                {!active ? (record.status ?? "Inactive") : lapsed ? "Lapsed" : "Active"}
              </span>
            </span>
          </RecordRow>
        )}
      </dl>
      {record.detailUrl?.startsWith("https://greenbook.nafdac.gov.ng") && (
        <div className="px-6 py-4 border-t border-[var(--border)]">
          <a
            href={record.detailUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-medium text-[var(--brand)] hover:text-[var(--brand-hover)]"
          >
            See this entry on the NAFDAC Greenbook
          </a>
        </div>
      )}
    </div>
  );
}

function titleCase(s: string) {
  return s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
}

export default async function ResultPage({ params, searchParams }: { params: Params; searchParams: Search }) {
  const { nrn: rawNrn } = await params;
  const q = await searchParams;
  const nrn = decodeURIComponent(rawNrn).toUpperCase().slice(0, 30);
  const pack = { nrn, name: one(q.name), maker: one(q.maker), exp: one(q.exp), batch: one(q.batch) };

  const store = getStore();
  const loaded = store.meta.count > 0;
  const verdict = loaded
    ? verifyPack(
        { nrn: pack.nrn, productName: pack.name, manufacturer: pack.maker, expiry: pack.exp, batchNumber: pack.batch },
        store,
      )
    : null;

  const checkedAt = new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
  const checkId = `RXV-${randomUUID().slice(0, 8).toUpperCase()}`;
  const numberOnly = !pack.name && !pack.maker && !pack.exp;

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubpageHeader />

      <main className="flex-1 px-5 md:px-11 py-10 md:py-14">
        <div className="max-w-[1100px] mx-auto">
          {!verdict ? (
            <div className="bg-[var(--error-bg)] border border-[#F2C2BE] text-[var(--error-fg)] rounded-2xl p-8 space-y-3">
              <div className="flex items-center gap-3">
                <XCircle className="w-7 h-7 shrink-0" aria-hidden="true" />
                <h1 className="text-2xl font-semibold m-0">The check couldn&apos;t run</h1>
              </div>
              <p className="text-base m-0">
                The NAFDAC register data isn&apos;t loaded on this server yet. Run the import step in the README.
              </p>
            </div>
          ) : (
            <div className="space-y-8">
              {(() => {
                const tone = TONE[verdict.status];
                return (
                  <section className={`rounded-2xl p-6 md:p-8 border ${tone.box}`}>
                    <div className="flex items-start gap-4">
                      <tone.Icon className={`w-9 h-9 shrink-0 mt-0.5 ${tone.icon}`} aria-hidden="true" />
                      <div className="space-y-2">
                        <div className="font-mono-code text-xs font-semibold tracking-wider">{tone.label}</div>
                        <h1 className="text-2xl md:text-3xl font-semibold tracking-tight m-0">{verdict.headline}</h1>
                        <p className="text-sm md:text-base m-0 max-w-[65ch] opacity-90">{verdict.summary}</p>
                      </div>
                    </div>
                  </section>
                );
              })()}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-6">
                  {verdict.checks.length > 0 && (
                    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden">
                      <div className="px-6 py-4 border-b border-[var(--border)]">
                        <h2 className="text-lg font-semibold m-0">Pack compared with the register</h2>
                      </div>
                      <ul className="divide-y divide-[var(--border)] m-0 p-0 list-none">
                        {verdict.checks.map((c) => (
                          <CheckRow key={c.id} check={c} pack={pack} record={verdict.record} />
                        ))}
                      </ul>
                    </div>
                  )}

                  {verdict.otherMatches.length > 0 && (
                    <section className="bg-[var(--error-bg)] border border-[#F2C2BE] rounded-2xl p-6 space-y-3">
                      <h2 className="text-base font-semibold text-[var(--error-fg)] m-0">
                        A product with this name is registered under another number
                      </h2>
                      <ul className="list-disc space-y-1.5 text-sm m-0 pl-5">
                        {verdict.otherMatches.map((p) => (
                          <li key={`${p.nrn}-${p.name}`}>
                            <span className="font-mono-code font-semibold">{p.nrn}</span> {p.name}
                            {p.manufacturer ? `, ${p.manufacturer}` : ""}
                          </li>
                        ))}
                      </ul>
                      <p className="text-sm m-0">
                        If the number on your pack isn&apos;t one of these, treat the pack as suspect.
                      </p>
                    </section>
                  )}

                  {verdict.status === "not_found" && (
                    <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 space-y-3">
                      <h2 className="text-base font-semibold m-0">Possible reasons</h2>
                      <ul className="list-disc text-sm text-[var(--text-muted)] space-y-1.5 pl-5 m-0">
                        <li>A character was misread or mistyped (check O and 0, I and 1).</li>
                        <li>The product was registered after our copy of the register was made.</li>
                        <li>The pack carries a made-up registration number.</li>
                      </ul>
                      <div className="flex flex-wrap gap-3 pt-2">
                        <Link
                          href="/"
                          className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold no-underline"
                        >
                          Check the number again
                        </Link>
                        <Link
                          href="/check"
                          className="inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-xl bg-white border border-[var(--border)] text-[var(--text)] text-sm font-semibold no-underline hover:bg-[#F1F5F3]"
                        >
                          Scan the pack instead
                        </Link>
                      </div>
                    </section>
                  )}

                  {verdict.record && <ProductRecord record={verdict.record} />}

                  {verdict.record && (
                    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 space-y-4">
                      <div className="flex items-center gap-2.5">
                        <ShieldAlert className="w-5 h-5 text-[var(--brand)]" aria-hidden="true" />
                        <h2 className="text-lg font-semibold m-0">Before you use it</h2>
                      </div>
                      <ul className="list-disc space-y-2.5 text-sm text-[var(--text-muted)] pl-5 m-0">
                        <li>Check that the name, form and strength on your pack match the register entry exactly.</li>
                        <li>
                          Look at the seal, hologram and the batch and expiry printing for smudges or signs of
                          tampering.
                        </li>
                        <li>
                          Buy from a licensed pharmacy. If something looks wrong, show the pack to a pharmacist and
                          report it to NAFDAC.
                        </li>
                      </ul>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-6">
                  <Receipt
                    data={{
                      checkId,
                      query: verdict.record?.nrn ?? nrn,
                      checkedAt,
                      result: TONE[verdict.status].receipt,
                      registerEntry: verdict.record ? verdict.record.name : "none",
                      source: "NAFDAC Greenbook (Apify)",
                      copied: shortDate(verdict.registerMeta.fetchedAt) ?? "unknown",
                    }}
                  />
                  {verdict.record && (
                    <AddDetails
                      nrn={verdict.record.nrn}
                      productName={pack.name}
                      manufacturer={pack.maker}
                      expiry={pack.exp}
                      batchNumber={pack.batch}
                      numberOnly={numberOnly}
                    />
                  )}
                  <p className="text-xs text-[var(--text-muted)] m-0 px-1">{NON_AFFILIATION_NOTICE}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
