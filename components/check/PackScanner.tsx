"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Camera, RotateCcw } from "lucide-react";
import { cleanNrn } from "@/lib/nrn";
import { resultHref } from "@/lib/site";

interface Fields {
  nrn: string;
  productName: string;
  manufacturer: string;
  expiry: string;
  batchNumber: string;
}

const EMPTY: Fields = { nrn: "", productName: "", manufacturer: "", expiry: "", batchNumber: "" };

type Stage = "start" | "reading" | "review";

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

export function PackScanner() {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>("start");
  const [preview, setPreview] = useState<string | null>(null);
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  function reset() {
    if (preview) URL.revokeObjectURL(preview);
    setStage("start");
    setPreview(null);
    setFields(EMPTY);
    setNote(null);
    setError(null);
    if (fileInput.current) fileInput.current.value = "";
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    setNote(null);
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
        setNote("The photo was hard to read. Fill in what you can see on the pack, or try another photo.");
      } else if (!data.nrn) {
        setNote("The NAFDAC number wasn't found. Look for “NAFDAC Reg. No” on the pack and type it in.");
      } else {
        setNote(data.note ?? null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn't read the photo.");
    }
    setStage("review");
  }

  function onCheck(e: FormEvent) {
    e.preventDefault();
    const nrn = cleanNrn(fields.nrn);
    if (!nrn) {
      setError('Enter the NAFDAC number as printed on the pack, for example "A4-1234".');
      return;
    }
    setSubmitting(true);
    router.push(resultHref({ ...fields, nrn }));
  }

  function set<K extends keyof Fields>(key: K, value: string) {
    setFields((f) => ({ ...f, [key]: value }));
  }

  return (
    <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 md:p-8">
      {stage === "start" && (
        <div className="space-y-4">
          <label className="viewfinder flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-xl border border-[var(--border)] bg-[#F1F5F3] px-6 py-10 text-center hover:bg-[var(--brand-soft)] transition-colors focus-within:outline-2 focus-within:outline-[var(--brand)]">
            <span className="vf-b" />
            <Camera className="w-10 h-10 text-[var(--brand)]" aria-hidden="true" />
            <span className="mt-3 text-lg font-semibold text-[var(--text)]">Take or choose a photo of the pack</span>
            <span className="mt-1 text-sm text-[var(--text-muted)]">
              Get the NAFDAC number and expiry date in the shot
            </span>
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
            onClick={() => setStage("review")}
            className="w-full min-h-[44px] rounded-lg bg-transparent border-0 text-sm font-medium text-[var(--brand)] hover:text-[var(--brand-hover)] underline underline-offset-4 cursor-pointer"
          >
            Type the details instead
          </button>
        </div>
      )}

      {stage === "reading" && (
        <div className="flex items-center gap-4" role="status">
          {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, nothing to optimise */}
          {preview && <img src={preview} alt="" className="h-20 w-20 rounded-lg object-cover" />}
          <div className="space-y-2 flex-1">
            <p className="font-semibold m-0">Reading the pack…</p>
            <div className="h-3 w-48 max-w-full bg-[#E4ECE9] rounded animate-pulse" />
            <div className="h-3 w-32 bg-[#EDF3F1] rounded animate-pulse" />
          </div>
        </div>
      )}

      {stage === "review" && (
        <form onSubmit={onCheck} noValidate>
          {preview ? (
            <div className="mb-6 flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, nothing to optimise */}
              <img src={preview} alt="Your photo of the pack" className="h-24 w-24 shrink-0 rounded-lg object-cover" />
              <div>
                <h2 className="text-lg font-semibold m-0">Check what was read</h2>
                <p className="text-sm text-[var(--text-muted)] mt-1 mb-0">
                  Compare each field with the pack and fix anything that&apos;s wrong.
                </p>
              </div>
            </div>
          ) : (
            <div className="mb-6">
              <h2 className="text-lg font-semibold m-0">Copy the details from the pack</h2>
              <p className="text-sm text-[var(--text-muted)] mt-1 mb-0">
                Only the NAFDAC number is required. Adding the name lets RxVerify check the number belongs to this
                product.
              </p>
            </div>
          )}

          {note && (
            <p className="mb-4 rounded-lg bg-[var(--warning-bg)] text-[var(--warning-fg)] px-4 py-3 text-sm">{note}</p>
          )}
          {error && (
            <p className="mb-4 rounded-lg bg-[var(--error-bg)] text-[var(--error-fg)] px-4 py-3 text-sm" role="alert">
              {error}
            </p>
          )}

          <div className="space-y-4">
            <Field
              label="NAFDAC number"
              hint='e.g. "A4-1234"'
              value={fields.nrn}
              onChange={(v) => set("nrn", v)}
              mono
              required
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
                mono
              />
              <Field label="Batch number" value={fields.batchNumber} onChange={(v) => set("batchNumber", v)} mono />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center px-5 py-3 min-h-[48px] rounded-xl bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-base font-semibold border-0 cursor-pointer disabled:opacity-60 transition-colors"
            >
              {submitting ? "Checking…" : "Check against the register"}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 px-4 py-3 min-h-[48px] rounded-xl bg-white border border-[var(--border)] text-[var(--text)] text-sm font-medium cursor-pointer hover:bg-[#F1F5F3]"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              Start again
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function Field(props: {
  label: string;
  hint?: string;
  placeholder?: string;
  value: string;
  onChange: (v: string) => void;
  required?: boolean;
  mono?: boolean;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-semibold text-[var(--text)]">
          {props.label}
          {props.required && <span className="text-[var(--error-fg)]"> *</span>}
        </span>
        {props.hint && <span className="text-xs text-[var(--text-muted)]">{props.hint}</span>}
      </span>
      <input
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        required={props.required}
        placeholder={props.placeholder}
        autoComplete="off"
        spellCheck={false}
        className={`mt-1.5 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-base text-[var(--text)] focus:border-[var(--brand)] focus:bg-white focus:outline-none ${
          props.mono ? "font-mono-code tracking-wide uppercase" : ""
        }`}
      />
    </label>
  );
}
