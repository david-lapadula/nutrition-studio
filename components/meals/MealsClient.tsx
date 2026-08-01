"use client";

import { useEffect, useState } from "react";
import MealBuilder from "@/components/meals/MealBuilder";
import SavedMeals from "@/components/meals/SavedMeals";
import DayBuilder from "@/components/meals/DayBuilder";
import { fetchDays, fetchMeals } from "@/lib/api/meals";
import type { Day, DayMeal, Meal, MealFormItem } from "@/types/meal";

const emptyMeal = {
  id: null as string | null,
  name: "",
  items: [] as MealFormItem[],
};

const emptyDay = {
  id: null as string | null,
  name: "",
  meals: [] as DayMeal[],
};

export default function MealsClient() {
  const [mealDraft, setMealDraft] = useState(emptyMeal);
  const [dayDraft, setDayDraft] = useState(emptyDay);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [days, setDays] = useState<Day[]>([]);
  const [loadingMeals, setLoadingMeals] = useState(true);
  const [loadingDays, setLoadingDays] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoadingMeals(true);
      setLoadingDays(true);
      try {
        const [nextMeals, nextDays] = await Promise.all([
          fetchMeals(),
          fetchDays(),
        ]);
        if (!cancelled) {
          setMeals(nextMeals);
          setDays(nextDays);
        }
      } finally {
        if (!cancelled) {
          setLoadingMeals(false);
          setLoadingDays(false);
        }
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

  function addMealToDay(meal: Meal) {
    setDayDraft((current) => ({
      ...current,
      meals: [
        ...current.meals,
        {
          mealId: meal.id,
          mealName: meal.name,
          items: structuredClone(meal.items),
        },
      ],
    }));
  }

  function loadDayIntoForm(day: Day) {
    setDayDraft({
      id: day.id,
      name: day.name,
      meals: structuredClone(day.meals),
    });
  }

  return (
    <div className="space-y-6 pb-4 pt-8">
      <section>
        <h1 className="animate-rise font-display text-2xl font-medium leading-snug text-foreground sm:text-3xl">
          Meals
        </h1>
        <p className="animate-rise-delay-1 mt-2 max-w-xl text-base leading-relaxed text-muted">
          Build meals from the library, save them, combine into a full day, and
          export as CSV.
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
          onLoad={loadMealIntoForm}
          onAddToDay={addMealToDay}
        />

        <DayBuilder
          day={dayDraft}
          savedDays={days}
          loadingDays={loadingDays}
          onChange={setDayDraft}
          onClear={() => setDayDraft(emptyDay)}
          onLoadDay={loadDayIntoForm}
          onSaved={(saved) => {
            setDays((current) => {
              const without = current.filter((day) => day.id !== saved.id);
              return [saved, ...without];
            });
            setDayDraft({
              id: saved.id,
              name: saved.name,
              meals: structuredClone(saved.meals),
            });
          }}
        />
      </div>
    </div>
  );
}
