import type { Meal } from "@/types/meal";

export type DayMealEntry = {
  /** Stable id for this attachment row (DayMeal.id when saved). */
  entryId: string;
  meal: Meal;
};

export type Day = {
  id: string;
  name: string;
  meals: DayMealEntry[];
  createdAt: string;
};

export type DayInput = {
  name: string;
  /** Ordered meal ids to attach (duplicates allowed). */
  mealIds: string[];
};
