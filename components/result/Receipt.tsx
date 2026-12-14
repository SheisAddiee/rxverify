"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export interface ReceiptData {
  checkId: string;
  query: string;
  checkedAt: string;
  result: string;
  registerEntry: string;
  source: string;
  copied: string;
}

export function Receipt({ data }: { data: ReceiptData }) {
  const [copied, setCopied] = useState(false);
  const [shared, setShared] = useState(false);

  const rows: Array<[string, string, boolean?]> = [
    ["check_id", data.checkId],
    ["query", data.query],
    ["checked_at", data.checkedAt],
    ["result", data.result, true],
    ["register_entry", data.registerEntry],
    ["source", data.source],
    ["register_copied", data.copied],
  ];

  const receiptText = ["RxVerify check receipt", ...rows.map(([k, v]) => `${k.padEnd(16)}${v}`)].join("\n");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(receiptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `RxVerify: ${data.query}`,
          text: `RxVerify check ${data.checkId} for ${data.query}: ${data.result}`,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(shareUrl);
      }
      setShared(true);
      window.setTimeout(() => setShared(false), 2000);
    } catch {
      // User dismissed the share sheet
    }
  };

  return (
    <aside aria-label="Check receipt" className="bg-[#08110E] text-[#EEF5F1] rounded-2xl p-6 border border-[#1E332B]">
      <div className="flex items-center justify-between gap-4 pb-4 border-b border-[rgba(238,245,241,0.16)]">
        <h2 className="font-mono-code text-sm font-medium tracking-wide text-[#7FE0B4] m-0">Check receipt</h2>
        <span className="font-mono-code text-xs text-[rgba(238,245,241,0.65)] tabular-nums">{data.checkId}</span>
      </div>

      <dl className="mt-4 space-y-3 font-mono-code text-xs sm:text-sm tabular-nums">
        {rows.map(([k, v, accent]) => (
          <div key={k} className="flex justify-between gap-4">
            <dt className="text-[rgba(238,245,241,0.6)] shrink-0">{k}</dt>
            <dd className={`text-right m-0 break-all ${accent ? "text-[#7FE0B4]" : "text-[#EEF5F1]"}`}>{v}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 pt-4 border-t border-[rgba(238,245,241,0.16)] flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#F4F1EA] text-[#0E1B17] text-sm font-medium border-0 cursor-pointer hover:bg-white transition-colors"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? "Copied" : "Copy receipt"}</span>
        </button>
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-transparent text-[#EEF5F1] text-sm font-medium border border-[rgba(238,245,241,0.28)] cursor-pointer hover:border-[#7FE0B4] transition-colors"
        >
          {shared ? <Check className="w-4 h-4 text-[#7FE0B4]" /> : <Share2 className="w-4 h-4" />}
          <span>{shared ? "Link copied" : "Share result"}</span>
        </button>
      </div>
    </aside>
  );
}
