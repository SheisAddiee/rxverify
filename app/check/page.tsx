import type { Metadata } from "next";
import { PackScanner } from "@/components/check/PackScanner";
import { Footer } from "@/components/shared/Footer";
import { SubpageHeader } from "@/components/shared/SubpageHeader";

export const metadata: Metadata = { title: "Scan a pack | RxVerify" };
export const dynamic = "force-dynamic";

export default function CheckPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <SubpageHeader active="check" />
      <main className="flex-1 px-5 md:px-11 py-10 md:py-14">
        <div className="max-w-[720px] mx-auto space-y-6">
          <div>
            <div className="font-mono-code text-xs font-semibold text-[var(--brand)]">SCAN A PACK</div>
            <h1 className="mt-2 text-2xl md:text-3xl font-semibold tracking-tight m-0">
              Photograph the pack, then check it
            </h1>
            <p className="mt-3 text-base text-[var(--text-muted)] max-w-[60ch]">
              RxVerify reads the NAFDAC number, product name, manufacturer and expiry date. You confirm what it read,
              then it compares the pack with the register.
            </p>
          </div>
          <PackScanner />
        </div>
      </main>
      <Footer />
    </div>
  );
}
