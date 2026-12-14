import Link from "next/link";
import { getStore } from "@/lib/store";
import { NON_AFFILIATION_NOTICE, shortDate } from "@/lib/site";

export function Footer() {
  const { meta } = getStore();
  const copied = shortDate(meta.fetchedAt);

  return (
    <footer className="bg-[var(--surface)] border-t border-[var(--border)] text-[var(--text)] px-5 md:px-11 py-10">
      <div className="max-w-[1200px] mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-1.5 max-w-[70ch]">
          <p className="text-sm font-medium text-[var(--text)] m-0">
            RxVerify checks a pack&apos;s details against the register. It does not test the medicine itself, and a
            match doesn&apos;t prove a pack is genuine.
          </p>
          <p className="text-sm text-[var(--text-muted)] m-0">{NON_AFFILIATION_NOTICE}</p>
          <p className="font-mono-code text-xs text-[var(--text-muted)] m-0 pt-1">
            {meta.count > 0
              ? `register: ${meta.count.toLocaleString("en-NG")} products from the NAFDAC Greenbook${copied ? `, copied ${copied}` : ""}`
              : "register: not loaded"}
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-sm">
          <Link href="/" className="text-[var(--text)] hover:text-[var(--brand)] no-underline whitespace-nowrap py-2">
            Verify
          </Link>
          <Link
            href="/check"
            className="text-[var(--text)] hover:text-[var(--brand)] no-underline whitespace-nowrap py-2"
          >
            Scan a pack
          </Link>
          <Link
            href="/#how-it-works"
            className="text-[var(--text)] hover:text-[var(--brand)] no-underline whitespace-nowrap py-2"
          >
            How it works
          </Link>
        </nav>
      </div>
    </footer>
  );
}
