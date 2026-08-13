"use client";

import { useEffect, useState } from "react";
import DayBuilder from "@/components/days/DayBuilder";
import SavedDays from "@/components/days/SavedDays";
import { deleteDay, fetchDays } from "@/lib/api/days";
import { fetchMeals } from "@/lib/api/meals";
import type { Day } from "@/types/day";
import type { Meal } from "@/types/meal";

type DraftMeal = {
  key: string;
  meal: Meal;
};

const emptyDay = {
  id: null as string | null,
  name: "",
  meals: [] as DraftMeal[],
};

export default function DaysClient() {
  const [dayDraft, setDayDraft] = useState(emptyDay);
  const [days, setDays] = useState<Day[]>([]);
  const [libraryMeals, setLibraryMeals] = useState<Meal[]>([]);
  const [loadingDays, setLoadingDays] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoadingDays(true);
      setError(null);
      try {
        const [nextDays, nextMeals] = await Promise.all([
          fetchDays(),
          fetchMeals(),
        ]);
        if (!cancelled) {
          setDays(nextDays);
          setLibraryMeals(nextMeals);
        }
      } catch {
        if (!cancelled) setError("Could not load days or meals.");
      } finally {
        if (!cancelled) setLoadingDays(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  function loadDayIntoForm(day: Day) {
    setDayDraft({
      id: day.id,
      name: day.name,
      meals: day.meals.map((entry) => ({
        key: entry.entryId,
        meal: entry.meal,
      })),
    });
  }

  async function handleDelete(day: Day) {
    const confirmed = window.confirm(
      `Delete “${day.name}”? This cannot be undone.`,
    );
    if (!confirmed) return;

    setError(null);
    setDeletingId(day.id);
    try {
      await deleteDay(day.id);
      setDays((current) => current.filter((item) => item.id !== day.id));
      if (dayDraft.id === day.id) {
        setDayDraft(emptyDay);
      }
    } catch {
      setError(`Could not delete “${day.name}”.`);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6 pb-4 pt-8">
      <section>
        <h1 className="animate-rise font-display text-2xl font-medium leading-snug text-foreground sm:text-3xl">
          Days
        </h1>
        <p className="animate-rise-delay-1 mt-2 max-w-xl text-base leading-relaxed text-muted">
          Group saved meals into a day, then export or copy the full CSV with
          meal and daily totals.
        </p>
      </section>

      <div className="animate-rise-delay-2 space-y-5">
        <DayBuilder
          day={dayDraft}
          libraryMeals={libraryMeals}
          onChange={setDayDraft}
          onClear={() => setDayDraft(emptyDay)}
          onSaved={(saved) => {
            setDays((current) => {
              const without = current.filter((day) => day.id !== saved.id);
              return [saved, ...without];
            });
            setDayDraft({
              id: saved.id,
              name: saved.name,
              meals: saved.meals.map((entry) => ({
                key: entry.entryId,
                meal: entry.meal,
              })),
            });
          }}
        />

        <SavedDays
          days={days}
          loading={loadingDays}
          deletingId={deletingId}
          onLoad={loadDayIntoForm}
          onDelete={(day) => void handleDelete(day)}
        />

        {error ? (
          <p className="text-sm text-red-700/80" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
