import { NextResponse } from "next/server";
import { getStore } from "@/lib/store";
import { verifyPack } from "@/lib/verify";
import type { PackDetails } from "@/lib/types";

export const runtime = "nodejs";

function field(v: unknown): string | null {
  return typeof v === "string" ? v.slice(0, 200) : null;
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Send the details as JSON." }, { status: 400 });
  }

  const pack: PackDetails = {
    nrn: field(body.nrn),
    productName: field(body.productName),
    manufacturer: field(body.manufacturer),
    expiry: field(body.expiry),
    batchNumber: field(body.batchNumber),
  };

  const store = getStore();
  if (store.meta.count === 0) {
    return NextResponse.json({ error: "The register data isn't loaded on the server yet." }, { status: 503 });
  }
  return NextResponse.json(verifyPack(pack, store));
}
