"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Copy, Download, Plus, Trash2 } from "lucide-react";
import { fetchAllFoods } from "@/lib/api/foods";
import { createMeal, updateMeal } from "@/lib/api/meals";
import { copyCsv, downloadCsv, mealToCsv } from "@/lib/csv";
import type { Food } from "@/types/food";
import {
  scaleFoodToCalories,
  totalsFromItems,
  type Meal,
  type MealFormItem,
} from "@/types/meal";

type MealBuilderProps = {
  meal: {
    id: string | null;
    name: string;
    items: MealFormItem[];
  };
  onChange: (next: {
    id: string | null;
    name: string;
    items: MealFormItem[];
  }) => void;
  onSaved: (meal: Meal) => void;
  onClear: () => void;
};

function newKey() {
  return crypto.randomUUID();
}

export default function MealBuilder({
  meal,
  onChange,
  onSaved,
  onClear,
}: MealBuilderProps) {
  const [library, setLibrary] = useState<Food[]>([]);
  const [foodQuery, setFoodQuery] = useState("");
  const [selectedFoodId, setSelectedFoodId] = useState("");
  const [targetCalories, setTargetCalories] = useState(100);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function loadFoods() {
      const foods = await fetchAllFoods();
      if (!cancelled) {
        setLibrary(foods);
        if (foods[0]) setSelectedFoodId(foods[0].id);
      }
    }
    void loadFoods();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredLibrary = useMemo(() => {
    const q = foodQuery.trim().toLowerCase();
    if (!q) return library;
    return library.filter(
      (food) =>
        food.name.toLowerCase().includes(q) ||
        food.brand.toLowerCase().includes(q),
    );
  }, [library, foodQuery]);

  useEffect(() => {
    if (filteredLibrary.length === 0) {
      setSelectedFoodId("");
      return;
    }
    if (!filteredLibrary.some((food) => food.id === selectedFoodId)) {
      setSelectedFoodId(filteredLibrary[0].id);
    }
  }, [filteredLibrary, selectedFoodId]);

  const totals = totalsFromItems(meal.items);

  function addFood(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setStatus(null);

    const food = library.find((item) => item.id === selectedFoodId);
    if (!food) {
      setError("Choose a food from the library.");
      return;
    }
    if (!Number.isFinite(targetCalories) || targetCalories <= 0) {
      setError("Enter a calorie amount greater than 0.");
      return;
    }

    const item: MealFormItem = {
      key: newKey(),
      ...scaleFoodToCalories(food, targetCalories),
    };
    onChange({ ...meal, items: [...meal.items, item] });
  }

  function removeItem(key: string) {
    onChange({
      ...meal,
      items: meal.items.filter((item) => item.key !== key),
    });
  }

  function updateItemCalories(key: string, calories: number) {
    onChange({
      ...meal,
      items: meal.items.map((item) => {
        if (item.key !== key) return item;
        const food = library.find((f) => f.id === item.foodId);
        if (!food) {
          return { ...item, targetCalories: calories };
        }
        return { key: item.key, ...scaleFoodToCalories(food, calories) };
      }),
    });
  }

  async function saveMeal() {
    setError(null);
    setStatus(null);

    if (!meal.name.trim()) {
      setError("Give the meal a name before saving.");
      return;
    }
    if (meal.items.length === 0) {
      setError("Add at least one food before saving.");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        name: meal.name.trim(),
        items: meal.items.map(({ key: _key, ...item }) => item),
      };
      const saved = meal.id
        ? await updateMeal(meal.id, payload)
        : await createMeal(payload);
      onSaved(saved);
      setStatus(meal.id ? "Meal updated." : "Meal saved.");
    } catch {
      setError("Could not save meal.");
    } finally {
      setBusy(false);
    }
  }

  function exportMeal() {
    if (!meal.name.trim() || meal.items.length === 0) {
      setError("Name the meal and add foods before exporting.");
      return;
    }
    downloadCsv(
      `${meal.name.trim().replace(/\s+/g, "-").toLowerCase()}.csv`,
      mealToCsv({
        name: meal.name.trim(),
        items: meal.items.map(({ key: _key, ...item }) => item),
      }),
    );
  }

  async function copyMeal() {
    if (!meal.name.trim() || meal.items.length === 0) {
      setError("Name the meal and add foods before copying.");
      return;
    }
    try {
      await copyCsv(
        mealToCsv({
          name: meal.name.trim(),
          items: meal.items.map(({ key: _key, ...item }) => item),
        }),
      );
      setStatus("Copied meal CSV to clipboard.");
      setError(null);
    } catch {
      setError("Could not copy to clipboard.");
    }
  }

  return (
    <section className="rounded-3xl bg-surface/85 px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-brand">
            {meal.id ? "Edit meal" : "Create meal"}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Add foods from the library and set how many calories you want of
            each.
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="rounded-2xl border border-brand/10 bg-background/50 px-3.5 py-2 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
        >
          New meal
        </button>
      </div>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm text-muted">Meal name</span>
        <input
          value={meal.name}
          onChange={(e) => onChange({ ...meal, name: e.target.value })}
          placeholder="e.g. Protein breakfast"
          className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] placeholder:text-muted/70 focus:border-accent/40"
        />
      </label>

      <form
        onSubmit={addFood}
        className="mt-4 grid gap-3 rounded-2xl bg-background/40 p-3 sm:grid-cols-[1fr_7rem_auto]"
      >
        <div className="space-y-2 sm:col-span-1">
          <label className="block">
            <span className="mb-1.5 block text-sm text-muted">Search library</span>
            <input
              value={foodQuery}
              onChange={(e) => setFoodQuery(e.target.value)}
              placeholder="Filter foods…"
              className="w-full rounded-2xl border border-brand/10 bg-surface/90 px-3.5 py-2.5 text-brand outline-none focus:border-accent/40"
            />
          </label>
          <label className="block">
            <span className="sr-only">Food</span>
            <select
              value={selectedFoodId}
              onChange={(e) => setSelectedFoodId(e.target.value)}
              className="w-full rounded-2xl border border-brand/10 bg-surface/90 px-3.5 py-2.5 text-brand outline-none focus:border-accent/40"
            >
              {filteredLibrary.length === 0 ? (
                <option value="">No foods found</option>
              ) : (
                filteredLibrary.map((food) => (
                  <option key={food.id} value={food.id}>
                    {food.name}
                    {food.brand ? ` · ${food.brand}` : ""} (
                    {food.calories} kcal / {food.grams}g)
                  </option>
                ))
              )}
            </select>
          </label>
        </div>

        <label className="block">
          <span className="mb-1.5 block text-sm text-muted">Calories</span>
          <input
            type="number"
            min={1}
            step="any"
            value={targetCalories}
            onChange={(e) => setTargetCalories(Number(e.target.value))}
            className="w-full rounded-2xl border border-brand/10 bg-surface/90 px-3.5 py-2.5 text-brand outline-none focus:border-accent/40"
          />
        </label>

        <div className="flex items-end">
          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover sm:w-auto"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Add
          </button>
        </div>
      </form>

      <ul className="mt-4 space-y-2">
        {meal.items.length === 0 ? (
          <li className="rounded-2xl bg-background/35 px-4 py-6 text-center text-sm text-muted">
            No foods in this meal yet.
          </li>
        ) : (
          meal.items.map((item) => (
            <li
              key={item.key}
              className="flex flex-wrap items-center gap-3 rounded-2xl bg-background/35 px-3.5 py-3"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-brand">{item.foodName}</p>
                <p className="text-sm text-muted">
                  {item.brand || "No brand"} · {round(item.grams)}g
                  {item.serving && item.serving.grams_per_unit > 0
                    ? ` · ${round(item.grams / item.serving.grams_per_unit)} ${item.serving.name}`
                    : ""}{" "}
                  · P {item.protein}g · C {item.carbs}g · F {item.fat}g
                </p>
              </div>
              <label className="flex items-center gap-2 text-sm text-muted">
                kcal
                <input
                  type="number"
                  min={1}
                  step="any"
                  value={item.targetCalories}
                  onChange={(e) =>
                    updateItemCalories(item.key, Number(e.target.value) || 0)
                  }
                  className="w-24 rounded-xl border border-brand/10 bg-surface/90 px-2.5 py-1.5 text-brand outline-none focus:border-accent/40"
                />
              </label>
              <button
                type="button"
                onClick={() => removeItem(item.key)}
                className="rounded-xl p-2 text-muted transition-colors hover:bg-mist/70 hover:text-brand"
                aria-label={`Remove ${item.foodName}`}
              >
                <Trash2 className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </li>
          ))
        )}
      </ul>

      {meal.items.length > 0 ? (
        <p className="mt-3 text-sm text-muted">
          Totals:{" "}
          <span className="font-medium text-brand">
            {Math.round(totals.calories)} kcal
          </span>
          {" · "}
          {round(totals.grams)}g · P {round(totals.protein)}g · C{" "}
          {round(totals.carbs)}g · F {round(totals.fat)}g · Fi{" "}
          {round(totals.fiber)}g · S {round(totals.sugar)}g
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void saveMeal()}
          disabled={busy}
          className="rounded-2xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {busy ? "Saving…" : meal.id ? "Update meal" : "Save meal"}
        </button>
        <button
          type="button"
          onClick={exportMeal}
          className="inline-flex items-center gap-1.5 rounded-2xl border border-brand/10 bg-background/50 px-3.5 py-2.5 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
        >
          <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Export CSV
        </button>
        <button
          type="button"
          onClick={() => void copyMeal()}
          className="inline-flex items-center gap-1.5 rounded-2xl border border-brand/10 bg-background/50 px-3.5 py-2.5 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
        >
          <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Copy CSV
        </button>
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

function round(value: number) {
  return Math.round(value * 10) / 10;
}
