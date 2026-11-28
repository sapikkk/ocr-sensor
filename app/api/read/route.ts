import { NextResponse } from "next/server";

export const runtime = "nodejs";

// Urutan model: jika satu sibuk (503/429) atau tidak tersedia (404), coba berikutnya.
const MODELS = ["gemini-flash-latest", "gemini-3.5-flash-lite", "gemini-2.5-flash-lite"];
const MAX_BYTES = 8 * 1024 * 1024;

const PROMPT = `Look at this photo of hydroponic measuring instruments. Read the numbers shown on these three LCD displays:
1. pH meter: yellow body with a black LCD labeled "pH". Return the pH value with two decimals (for example 5.41).
2. TDS meter: small white body with an LCD showing "ppm" and an "x10" indicator. Return the displayed number multiplied by 10 if the x10 indicator is visible, as an integer in ppm (for example display 103 with x10 gives 1030).
3. Digital thermometer: black body with a grey LCD and "°C". Return the temperature with one decimal (for example 29.1).

Respond only with JSON in this exact form: {"ph": number|null, "tds": number|null, "temp": number|null}
Use null for any value you cannot read clearly. Do not guess.`;

type Reading = { ph: number | null; tds: number | null; temp: number | null };

function inRange(v: unknown, min: number, max: number): number | null {
  return typeof v === "number" && Number.isFinite(v) && v >= min && v <= max ? v : null;
}

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "GEMINI_API_KEY belum diset di server." }, { status: 500 });
  }

  let file: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("image");
    file = f instanceof File ? f : null;
  } catch {
    return NextResponse.json({ error: "Permintaan tidak valid." }, { status: 400 });
  }
  if (!file) {
    return NextResponse.json({ error: "Foto tidak ditemukan." }, { status: 400 });
  }
  if (!file.type.startsWith("image/")) {
    return NextResponse.json({ error: "File harus berupa gambar." }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: "Foto terlalu besar (maks 8 MB)." }, { status: 413 });
  }

  const base64 = Buffer.from(await file.arrayBuffer()).toString("base64");

  const payload = JSON.stringify({
    contents: [
      {
        parts: [{ text: PROMPT }, { inline_data: { mime_type: file.type, data: base64 } }],
      },
    ],
    generationConfig: { responseMimeType: "application/json", temperature: 0 },
  });

  // Coba beberapa model dan ulangi untuk error sementara (429 / 500 / 503 / 404 model).
  const RETRYABLE = new Set([429, 500, 503]);
  const DELAYS_MS = [1500, 4000];
  let upstream: Response | null = null;
  let lastStatus = 0;
  rounds: for (let round = 0; round <= DELAYS_MS.length; round++) {
    for (const model of MODELS) {
      try {
        upstream = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: "POST",
          headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
          body: payload,
        });
      } catch {
        upstream = null;
        continue;
      }
      lastStatus = upstream.status;
      if (upstream.ok) break rounds;
      if (upstream.status === 404) continue;
      if (!RETRYABLE.has(upstream.status)) break rounds;
    }
    if (round < DELAYS_MS.length) {
      await new Promise((r) => setTimeout(r, DELAYS_MS[round]));
    }
  }

  if (!upstream) {
    return NextResponse.json({ error: "Tidak bisa menghubungi layanan pembacaan." }, { status: 502 });
  }
  if (!upstream.ok) {
    const busy = RETRYABLE.has(lastStatus);
    return NextResponse.json(
      {
        error: busy
          ? "Layanan pembacaan sedang sibuk. Coba lagi sebentar lagi."
          : `Layanan pembacaan menolak permintaan (${lastStatus}).`,
      },
      { status: 502 },
    );
  }

  let text = "";
  try {
    const body = await upstream.json();
    text = body?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
  } catch {
    return NextResponse.json({ error: "Respons layanan tidak bisa dibaca." }, { status: 502 });
  }

  let parsed: Partial<Record<keyof Reading, unknown>>;
  try {
    parsed = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Angka tidak bisa dibaca dari foto." }, { status: 422 });
  }

  // Batas nilai sesuai brief: pH 0–14, TDS 0–9990 ppm, suhu -50–300 °C
  const reading: Reading = {
    ph: inRange(parsed.ph, 0, 14),
    tds: inRange(parsed.tds, 0, 9990),
    temp: inRange(parsed.temp, -50, 300),
  };

  return NextResponse.json({ reading });
}
