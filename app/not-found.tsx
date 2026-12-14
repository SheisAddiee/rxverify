import Link from "next/link";
import { Footer } from "@/components/shared/Footer";
import { SubpageHeader } from "@/components/shared/SubpageHeader";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubpageHeader />
      <main className="flex-1 flex items-center justify-center px-5 py-16">
        <div className="max-w-md w-full bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-8 space-y-4">
          <div className="font-mono-code text-xs font-semibold text-[var(--text-muted)]">404 · PAGE NOT FOUND</div>
          <h1 className="text-2xl font-semibold tracking-tight m-0">This page doesn&apos;t exist</h1>
          <p className="text-sm text-[var(--text-muted)] m-0 leading-relaxed">
            Go back to check a NAFDAC number or scan a medicine pack.
          </p>
          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center px-5 py-2.5 min-h-[44px] rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-medium no-underline transition-colors"
            >
              Back to Verify
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
