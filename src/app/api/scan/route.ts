import { NextResponse } from "next/server";
import { scanText } from "@/lib/secrets";

const MAX_BYTES = 1_000_000; // 1 MB cap on scanned input

export async function POST(request: Request) {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > MAX_BYTES) {
    return NextResponse.json({ error: "Input too large (max 1 MB)." }, { status: 413 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const text = (body as { text?: unknown })?.text;
  if (typeof text !== "string") {
    return NextResponse.json({ error: "Field 'text' must be a string." }, { status: 400 });
  }
  if (Buffer.byteLength(text, "utf8") > MAX_BYTES) {
    return NextResponse.json({ error: "Input too large (max 1 MB)." }, { status: 413 });
  }

  // Scanned text is processed in memory only; it is never stored or logged.
  return NextResponse.json({ findings: scanText(text) });
}
