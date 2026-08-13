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
  grams: 0,
  calories: 0,
  carbs: 0,
  fat: 0,
  fiber: 0,
  sugar: 0,
  protein: 0,
  serving: null,
};

const macroFields = [
  { key: "carbs", label: "Carbs (g)" },
  { key: "fat", label: "Fat (g)" },
  { key: "fiber", label: "Fiber (g)" },
  { key: "sugar", label: "Sugar (g)" },
  { key: "protein", label: "Protein (g)" },
] as const;

export default function FoodForm({ onCreated }: FoodFormProps) {
  const [form, setForm] = useState<FoodInput>(emptyForm);
  const [servingName, setServingName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  function updateField<K extends keyof FoodInput>(key: K, value: FoodInput[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setServingName("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setStatus(null);

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }
    if (!Number.isFinite(form.grams) || form.grams <= 0) {
      setError("Weight must be greater than 0.");
      return;
    }
    if (!Number.isFinite(form.calories) || form.calories < 0) {
      setError("Calories must be 0 or greater.");
      return;
    }

    const name = servingName.trim();
    let serving: FoodInput["serving"] = null;
    if (name) {
      serving = { name, grams_per_unit: form.grams };
    }

    setBusy(true);
    try {
      await createFood({
        ...form,
        name: form.name.trim(),
        brand: form.brand.trim(),
        serving,
      });
      resetForm();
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
        Enter the weight and nutrition for that amount — not per 100g. Optional
        serving name is for countable foods (e.g. large egg).
      </p>

      <form className="mt-4 space-y-5" onSubmit={handleSubmit}>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm text-muted">Name</span>
            <input
              required
              value={form.name}
              onChange={(e) => updateField("name", e.target.value)}
              className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] placeholder:text-muted/70 focus:border-accent/40"
              placeholder="e.g. Greek yogurt"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm text-muted">Brand</span>
            <input
              value={form.brand}
              onChange={(e) => updateField("brand", e.target.value)}
              className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] placeholder:text-muted/70 focus:border-accent/40"
              placeholder="Optional"
            />
          </label>
        </div>

        <div className="rounded-2xl bg-background/45 p-4">
          <p className="text-sm font-medium text-brand">Amount</p>
          <p className="mt-0.5 text-xs text-muted">
            Calories and macros below apply to this weight.
          </p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-brand">
                Weight (g)
              </span>
              <input
                type="number"
                min={0}
                step="any"
                required
                value={form.grams || ""}
                onChange={(e) =>
                  updateField(
                    "grams",
                    e.target.value === "" ? 0 : Number(e.target.value),
                  )
                }
                className="w-full rounded-2xl border border-brand/15 bg-surface/90 px-3.5 py-3 text-base text-brand outline-none transition-[border-color] focus:border-accent/40"
                placeholder="e.g. 115"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-brand">
                Calories
              </span>
              <input
                type="number"
                min={0}
                step="any"
                required
                value={form.calories || ""}
                onChange={(e) =>
                  updateField(
                    "calories",
                    e.target.value === "" ? 0 : Number(e.target.value),
                  )
                }
                className="w-full rounded-2xl border border-brand/15 bg-surface/90 px-3.5 py-3 text-base text-brand outline-none transition-[border-color] focus:border-accent/40"
                placeholder="e.g. 60"
              />
            </label>
          </div>
        </div>

        <div>
          <p className="text-sm font-medium text-brand">Macros</p>
          <p className="mt-0.5 text-xs text-muted">
            For the weight above (grams of each nutrient).
          </p>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {macroFields.map(({ key, label }) => (
              <label key={key} className="block">
                <span className="mb-1.5 block text-sm text-muted">{label}</span>
                <input
                  type="number"
                  min={0}
                  step="any"
                  required
                  value={form[key]}
                  onChange={(e) =>
                    updateField(
                      key,
                      e.target.value === "" ? 0 : Number(e.target.value),
                    )
                  }
                  className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] focus:border-accent/40"
                />
              </label>
            ))}
          </div>
        </div>

        <label className="block max-w-md">
          <span className="mb-1.5 block text-sm text-muted">
            Serving name <span className="text-muted/70">(optional)</span>
          </span>
          <input
            value={servingName}
            onChange={(e) => setServingName(e.target.value)}
            className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] placeholder:text-muted/70 focus:border-accent/40"
            placeholder="e.g. large — uses weight above as one unit"
          />
        </label>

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
