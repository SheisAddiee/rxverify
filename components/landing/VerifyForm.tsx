"use client";

import { useState, type CSSProperties, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera } from "lucide-react";
import { cleanNrn } from "@/lib/nrn";
import { resultHref } from "@/lib/site";

interface VerifyFormProps {
  fadeStyle?: CSSProperties;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

export function VerifyForm({ fadeStyle, inputRef }: VerifyFormProps) {
  const [value, setValue] = useState("");
  const router = useRouter();

  const cleaned = cleanNrn(value);
  const isFormatValid = cleaned !== null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!cleaned) return;
    router.push(resultHref({ nrn: cleaned }));
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="fade max-[820px]:!left-[20px] max-[820px]:!right-[20px] max-[820px]:!bottom-[134px] max-[820px]:!w-auto"
      style={{
        position: "absolute",
        right: "calc(44 * var(--u))",
        bottom: "calc(110 * var(--u))",
        width: "calc(380 * var(--u))",
        zIndex: 4,
        ...fadeStyle,
      }}
      noValidate
    >
      <label htmlFor="hero-reg-input" className="sr-only">
        NAFDAC registration number
      </label>

      <div
        className="flex items-center max-[820px]:!h-[52px] max-[820px]:!rounded-[12px] max-[820px]:!pl-[16px] max-[820px]:!pr-[4px] max-[820px]:!py-[4px]"
        style={{
          height: "calc(56 * var(--u))",
          borderRadius: "calc(14 * var(--u))",
          background: "rgba(244, 241, 234, 0.08)",
          border: "1px solid var(--line)",
          backdropFilter: "blur(10px)",
          padding: "calc(5 * var(--u)) calc(5 * var(--u)) calc(5 * var(--u)) calc(18 * var(--u))",
        }}
      >
        <input
          ref={inputRef}
          id="hero-reg-input"
          type="text"
          inputMode="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={16}
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          placeholder="A4-1234"
          className="font-mono-code flex-1 min-w-0 bg-transparent border-0 text-[var(--ink)] placeholder:text-[rgba(238,245,241,0.42)] uppercase focus:outline-none max-[820px]:!text-[16px]"
          style={{ fontSize: "calc(18 * var(--u))", letterSpacing: "0.06em" }}
        />
        <Link
          href="/check"
          aria-label="Scan the pack with your camera instead"
          title="Scan the pack"
          className="sq mr-[6px] max-[820px]:!w-[44px] max-[820px]:!h-[44px] max-[820px]:!rounded-[9px]"
          style={{ width: "calc(46 * var(--u))", height: "calc(46 * var(--u))" }}
        >
          <Camera className="w-[18px] h-[18px]" aria-hidden="true" />
        </Link>
        <button
          type="submit"
          disabled={!isFormatValid}
          className="inline-flex items-center justify-center gap-2 border-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed max-[820px]:!h-[44px] max-[820px]:!px-[16px] max-[820px]:!text-[15px] max-[820px]:!rounded-[9px]"
          style={{
            background: "var(--cream)",
            color: "var(--cream-ink)",
            fontFamily: '"IBM Plex Sans", system-ui, sans-serif',
            fontWeight: 500,
            fontSize: "calc(16 * var(--u))",
            borderRadius: "calc(10 * var(--u))",
            height: "calc(46 * var(--u))",
            padding: "0 calc(18 * var(--u))",
            transition: "transform 500ms var(--ease), opacity 200ms var(--ease)",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          <span>Verify</span>
          <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true">
            <path
              d="M4 10h12M11 5l5 5-5 5"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div
        aria-live="polite"
        className="font-mono-code flex flex-wrap items-center gap-x-4 gap-y-1 mt-2.5 max-[820px]:text-[11px]"
        style={{ fontSize: "calc(12 * var(--u))" }}
      >
        <span style={{ color: isFormatValid ? "var(--mint)" : "var(--muted)" }}>format valid</span>
        <span style={{ color: isFormatValid ? "var(--mint)" : "var(--muted)" }}>normalised: {cleaned ?? "—"}</span>
        <span className="max-[820px]:hidden" style={{ color: "var(--muted)" }}>
          or tap the camera to scan
        </span>
      </div>
    </form>
  );
}
