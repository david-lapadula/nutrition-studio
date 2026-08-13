"use client";

import { useEffect, useState } from "react";
import MealBuilder from "@/components/meals/MealBuilder";
import SavedMeals from "@/components/meals/SavedMeals";
import { deleteMeal, fetchMeals } from "@/lib/api/meals";
import type { Meal, MealFormItem } from "@/types/meal";

const emptyMeal = {
  id: null as string | null,
  name: "",
  items: [] as MealFormItem[],
};

export default function MealsClient() {
  const [mealDraft, setMealDraft] = useState(emptyMeal);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [loadingMeals, setLoadingMeals] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoadingMeals(true);
      setDeleteError(null);
      try {
        const nextMeals = await fetchMeals();
        if (!cancelled) setMeals(nextMeals);
      } catch {
        if (!cancelled) setDeleteError("Could not load saved meals.");
      } finally {
        if (!cancelled) setLoadingMeals(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  function loadMealIntoForm(meal: Meal) {
    setMealDraft({
      id: meal.id,
      name: meal.name,
      items: meal.items.map((item) => ({
        ...item,
        key: crypto.randomUUID(),
      })),
    });
  }

  async function handleDelete(meal: Meal) {
    const confirmed = window.confirm(
      `Delete “${meal.name}”? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeleteError(null);
    setDeletingId(meal.id);
    try {
      await deleteMeal(meal.id);
      setMeals((current) => current.filter((item) => item.id !== meal.id));
      if (mealDraft.id === meal.id) {
        setMealDraft(emptyMeal);
      }
    } catch {
      setDeleteError(`Could not delete “${meal.name}”.`);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6 pb-4 pt-8">
      <section>
        <h1 className="animate-rise font-display text-2xl font-medium leading-snug text-foreground sm:text-3xl">
          Meals
        </h1>
        <p className="animate-rise-delay-1 mt-2 max-w-xl text-base leading-relaxed text-muted">
          Build meals from the library, save them, and export or copy as CSV.
        </p>
      </section>

      <div className="animate-rise-delay-2 space-y-5">
        <MealBuilder
          meal={mealDraft}
          onChange={setMealDraft}
          onClear={() => setMealDraft(emptyMeal)}
          onSaved={(saved) => {
            setMeals((current) => {
              const without = current.filter((meal) => meal.id !== saved.id);
              return [saved, ...without];
            });
            setMealDraft({
              id: saved.id,
              name: saved.name,
              items: saved.items.map((item) => ({
                ...item,
                key: crypto.randomUUID(),
              })),
            });
          }}
        />

        <SavedMeals
          meals={meals}
          loading={loadingMeals}
          deletingId={deletingId}
          onLoad={loadMealIntoForm}
          onDelete={(meal) => void handleDelete(meal)}
        />

        {deleteError ? (
          <p className="text-sm text-red-700/80" role="alert">
            {deleteError}
          </p>
        ) : null}
      </div>
    </div>
  );
}
