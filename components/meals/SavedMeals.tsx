"use client";

import { Download, FolderOpen, Plus } from "lucide-react";
import { downloadCsv, mealToCsv } from "@/lib/csv";
import { totalsFromItems, type Meal } from "@/types/meal";

type SavedMealsProps = {
  meals: Meal[];
  loading: boolean;
  onLoad: (meal: Meal) => void;
  onAddToDay: (meal: Meal) => void;
};

export default function SavedMeals({
  meals,
  loading,
  onLoad,
  onAddToDay,
}: SavedMealsProps) {
  return (
    <section className="rounded-3xl bg-surface/85 px-5 py-5">
      <h2 className="font-display text-lg font-semibold text-brand">
        Saved meals
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        Load a meal into the form, add it to today’s plan, or export it.
      </p>

      <ul className="mt-4 space-y-2.5">
        {loading ? (
          <li className="rounded-2xl bg-background/35 px-4 py-6 text-center text-sm text-muted">
            Loading meals…
          </li>
        ) : meals.length === 0 ? (
          <li className="rounded-2xl bg-background/35 px-4 py-6 text-center text-sm text-muted">
            No saved meals yet.
          </li>
        ) : (
          meals.map((meal) => {
            const totals = totalsFromItems(meal.items);
            return (
              <li
                key={meal.id}
                className="rounded-2xl bg-background/35 px-4 py-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-brand">{meal.name}</p>
                    <p className="mt-0.5 text-sm text-muted">
                      {meal.items.length} food
                      {meal.items.length === 1 ? "" : "s"} ·{" "}
                      {Math.round(totals.calories)} kcal ·{" "}
                      {new Date(meal.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onLoad(meal)}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-brand/10 bg-surface/90 px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
                    >
                      <FolderOpen className="h-4 w-4" strokeWidth={1.75} />
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() => onAddToDay(meal)}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-brand/10 bg-surface/90 px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
                    >
                      <Plus className="h-4 w-4" strokeWidth={1.75} />
                      Add to day
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          `${meal.name.replace(/\s+/g, "-").toLowerCase()}.csv`,
                          mealToCsv(meal),
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                    >
                      <Download className="h-4 w-4" strokeWidth={1.75} />
                      CSV
                    </button>
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ul>
    </section>
  );
}
