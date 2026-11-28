"use client";

import { useEffect, useRef, useState } from "react";

type SensorReading = {
  ph: string;
  tds: string;
  temp: string;
};

const EMPTY: SensorReading = { ph: "", tds: "", temp: "" };
const HISTORY_KEY = "ocr-sensor:history";

type SavedEntry = SensorReading & { savedAt: string };

function ImageIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
      <circle cx="8.5" cy="8.5" r="1.5" />
      <polyline points="21 15 16 10 5 21" />
    </svg>
  );
}

// Perkecil foto di browser sebelum diunggah: lebih cepat, dan tidak melewati batas request Vercel (~4,5 MB).
async function shrinkImage(file: File, maxSide = 1280): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("decode"));
      el.src = url;
    });
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new Error("encode");
    return blob;
  } finally {
    URL.revokeObjectURL(url);
  }
}

function toField(v: number | null | undefined, digits: number): string {
  return typeof v === "number" && Number.isFinite(v) ? v.toFixed(digits) : "";
}

export default function SensorForm() {
  const [values, setValues] = useState<SensorReading>(EMPTY);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<SavedEntry[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch {
      /* abaikan */
    }
  }, []);

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // Satu fitur upload untuk ketiga sensor sekaligus
  async function handleFile(file: File) {
    setBusy(true);
    setStatus("Memproses foto...");
    try {
      const small = await shrinkImage(file).catch(() => file);
      if (preview) URL.revokeObjectURL(preview);
      setPreview(URL.createObjectURL(small));
      setStatus("Membaca angka dari foto...");

      const form = new FormData();
      form.append("image", small, "photo.jpg");
      const res = await fetch("/api/read", { method: "POST", body: form });

      let data: { error?: string; reading?: { ph: number | null; tds: number | null; temp: number | null } } = {};
      try {
        data = await res.json();
      } catch {
        setStatus(`Server membalas tidak valid (${res.status}). Coba foto yang lebih kecil atau ulangi.`);
        return;
      }
      if (!res.ok || !data.reading) {
        setStatus(data.error ?? "Gagal membaca foto. Isi manual.");
        return;
      }
      const r = data.reading;
      setValues({
        ph: toField(r.ph, 2),
        tds: toField(r.tds, 0),
        temp: toField(r.temp, 1),
      });
      const missing = [r.ph === null && "pH", r.tds === null && "TDS", r.temp === null && "Suhu"].filter(Boolean);
      setStatus(
        missing.length
          ? `Tidak terbaca: ${missing.join(", ")}. Isi manual.`
          : "Selesai. Periksa angkanya lalu simpan.",
      );
    } catch {
      setStatus("Gagal memproses atau mengirim foto. Coba lagi, atau isi manual.");
    } finally {
      setBusy(false);
    }
  }

  function onChange(key: keyof SensorReading, v: string) {
    setValues((prev) => ({ ...prev, [key]: v }));
  }

  function save() {
    const entry: SavedEntry = { ...values, savedAt: new Date().toISOString() };
    const next = [entry, ...history].slice(0, 20);
    setHistory(next);
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      /* abaikan */
    }
    setStatus("Tersimpan.");
    setValues(EMPTY);
    setPreview(null);
  }

  const fields: { key: keyof SensorReading; label: string; placeholder: string; unit: string }[] = [
    { key: "ph", label: "pH", placeholder: "pH meter (mis. 5.41)", unit: "pH" },
    { key: "tds", label: "TDS", placeholder: "TDS meter (ppm)", unit: "ppm" },
    { key: "temp", label: "Suhu", placeholder: "Termometer (°C)", unit: "°C" },
  ];

  const canSave = values.ph !== "" || values.tds !== "" || values.temp !== "";

  return (
    <main className="wrap">
      <h1>Catat Nutrisi Hidroponik</h1>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />

      {fields.map((f) => (
        <label key={f.key} className="field">
          <span className="label">{f.label}</span>
          <div className="input-wrap">
            <input
              type="number"
              inputMode="decimal"
              step="any"
              placeholder={f.placeholder}
              value={values[f.key]}
              onChange={(e) => onChange(f.key, e.target.value)}
            />
            <button
              type="button"
              className="icon-btn"
              aria-label={`Ambil gambar untuk ${f.label}`}
              onClick={() => fileRef.current?.click()}
              disabled={busy}
            >
              <ImageIcon />
            </button>
          </div>
          <span className="unit">{f.unit}</span>
        </label>
      ))}

      <div className="actions">
        <button type="button" className="primary" onClick={save} disabled={!canSave || busy}>
          Simpan
        </button>
      </div>

      {preview && <img className="preview" src={preview} alt="Foto yang dipindai" />}

      {status && <p className="status">{status}</p>}

      {history.length > 0 && (
        <section className="history">
          <h2>Riwayat</h2>
          <ul>
            {history.map((h, i) => (
              <li key={i}>
                {new Date(h.savedAt).toLocaleString("id-ID")}: pH {h.ph || "-"}, TDS {h.tds || "-"}, Suhu {h.temp || "-"}
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
