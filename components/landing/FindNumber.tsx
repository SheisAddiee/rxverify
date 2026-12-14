export function FindNumber() {
  return (
    <section id="find" className="py-16 md:py-24 px-5 md:px-11 bg-[var(--bg)] text-[var(--text)]">
      <div className="max-w-[1200px] mx-auto">
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 md:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* CSS-drawn medicine pack diagram */}
          <div className="lg:col-span-5 flex items-center justify-center bg-[#F1F5F3] border border-[var(--border)] rounded-xl p-6 md:p-8 min-h-[260px]">
            <div
              role="img"
              aria-label="Medicine carton showing NAFDAC Reg. No. A4-1234 printed near batch and expiry details"
              className="w-full max-w-[290px] bg-white border border-[#C6D4CE] rounded-lg p-5 shadow-sm"
            >
              <div className="flex items-center justify-between pb-3 border-b border-[#E7EEEC]">
                <div className="space-y-1.5">
                  <div className="h-2.5 w-28 bg-[#0E1B17] rounded-sm" />
                  <div className="h-2 w-20 bg-[#9EB0A9] rounded-sm" />
                </div>
                <div className="w-8 h-8 rounded bg-[var(--brand-soft)] border border-[#BBD8CC] flex items-center justify-center font-mono-code text-[10px] font-semibold text-[var(--brand)]">
                  Rx
                </div>
              </div>

              <div className="mt-4 space-y-2 text-[11px] font-mono-code text-[var(--text-muted)]">
                <div className="flex justify-between">
                  <span>BATCH NO.</span>
                  <span className="text-[var(--text)]">BN2604A</span>
                </div>
                <div className="flex justify-between">
                  <span>EXP. DATE</span>
                  <span className="text-[var(--text)]">03/2028</span>
                </div>
              </div>

              <div className="mt-4 border-2 border-dashed border-[var(--brand)] rounded-md bg-[var(--brand-soft)] px-3 py-2.5">
                <div className="font-mono-code text-[11px] text-[var(--brand)] font-medium">NAFDAC Reg. No.</div>
                <div className="font-mono-code text-lg font-semibold text-[var(--text)] tracking-wide mt-0.5">
                  A4-1234
                </div>
              </div>
            </div>
          </div>

          {/* Copy and two short tips */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-[var(--text)] text-balance">
                Where to find the number
              </h2>
              <p className="mt-3 text-base text-[var(--text-muted)] leading-relaxed max-w-[60ch]">
                Look on the outer carton or along the back edge of a blister strip for the printed registration code.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5">
                <h3 className="text-base font-semibold text-[var(--text)]">Near the batch and expiry date</h3>
                <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">
                  Manufacturers usually print the registration number beside the batch number, manufacturing date, and
                  expiry block.
                </p>
              </div>
              <div className="bg-[var(--bg)] border border-[var(--border)] rounded-xl p-5">
                <h3 className="text-base font-semibold text-[var(--text)]">Spaces and dashes don&apos;t matter</h3>
                <p className="mt-2 text-sm text-[var(--text-muted)] leading-relaxed">
                  Some packs print the number with spaces or without a hyphen. Type it as printed, or photograph the
                  pack and RxVerify reads it for you.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
