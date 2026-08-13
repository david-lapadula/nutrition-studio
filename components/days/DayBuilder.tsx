"use client";

import { useMemo, useState, type FormEvent } from "react";
import { Copy, Download, Plus, Trash2 } from "lucide-react";
import { createDay, updateDay } from "@/lib/api/days";
import { copyCsv, dayToCsv, downloadCsv } from "@/lib/csv";
import { totalsFromItems, type Meal } from "@/types/meal";
import type { Day } from "@/types/day";

type DraftMeal = {
  key: string;
  meal: Meal;
};

type DayBuilderProps = {
  day: {
    id: string | null;
    name: string;
    meals: DraftMeal[];
  };
  libraryMeals: Meal[];
  onChange: (next: {
    id: string | null;
    name: string;
    meals: DraftMeal[];
  }) => void;
  onSaved: (day: Day) => void;
  onClear: () => void;
};

function newKey() {
  return crypto.randomUUID();
}

export default function DayBuilder({
  day,
  libraryMeals,
  onChange,
  onSaved,
  onClear,
}: DayBuilderProps) {
  const [selectedMealId, setSelectedMealId] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const availableMeals = useMemo(() => {
    return libraryMeals;
  }, [libraryMeals]);

  const selectedId =
    selectedMealId && availableMeals.some((m) => m.id === selectedMealId)
      ? selectedMealId
      : (availableMeals[0]?.id ?? "");

  const dayTotals = totalsFromItems(
    day.meals.flatMap((entry) => entry.meal.items),
  );

  function addMeal(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setStatus(null);

    const meal = availableMeals.find((item) => item.id === selectedId);
    if (!meal) {
      setError("Choose a saved meal to add.");
      return;
    }

    onChange({
      ...day,
      meals: [...day.meals, { key: newKey(), meal }],
    });
  }

  function removeMeal(key: string) {
    onChange({
      ...day,
      meals: day.meals.filter((entry) => entry.key !== key),
    });
  }

  async function saveDay() {
    setError(null);
    setStatus(null);

    if (!day.name.trim()) {
      setError("Give the day a name before saving.");
      return;
    }
    if (day.meals.length === 0) {
      setError("Add at least one meal before saving.");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        name: day.name.trim(),
        mealIds: day.meals.map((entry) => entry.meal.id),
      };
      const saved = day.id
        ? await updateDay(day.id, payload)
        : await createDay(payload);
      onSaved(saved);
      setStatus(day.id ? "Day updated." : "Day saved.");
    } catch {
      setError("Could not save day.");
    } finally {
      setBusy(false);
    }
  }

  function exportDay() {
    if (!day.name.trim() || day.meals.length === 0) {
      setError("Name the day and add meals before exporting.");
      return;
    }
    downloadCsv(
      `${day.name.trim().replace(/\s+/g, "-").toLowerCase()}.csv`,
      dayToCsv({
        name: day.name.trim(),
        meals: day.meals.map((entry) => ({
          entryId: entry.key,
          meal: entry.meal,
        })),
      }),
    );
  }

  async function copyDay() {
    if (!day.name.trim() || day.meals.length === 0) {
      setError("Name the day and add meals before copying.");
      return;
    }
    try {
      await copyCsv(
        dayToCsv({
          name: day.name.trim(),
          meals: day.meals.map((entry) => ({
            entryId: entry.key,
            meal: entry.meal,
          })),
        }),
      );
      setStatus("Copied day CSV to clipboard.");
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
            {day.id ? "Edit day" : "Create day"}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Attach saved meals, reorder by removing and re-adding, then export
            or copy the day CSV.
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="rounded-2xl border border-brand/10 bg-background/50 px-3.5 py-2 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
        >
          New day
        </button>
      </div>

      <label className="mt-4 block">
        <span className="mb-1.5 block text-sm text-muted">Day name</span>
        <input
          value={day.name}
          onChange={(e) => onChange({ ...day, name: e.target.value })}
          placeholder="e.g. Training Tuesday"
          className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] placeholder:text-muted/70 focus:border-accent/40"
        />
      </label>

      <form
        onSubmit={addMeal}
        className="mt-4 grid gap-3 rounded-2xl bg-background/40 p-3 sm:grid-cols-[1fr_auto]"
      >
        <label className="block">
          <span className="mb-1.5 block text-sm text-muted">Saved meal</span>
          <select
            value={selectedId}
            onChange={(e) => setSelectedMealId(e.target.value)}
            className="w-full rounded-2xl border border-brand/10 bg-surface/90 px-3.5 py-2.5 text-brand outline-none focus:border-accent/40"
          >
            {availableMeals.length === 0 ? (
              <option value="">No saved meals yet</option>
            ) : (
              availableMeals.map((meal) => {
                const totals = totalsFromItems(meal.items);
                return (
                  <option key={meal.id} value={meal.id}>
                    {meal.name} ({Math.round(totals.calories)} kcal)
                  </option>
                );
              })
            )}
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="submit"
            disabled={availableMeals.length === 0}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60 sm:w-auto"
          >
            <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Add meal
          </button>
        </div>
      </form>

      <ul className="mt-4 space-y-2">
        {day.meals.length === 0 ? (
          <li className="rounded-2xl bg-background/35 px-4 py-6 text-center text-sm text-muted">
            No meals in this day yet.
          </li>
        ) : (
          day.meals.map((entry, index) => {
            const totals = totalsFromItems(entry.meal.items);
            return (
              <li
                key={entry.key}
                className="flex flex-wrap items-center gap-3 rounded-2xl bg-background/35 px-3.5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-brand">
                    {index + 1}. {entry.meal.name}
                  </p>
                  <p className="text-sm text-muted">
                    {entry.meal.items.length} food
                    {entry.meal.items.length === 1 ? "" : "s"} ·{" "}
                    {Math.round(totals.calories)} kcal
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeMeal(entry.key)}
                  className="rounded-xl p-2 text-muted transition-colors hover:bg-mist/70 hover:text-brand"
                  aria-label={`Remove ${entry.meal.name}`}
                >
                  <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                </button>
              </li>
            );
          })
        )}
      </ul>

      {day.meals.length > 0 ? (
        <p className="mt-3 text-sm text-muted">
          Day totals:{" "}
          <span className="font-medium text-brand">
            {Math.round(dayTotals.calories)} kcal
          </span>
          {" · "}P {round(dayTotals.protein)}g · C {round(dayTotals.carbs)}g · F{" "}
          {round(dayTotals.fat)}g
        </p>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void saveDay()}
          disabled={busy}
          className="rounded-2xl bg-accent px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-60"
        >
          {busy ? "Saving…" : day.id ? "Update day" : "Save day"}
        </button>
        <button
          type="button"
          onClick={exportDay}
          className="inline-flex items-center gap-1.5 rounded-2xl border border-brand/10 bg-background/50 px-3.5 py-2.5 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
        >
          <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          Export CSV
        </button>
        <button
          type="button"
          onClick={() => void copyDay()}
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
