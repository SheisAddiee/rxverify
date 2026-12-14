import Checker from "@/components/Checker";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";

function registerDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });
}

export default function Home() {
  const { meta } = getStore();
  const copied = registerDate(meta.fetchedAt);

  return (
    <div className="mx-auto flex min-h-dvh max-w-xl flex-col px-5">
      <header className="flex items-center gap-2 pt-6 pb-8">
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
          <rect width="28" height="28" rx="6" fill="#0b6e4f" />
          <path d="M11 6h6v5h5v6h-5v5h-6v-5H6v-6h5z" fill="#fff" />
        </svg>
        <span className="text-xl font-bold tracking-tight">RxVerify</span>
      </header>

      <main className="flex-1">
        <h1 className="text-[2.15rem] leading-[1.1] font-bold tracking-tight text-balance sm:text-[2.6rem]">
          Check a medicine before you take it.
        </h1>
        <p className="mt-4 max-w-[34rem] text-ink-soft">
          Take a photo of the pack. RxVerify reads the NAFDAC number, name, manufacturer and expiry date, then compares
          them with the NAFDAC register.
        </p>

        <div className="mt-8">
          <Checker registerCount={meta.count} />
        </div>
      </main>

      <footer className="mt-16 border-t border-rule py-6 text-sm text-ink-soft">
        <p>
          {meta.count > 0 ? (
            <>
              Checked against {meta.count.toLocaleString("en-NG")} products from the NAFDAC Greenbook
              {copied ? `, copied on ${copied}` : ""}. Registrations change, so a recent approval may be missing.
            </>
          ) : (
            <>The register data hasn&apos;t been loaded yet.</>
          )}
        </p>
        <p className="mt-3">
          A match means the details agree with the register. It doesn&apos;t prove a pack is genuine, because falsified
          packs can copy real details. Buy from licensed pharmacies and report suspected fakes to NAFDAC.
        </p>
        <p className="mt-3">RxVerify is an independent project and is not run by or affiliated with NAFDAC.</p>
      </footer>
    </div>
  );
}
