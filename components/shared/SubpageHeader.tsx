import Link from "next/link";

export function SubpageHeader({ active }: { active?: "check" }) {
  return (
    <header className="bg-[var(--surface)] border-b border-[var(--border)] px-5 md:px-11">
      <div className="max-w-[1200px] mx-auto h-16 flex items-center justify-between gap-6">
        <Link
          href="/"
          aria-label="RxVerify home"
          className="inline-flex items-center gap-2.5 no-underline text-[var(--text)] whitespace-nowrap shrink-0"
        >
          <svg viewBox="0 0 32 32" width="28" height="28" fill="none" aria-hidden="true">
            <rect x="2" y="2" width="28" height="28" rx="6" stroke="#0E1B17" strokeWidth="2" />
            <path
              d="M16 7.5L22.5 10.2V15.8C22.5 19.9 19.7 23.4 16 24.7C12.3 23.4 9.5 19.9 9.5 15.8V10.2L16 7.5Z"
              stroke="#0E1B17"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M13 16L15.1 18.1L19.2 14"
              stroke="#0B6B4E"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <circle cx="16" cy="7.5" r="2.6" fill="#0B6B4E" />
          </svg>
          <span className="font-mono-code text-lg font-medium tracking-tight">RxVerify</span>
        </Link>

        <nav aria-label="Primary" className="hidden sm:flex items-center gap-6 text-sm font-medium">
          <Link
            href="/"
            className="text-[var(--text-muted)] hover:text-[var(--text)] no-underline whitespace-nowrap py-2"
          >
            Verify
          </Link>
          <Link
            href="/check"
            aria-current={active === "check" ? "page" : undefined}
            className={`no-underline whitespace-nowrap py-2 ${
              active === "check"
                ? "text-[var(--brand)] font-semibold"
                : "text-[var(--text-muted)] hover:text-[var(--text)]"
            }`}
          >
            Scan a pack
          </Link>
          <Link
            href="/#how-it-works"
            className="text-[var(--text-muted)] hover:text-[var(--text)] no-underline whitespace-nowrap py-2"
          >
            How it works
          </Link>
        </nav>

        <Link
          href="/"
          className="inline-flex items-center justify-center px-4 py-2 min-h-[44px] rounded-lg bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium no-underline whitespace-nowrap shrink-0 transition-colors"
        >
          Check another
        </Link>
      </div>
    </header>
  );
}
