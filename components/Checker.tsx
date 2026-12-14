"use client";

import { useRef, useState } from "react";
import type { Verdict } from "@/lib/types";
import VerdictView from "./VerdictView";

interface Fields {
  nrn: string;
  productName: string;
  manufacturer: string;
  expiry: string;
  batchNumber: string;
}

const EMPTY: Fields = { nrn: "", productName: "", manufacturer: "", expiry: "", batchNumber: "" };

type Stage = "start" | "reading" | "review" | "checking" | "result";

/** Phone photos are often 5–12 MB. Shrink to about 1600px on the long side before upload. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    return blob ?? file;
  } catch {
    return file; // e.g. HEIC on browsers that can't decode it; the server accepts it as is
  }
}

export default function Checker({ registerCount }: { registerCount: number }) {
  const [stage, setStage] = useState<Stage>("start");
  const [fromPhoto, setFromPhoto] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [readNote, setReadNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  function reset() {
    if (preview) URL.revokeObjectURL(preview);
    setStage("start");
    setFromPhoto(false);
    setPreview(null);
    setFields(EMPTY);
    setReadNote(null);
    setError(null);
    setVerdict(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    setReadNote(null);
    setFromPhoto(true);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setStage("reading");

    try {
      const blob = await shrink(file);
      const body = new FormData();
      body.append("image", blob, blob === file ? file.name : "pack.jpg");
      const res = await fetch("/api/extract", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Couldn't read the photo.");

      setFields({
        nrn: data.nrn ?? "",
        productName: data.productName ?? "",
        manufacturer: data.manufacturer ?? "",
        expiry: data.expiry ?? "",
        batchNumber: data.batchNumber ?? "",
      });
      if (!data.readable) {
        setReadNote("The photo was hard to read. Fill in what you can see on the pack, or try another photo.");
      } else if (!data.nrn) {
        setReadNote("We couldn't find the NAFDAC number. Look for “NAFDAC Reg. No” on the pack and type it in.");
      } else {
        setReadNote(data.note ?? null);
      }
      setStage("review");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read the photo.");
      setStage("review");
    }
  }

  async function onCheck(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setStage("checking");
    try {
      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(fields),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "The check didn't go through.");
      setVerdict(data);
      setStage("result");
      requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "The check didn't go through.");
      setStage("review");
    }
  }

  function set<K extends keyof Fields>(key: K, value: string) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  if (registerCount === 0) {
    return (
      <p className="rounded-lg border border-rule bg-slip p-4">
        The NAFDAC register hasn&apos;t been loaded on this server yet, so checks can&apos;t run. Run the import step in
        the README.
      </p>
    );
  }

  return (
    <div ref={topRef} className="scroll-mt-6">
      {stage === "start" && (
        <div>
          <label className="viewfinder flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-xl border border-rule bg-slip px-6 py-10 text-center hover:bg-pharm-wash focus-within:outline-3 focus-within:outline-pharm">
            <span className="vf-b" />
            <svg
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0b6e4f"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M4 8h3l2-3h6l2 3h3v11H4z" strokeLinejoin="round" />
              <circle cx="12" cy="13" r="3.5" />
            </svg>
            <span className="mt-3 text-lg font-bold">Take or choose a photo of the pack</span>
            <span className="mt-1 text-sm text-ink-soft">Get the NAFDAC number and expiry date in the shot</span>
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              capture="environment"
              className="sr-only"
              onChange={(e) => onPhoto(e.target.files?.[0])}
            />
          </label>
          <button
            type="button"
            onClick={() => {
              setFromPhoto(false);
              setStage("review");
            }}
            className="mt-4 w-full rounded-lg px-4 py-3 font-bold text-pharm underline decoration-2 underline-offset-4 hover:text-pharm-deep"
          >
            Type the NAFDAC number instead
          </button>
        </div>
      )}

      {stage === "reading" && (
        <div className="flex items-center gap-4 rounded-xl border border-rule bg-slip p-4" role="status">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, nothing to optimise */}
          {preview && <img src={preview} alt="" className="h-20 w-20 rounded-md object-cover" />}
          <div>
            <p className="font-bold">Reading the pack…</p>
            <p className="text-sm text-ink-soft">This takes a few seconds.</p>
          </div>
        </div>
      )}

      {(stage === "review" || stage === "checking") && (
        <form onSubmit={onCheck} className="rounded-xl border border-rule bg-slip p-5">
          {fromPhoto && preview && (
            <div className="mb-5 flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, nothing to optimise */}
              <img src={preview} alt="Your photo of the pack" className="h-24 w-24 shrink-0 rounded-md object-cover" />
              <div>
                <p className="font-bold">Check what we read</p>
                <p className="text-sm text-ink-soft">
                  Compare each field with the pack and fix anything that&apos;s wrong.
                </p>
              </div>
            </div>
          )}
          {!fromPhoto && (
            <p className="mb-5 text-ink-soft">
              Copy the details from the pack. Only the NAFDAC number is required, but adding the name lets us check the
              number belongs to this product.
            </p>
          )}

          {readNote && <p className="mb-4 rounded-md bg-amber-wash px-3 py-2 text-sm text-amber">{readNote}</p>}
          {error && (
            <p className="mb-4 rounded-md bg-danger-wash px-3 py-2 text-sm text-danger" role="alert">
              {error}
            </p>
          )}

          <div className="space-y-4">
            <Field
              label="NAFDAC number"
              hint='For example "A4-1234"'
              value={fields.nrn}
              onChange={(v) => set("nrn", v)}
              required
              mono
              autoCapitalize="characters"
            />
            <Field
              label="Product name"
              hint="As printed, with strength"
              value={fields.productName}
              onChange={(v) => set("productName", v)}
            />
            <Field label="Manufacturer" value={fields.manufacturer} onChange={(v) => set("manufacturer", v)} />
            <div className="grid grid-cols-2 gap-4">
              <Field
                label="Expiry date"
                placeholder="12/2027"
                value={fields.expiry}
                onChange={(v) => set("expiry", v)}
              />
              <Field label="Batch number" value={fields.batchNumber} onChange={(v) => set("batchNumber", v)} mono />
            </div>
          </div>

          <button
            type="submit"
            disabled={stage === "checking"}
            className="mt-6 w-full rounded-lg bg-pharm px-4 py-3.5 text-lg font-bold text-white hover:bg-pharm-deep disabled:opacity-60"
          >
            {stage === "checking" ? "Checking…" : "Check against the register"}
          </button>
          <button
            type="button"
            onClick={reset}
            className="mt-2 w-full px-4 py-2 text-ink-soft underline underline-offset-4"
          >
            Start again
          </button>
        </form>
      )}

      {stage === "result" && verdict && (
        <>
          <VerdictView verdict={verdict} pack={fields} />
          <button
            type="button"
            onClick={reset}
            className="mt-6 w-full rounded-lg border-2 border-pharm px-4 py-3 font-bold text-pharm hover:bg-pharm-wash"
          >
            Check another pack
          </button>
        </>
      )}
    </div>
  );
}

function Field(props: {
  label: string;
  hint?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  mono?: boolean;
  autoCapitalize?: string;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2">
        <span className="font-bold">
          {props.label}
          {props.required && <span className="text-danger"> *</span>}
        </span>
        {props.hint && <span className="text-sm text-ink-soft">{props.hint}</span>}
      </span>
      <input
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        required={props.required}
        autoCapitalize={props.autoCapitalize}
        placeholder={props.placeholder}
        autoComplete="off"
        spellCheck={false}
        className={`mt-1 w-full rounded-md border border-rule bg-paper px-3 py-2.5 text-lg focus:border-pharm focus:bg-white focus:outline-none ${
          props.mono ? "nrn" : ""
        }`}
      />
    </label>
  );
}
