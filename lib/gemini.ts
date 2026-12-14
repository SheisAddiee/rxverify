import type { PackDetails } from "./types";

export interface ExtractResult extends PackDetails {
  /** False when the photo is too blurry or doesn't show a medicine pack */
  readable: boolean;
  note: string | null;
}

const PROMPT = `You are reading the packaging of a medicine sold in Nigeria.
Copy text exactly as printed. Do not guess or fill in anything that is not visible.

Return:
- nafdacNumber: the NAFDAC registration number (often labelled "NAFDAC Reg. No", "NRN" or "NAFDAC No"), e.g. "A4-1234" or "B4-7079". Keep letters, digits and the hyphen.
- productName: the brand or product name with its strength if printed next to it, e.g. "Panadol Extra 500mg Tablets".
- manufacturer: the company shown as the manufacturer ("Manufactured by", "Mfd by"). If only a marketer or distributor is shown, use that.
- expiry: the expiry date exactly as printed, e.g. "EXP 12/2027".
- batchNumber: the batch or lot number.
- readable: false if the image is too blurry, dark or cropped to read, or is not a medicine pack.
- note: one short sentence if something is unclear (for example "Expiry date is partly hidden"), otherwise null.

Use null for any field you cannot read.`;

const SCHEMA = {
  type: "OBJECT",
  properties: {
    nafdacNumber: { type: "STRING", nullable: true },
    productName: { type: "STRING", nullable: true },
    manufacturer: { type: "STRING", nullable: true },
    expiry: { type: "STRING", nullable: true },
    batchNumber: { type: "STRING", nullable: true },
    readable: { type: "BOOLEAN" },
    note: { type: "STRING", nullable: true },
  },
  required: ["readable"],
};

export class GeminiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

export async function extractFromImage(base64: string, mimeType: string): Promise<ExtractResult> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("Photo reading isn't set up: GEMINI_API_KEY is missing on the server.", 503);
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ inline_data: { mime_type: mimeType, data: base64 } }, { text: PROMPT }] }],
      generationConfig: { temperature: 0, responseMimeType: "application/json", responseSchema: SCHEMA },
    }),
    signal: AbortSignal.timeout(30_000),
  });

  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error("Gemini error", res.status, body.slice(0, 500));
    throw new GeminiError(
      res.status === 429
        ? "Too many photo checks right now. Try again in a minute."
        : "Couldn't read the photo. Try again.",
      502,
    );
  }

  const data = await res.json();
  const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new GeminiError("Couldn't read the photo. Try a clearer picture.", 502);

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new GeminiError("Couldn't read the photo. Try a clearer picture.", 502);
  }

  const s = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
  return {
    nrn: s(parsed.nafdacNumber),
    productName: s(parsed.productName),
    manufacturer: s(parsed.manufacturer),
    expiry: s(parsed.expiry),
    batchNumber: s(parsed.batchNumber),
    readable: parsed.readable !== false,
    note: s(parsed.note),
  };
}
