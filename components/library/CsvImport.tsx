"use client";

import { useRef, useState } from "react";
import { FileUp } from "lucide-react";
import { parseFoodsCsv } from "@/lib/csv";
import { importFoods } from "@/lib/api/foods";

type CsvImportProps = {
  onImported: () => void;
};

export default function CsvImport({ onImported }: CsvImportProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(file: File) {
    setBusy(true);
    setStatus(null);
    setError(null);

    try {
      const text = await file.text();
      const { foods, errors } = parseFoodsCsv(text);

      if (foods.length === 0) {
        setError(errors[0] ?? "No valid food rows found in CSV.");
        return;
      }

      const result = await importFoods(foods);
      const warning =
        errors.length > 0
          ? ` ${errors.length} row${errors.length === 1 ? "" : "s"} skipped.`
          : "";
      setStatus(`Imported ${result.imported} food${result.imported === 1 ? "" : "s"}.${warning}`);
      onImported();
    } catch {
      setError("Could not read that CSV file.");
    } finally {
      setBusy(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <section className="rounded-3xl bg-surface/85 px-5 py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-brand">
            Import CSV
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Required: name, brand, carbs, fat, fiber, sugar, protein,
            calories_100g. Optional: serving_name, grams_per_unit (both or
            neither — leave empty for weighed-only foods).
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          id="food-csv-import"
          disabled={busy}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        <label
          htmlFor="food-csv-import"
          className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover ${
            busy ? "pointer-events-none opacity-60" : ""
          }`}
        >
          <FileUp className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          {busy ? "Importing…" : "Choose CSV"}
        </label>
      </div>

      {status ? (
        <p className="mt-3 text-sm text-accent" role="status">
          {status}
        </p>
      ) : null}
      {error ? (
        <p className="mt-3 text-sm text-red-700/80" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
