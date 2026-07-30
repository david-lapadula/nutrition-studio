"use client";

import { useState, type FormEvent } from "react";
import { createFood } from "@/lib/api/foods";
import type { FoodInput } from "@/types/food";

type FoodFormProps = {
  onCreated: () => void;
};

const emptyForm: FoodInput = {
  name: "",
  brand: "",
  carbs: 0,
  fat: 0,
  fiber: 0,
  sugar: 0,
  protein: 0,
  calories: 0,
};

const numberFields = [
  { key: "carbs", label: "Carbs" },
  { key: "fat", label: "Fat" },
  { key: "fiber", label: "Fiber" },
  { key: "sugar", label: "Sugar" },
  { key: "protein", label: "Protein" },
  { key: "calories", label: "Calories" },
] as const;

export default function FoodForm({ onCreated }: FoodFormProps) {
  const [form, setForm] = useState<FoodInput>(emptyForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  function updateField<K extends keyof FoodInput>(key: K, value: FoodInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStatus(null);

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    setBusy(true);
    try {
      await createFood({
        ...form,
        name: form.name.trim(),
        brand: form.brand.trim(),
      });
      setForm(emptyForm);
      setStatus("Food added to library.");
      onCreated();
    } catch {
      setError("Could not add food.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-3xl bg-surface/85 px-5 py-5">
      <h2 className="font-display text-lg font-semibold text-brand">Add food</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        Values are per 100g.
      </p>

      <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block sm:col-span-1">
            <span className="mb-1.5 block text-sm text-muted">Name</span>
            <input
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] placeholder:text-muted/70 focus:border-accent/40"
              placeholder="e.g. Greek yogurt"
            />
          </label>
          <label className="block sm:col-span-1">
            <span className="mb-1.5 block text-sm text-muted">Brand</span>
            <input
              value={form.brand}
              onChange={(e) => updateField("brand", e.target.value)}
              className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] placeholder:text-muted/70 focus:border-accent/40"
              placeholder="Optional"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {numberFields.map(({ key, label }) => (
            <label key={key} className="block">
              <span className="mb-1.5 block text-sm text-muted">{label}</span>
              <input
                type="number"
                min={0}
                step="any"
                required
                value={form[key]}
                onChange={(e) =>
                  updateField(key, e.target.value === "" ? 0 : Number(e.target.value))
                }
                className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] focus:border-accent/40"
              />
            </label>
          ))}
        </div>

        <button
          type="submit"
          disabled={busy}
          className="rounded-2xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {busy ? "Saving…" : "Add to library"}
        </button>

        {status ? (
          <p className="text-sm text-accent" role="status">
            {status}
          </p>
        ) : null}
        {error ? (
          <p className="text-sm text-red-700/80" role="alert">
            {error}
          </p>
        ) : null}
      </form>
    </section>
  );
}
