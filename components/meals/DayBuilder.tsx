"use client";

import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { createDay, updateDay } from "@/lib/api/meals";
import { dayToCsv, downloadCsv } from "@/lib/csv";
import {
  totalsFromItems,
  type Day,
  type DayMeal,
} from "@/types/meal";

type DayBuilderProps = {
  day: {
    id: string | null;
    name: string;
    meals: DayMeal[];
  };
  savedDays: Day[];
  loadingDays: boolean;
  onChange: (next: {
    id: string | null;
    name: string;
    meals: DayMeal[];
  }) => void;
  onSaved: (day: Day) => void;
  onLoadDay: (day: Day) => void;
  onClear: () => void;
};

export default function DayBuilder({
  day,
  savedDays,
  loadingDays,
  onChange,
  onSaved,
  onLoadDay,
  onClear,
}: DayBuilderProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const dayTotals = totalsFromItems(day.meals.flatMap((meal) => meal.items));

  function removeMeal(index: number) {
    onChange({
      ...day,
      meals: day.meals.filter((_, i) => i !== index),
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
        meals: day.meals,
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
      `${day.name.trim().replace(/\s+/g, "-").toLowerCase()}-day.csv`,
      dayToCsv({
        name: day.name.trim(),
        meals: day.meals,
      }),
    );
  }

  return (
    <section className="rounded-3xl bg-surface/85 px-5 py-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-brand">
            {day.id ? "Edit day" : "Build a day"}
          </h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Combine saved meals into a full day, then save or export.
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
          placeholder="e.g. Training day"
          className="w-full rounded-2xl border border-brand/10 bg-background/60 px-3.5 py-2.5 text-brand outline-none transition-[border-color] placeholder:text-muted/70 focus:border-accent/40"
        />
      </label>

      <ul className="mt-4 space-y-2">
        {day.meals.length === 0 ? (
          <li className="rounded-2xl bg-background/35 px-4 py-6 text-center text-sm text-muted">
            Use “Add to day” on a saved meal to start building.
          </li>
        ) : (
          day.meals.map((meal, index) => {
            const totals = totalsFromItems(meal.items);
            return (
              <li
                key={`${meal.mealId}-${index}`}
                className="flex items-center gap-3 rounded-2xl bg-background/35 px-3.5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-brand">{meal.mealName}</p>
                  <p className="text-sm text-muted">
                    {meal.items.length} food
                    {meal.items.length === 1 ? "" : "s"} ·{" "}
                    {Math.round(totals.calories)} kcal
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeMeal(index)}
                  className="rounded-xl p-2 text-muted transition-colors hover:bg-mist/70 hover:text-brand"
                  aria-label={`Remove ${meal.mealName}`}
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
          Day total:{" "}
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
          Export day CSV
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

      <div className="mt-6 border-t border-brand/8 pt-5">
        <h3 className="font-display text-base font-semibold text-brand">
          Saved days
        </h3>
        <ul className="mt-3 space-y-2">
          {loadingDays ? (
            <li className="text-sm text-muted">Loading days…</li>
          ) : savedDays.length === 0 ? (
            <li className="text-sm text-muted">No saved days yet.</li>
          ) : (
            savedDays.map((saved) => {
              const totals = totalsFromItems(
                saved.meals.flatMap((meal) => meal.items),
              );
              return (
                <li
                  key={saved.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-background/35 px-3.5 py-3"
                >
                  <div>
                    <p className="font-medium text-brand">{saved.name}</p>
                    <p className="text-sm text-muted">
                      {saved.meals.length} meal
                      {saved.meals.length === 1 ? "" : "s"} ·{" "}
                      {Math.round(totals.calories)} kcal
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onLoadDay(saved)}
                      className="rounded-2xl border border-brand/10 bg-surface/90 px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
                    >
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          `${saved.name.replace(/\s+/g, "-").toLowerCase()}-day.csv`,
                          dayToCsv(saved),
                        )
                      }
                      className="rounded-2xl bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                    >
                      CSV
                    </button>
                  </div>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </section>
  );
}

function round(value: number) {
  return Math.round(value * 10) / 10;
}
