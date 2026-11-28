import type { Worker } from "tesseract.js";

export type SensorReading = {
  ph: string;
  tds: string;
  temp: string;
};

export type ScanResult = {
  reading: SensorReading;
  notes: string[];
};

type Token = {
  text: string;
  height: number;
  x: number;
};

const NUM_RE = /^-?\d+(\.\d+)?$/;

/* ---------- Image helpers (Canvas, tanpa dependensi tambahan) ---------- */

export function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (e) => {
      URL.revokeObjectURL(url);
      reject(e);
    };
    img.src = url;
  });
}

/** Gambar dasar: perkecil bila terlalu besar, lalu perbesar bila terlalu kecil. */
function baseCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const maxSide = 1800;
  const minSide = 900;
  const longest = Math.max(img.naturalWidth, img.naturalHeight);
  let scale = 1;
  if (longest > maxSide) scale = maxSide / longest;
  else if (longest < minSide) scale = minSide / longest;

  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * scale);
  c.height = Math.round(img.naturalHeight * scale);
  c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

/** Putar canvas 90° searah jarum jam (untuk layar TDS yang vertikal). */
function rotate90(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = src.height;
  c.height = src.width;
  const ctx = c.getContext("2d")!;
  ctx.translate(c.width, 0);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(src, 0, 0);
  return c;
}

/** Grayscale + threshold Otsu: membuat angka LCD hitam-putih tegas. */
function binarize(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext("2d")!;
  ctx.drawImage(src, 0, 0);
  const img = ctx.getImageData(0, 0, c.width, c.height);
  const d = img.data;

  const hist = new Array<number>(256).fill(0);
  const gray = new Uint8ClampedArray(d.length / 4);
  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    const g = Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]);
    gray[p] = g;
    hist[g]++;
  }

  const total = gray.length;
  let sumAll = 0;
  for (let t = 0; t < 256; t++) sumAll += t * hist[t];
  let sumB = 0;
  let wB = 0;
  let maxVar = 0;
  let threshold = 127;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (wB === 0) continue;
    const wF = total - wB;
    if (wF === 0) break;
    sumB += t * hist[t];
    const mB = sumB / wB;
    const mF = (sumAll - sumB) / wF;
    const between = wB * wF * (mB - mF) * (mB - mF);
    if (between > maxVar) {
      maxVar = between;
      threshold = t;
    }
  }

  for (let i = 0, p = 0; i < d.length; i += 4, p++) {
    const v = gray[p] > threshold ? 255 : 0;
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/* ---------- OCR ---------- */

async function recognize(worker: Worker, canvas: HTMLCanvasElement): Promise<Token[]> {
  const { data } = await worker.recognize(canvas);
  const tokens: Token[] = [];
  for (const w of data.words ?? []) {
    const text = w.text.trim().replace(/,/g, ".");
    if (!NUM_RE.test(text)) continue;
    tokens.push({
      text,
      height: w.bbox.y1 - w.bbox.y0,
      x: w.bbox.x0,
    });
  }
  // Buang teks kecil (stiker "-50°C TO 300°C", "Auto OFF"): ambil angka terbesar saja.
  const maxH = Math.max(0, ...tokens.map((t) => t.height));
  return tokens.filter((t) => t.height >= maxH * 0.6);
}

/* ---------- Pemetaan sensor ---------- */

function pickPh(tokens: Token[], notes: string[]): string {
  // Pola 2 angka di belakang koma, rentang 0.00–14.00
  const withDot = tokens.filter((t) => /^\d{1,2}\.\d{2}$/.test(t.text));
  for (const t of withDot.sort((a, b) => b.height - a.height)) {
    const v = parseFloat(t.text);
    if (v >= 0 && v <= 14) return v.toFixed(2);
  }
  // Titik desimal terlewat: "541" -> 5.41
  const noDot = tokens.filter((t) => /^\d{3}$/.test(t.text));
  for (const t of noDot.sort((a, b) => b.height - a.height)) {
    const v = parseInt(t.text, 10) / 100;
    if (v >= 0 && v <= 14) {
      notes.push(`pH: titik desimal dipulihkan dari "${t.text}".`);
      return v.toFixed(2);
    }
  }
  return "";
}

function pickTemp(tokens: Token[], notes: string[]): string {
  // Pola 1 angka di belakang koma, rentang -50.0–300.0 °C
  const withDot = tokens.filter((t) => /^-?\d{1,3}\.\d$/.test(t.text));
  for (const t of withDot.sort((a, b) => b.height - a.height)) {
    const v = parseFloat(t.text);
    if (v >= -50 && v <= 300) return v.toFixed(1);
  }
  const noDot = tokens.filter((t) => /^\d{3}$/.test(t.text));
  for (const t of noDot.sort((a, b) => b.height - a.height)) {
    const v = parseInt(t.text, 10) / 10;
    if (v >= -50 && v <= 300) {
      notes.push(`Suhu: titik desimal dipulihkan dari "${t.text}".`);
      return v.toFixed(1);
    }
  }
  return "";
}

function pickTds(tokens: Token[], notes: string[]): string {
  // Layar TDS: 3 digit bulat, dikali 10 (indikator x10 ppm)
  const threeDigit = tokens.filter((t) => /^\d{3}$/.test(t.text));
  for (const t of threeDigit.sort((a, b) => b.height - a.height)) {
    const v = parseInt(t.text, 10) * 10;
    if (v >= 0 && v <= 9990) {
      notes.push("TDS: nilai dikali 10 (indikator x10). Pastikan indikator di layar memang x10.");
      return String(v);
    }
  }
  return "";
}

/* ---------- Entry point ---------- */

export async function scanSensors(worker: Worker, file: File): Promise<ScanResult> {
  const img = await loadImage(file);
  const base = baseCanvas(img);

  // Pass 1: orientasi asli (pH & suhu)
  const pass1 = await recognize(worker, binarize(base));
  // Pass 2: diputar 90° (TDS vertikal)
  const pass2 = await recognize(worker, binarize(rotate90(base)));

  const notes: string[] = [];
  const ph = pickPh(pass1, notes);
  const temp = pickTemp(pass1, notes);
  const tds = pickTds(pass2, notes);

  if (!ph) notes.push("pH tidak terbaca. Isi manual.");
  if (!tds) notes.push("TDS tidak terbaca. Isi manual.");
  if (!temp) notes.push("Suhu tidak terbaca. Isi manual.");

  return { reading: { ph, tds, temp }, notes };
}
