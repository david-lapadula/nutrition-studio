"use client";

import { useEffect, useState } from "react";
import FoodTypeahead from "@/components/search/FoodTypeahead";
import NutritionPanel from "@/components/search/NutritionPanel";
import { getCnfFoods, getCnfNutrients } from "@/lib/api/cnf";
import type { CnfFood, CnfNutrient } from "@/types/cnf";

export default function SearchClient() {
  const [foods, setFoods] = useState<CnfFood[]>([]);
  const [foodsLoading, setFoodsLoading] = useState(true);
  const [foodsError, setFoodsError] = useState<string | null>(null);

  const [selectedFood, setSelectedFood] = useState<CnfFood | null>(null);
  const [nutrients, setNutrients] = useState<CnfNutrient[] | null>(null);
  const [nutrientsLoading, setNutrientsLoading] = useState(false);
  const [nutrientsError, setNutrientsError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadFoods() {
      setFoodsLoading(true);
      setFoodsError(null);
      try {
        const data = await getCnfFoods();
        if (!cancelled) setFoods(data);
      } catch {
        if (!cancelled) setFoodsError("Could not load the Canadian food list.");
      } finally {
        if (!cancelled) setFoodsLoading(false);
      }
    }

    void loadFoods();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSelect(food: CnfFood) {
    setSelectedFood(food);
    setNutrients(null);
    setNutrientsError(null);
    setNutrientsLoading(true);

    try {
      const data = await getCnfNutrients(food.food_code);
      setNutrients(data);
    } catch {
      setNutrientsError("Could not load nutrition data for that food.");
    } finally {
      setNutrientsLoading(false);
    }
  }

  return (
    <div className="space-y-5 pb-4 pt-8">
      <section>
        <h1 className="animate-rise font-display text-2xl font-medium leading-snug text-foreground sm:text-3xl">
          Search foods
        </h1>
        <p className="animate-rise-delay-1 mt-2 max-w-sm text-base leading-relaxed text-muted">
          Type ahead through the Canadian Nutrient File, then view nutrition per
          100g.
        </p>
      </section>

      <div className="animate-rise-delay-2 space-y-4">
        {foodsError ? (
          <p className="text-sm text-red-700/80" role="alert">
            {foodsError}
          </p>
        ) : (
          <p className="text-sm text-muted">
            {foodsLoading
              ? "Loading food database…"
              : `${foods.length.toLocaleString()} foods ready to search`}
          </p>
        )}

        <FoodTypeahead
          foods={foods}
          loading={foodsLoading}
          disabled={Boolean(foodsError)}
          onSelect={(food) => void handleSelect(food)}
        />

        <NutritionPanel
          food={selectedFood}
          nutrients={nutrients}
          loading={nutrientsLoading}
          error={nutrientsError}
        />
      </div>
    </div>
  );
}
