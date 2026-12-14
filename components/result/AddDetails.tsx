"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { resultHref } from "@/lib/site";

interface Props {
  nrn: string;
  productName: string;
  manufacturer: string;
  expiry: string;
  batchNumber: string;
  /** True when no pack details beyond the number were given */
  numberOnly: boolean;
}

/** Lets someone who only typed the number add the pack's other details and re-run the check. */
export function AddDetails(props: Props) {
  const router = useRouter();
  const [productName, setProductName] = useState(props.productName);
  const [manufacturer, setManufacturer] = useState(props.manufacturer);
  const [expiry, setExpiry] = useState(props.expiry);
  const [busy, setBusy] = useState(false);

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    router.push(resultHref({ nrn: props.nrn, productName, manufacturer, expiry, batchNumber: props.batchNumber }));
  }

  const input =
    "mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 py-2.5 text-sm text-[var(--text)] focus:border-[var(--brand)] focus:bg-white focus:outline-none";

  return (
    <form onSubmit={onSubmit} className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 space-y-4">
      <div>
        <h2 className="text-lg font-semibold m-0">
          {props.numberOnly ? "Compare the pack's details" : "Edit the pack's details"}
        </h2>
        <p className="text-sm text-[var(--text-muted)] mt-1 mb-0">
          {props.numberOnly
            ? "Copy the name, manufacturer and expiry date from the pack to check that this number belongs to it."
            : "Fix anything that doesn't match what's printed on the pack, then check again."}
        </p>
      </div>
      <label className="block">
        <span className="text-sm font-semibold">Product name</span>
        <input className={input} value={productName} onChange={(e) => setProductName(e.target.value)} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold">Manufacturer</span>
        <input className={input} value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} />
      </label>
      <label className="block">
        <span className="text-sm font-semibold">Expiry date</span>
        <input
          className={`${input} font-mono-code uppercase`}
          placeholder="12/2027"
          value={expiry}
          onChange={(e) => setExpiry(e.target.value)}
        />
      </label>
      <button
        type="submit"
        disabled={busy}
        className="w-full inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold border-0 cursor-pointer disabled:opacity-60 transition-colors"
      >
        {busy ? "Checking…" : "Check again with these details"}
      </button>
    </form>
  );
}
