"use client";

import { motion } from "motion/react";

const STEPS = [
  {
    label: "01 · READ",
    title: "Read the pack",
    body: "Take a photo and RxVerify reads the NAFDAC number, product name, manufacturer and expiry date. You check each field and fix anything it misread.",
  },
  {
    label: "02 · LOOK UP",
    title: "Find the number",
    body: "The number is looked up in a copy of the NAFDAC Greenbook, the agency's public list of registered drugs.",
  },
  {
    label: "03 · COMPARE",
    title: "Compare the details",
    body: "The pack's name and manufacturer are compared with the register entry for that number, and the pack's expiry date is checked.",
  },
  {
    label: "04 · RECEIPT",
    title: "Show the result",
    body: "You see each check side by side with the register, plus a timestamped receipt you can copy or share.",
  },
] as const;

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-16 md:py-24 px-5 md:px-11 bg-[var(--bg)] text-[var(--text)]">
      <div className="max-w-[1200px] mx-auto">
        <div className="max-w-[60ch] mb-10 md:mb-12">
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-[var(--text)] text-balance">
            How a check works
          </h2>
          <p className="mt-3 text-base text-[var(--text-muted)] leading-relaxed">
            A valid number isn&apos;t enough, because fake packs often copy a real product&apos;s number. RxVerify also
            checks that the number belongs to the product on the pack.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((step, index) => (
            <motion.article
              key={step.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="font-mono-code text-xs font-medium text-[var(--brand)] tracking-wide">{step.label}</div>
                <h3 className="mt-3 text-lg font-semibold text-[var(--text)]">{step.title}</h3>
                <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">{step.body}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
