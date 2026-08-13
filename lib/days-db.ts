import type { Day as DbDay, DayMeal } from "@/lib/generated/prisma/client";
import {
  mealInclude,
  toClientMeal,
  type MealWithFoods,
} from "@/lib/meals-db";
import type { Day as ClientDay, DayInput } from "@/types/day";

export type DayMealWithMeal = DayMeal & {
  meal: MealWithFoods;
};

export type DayWithMeals = DbDay & {
  meals: DayMealWithMeal[];
};

export const dayInclude = {
  meals: {
    include: {
      meal: {
        include: mealInclude,
      },
    },
    orderBy: { position: "asc" as const },
  },
} as const;

export function toClientDay(row: DayWithMeals): ClientDay {
  return {
    id: row.id,
    name: row.name,
    meals: row.meals.map((entry) => ({
      entryId: entry.id,
      meal: toClientMeal(entry.meal),
    })),
    createdAt: row.created_at.toISOString(),
  };
}

export function dayCreateData(input: DayInput) {
  return {
    name: input.name.trim(),
    meals: {
      create: input.mealIds.map((meal_id, position) => ({
        meal_id,
        position,
      })),
    },
  };
}

export function dayReplaceMealsData(mealIds: string[]) {
  return mealIds.map((meal_id, position) => ({
    meal_id,
    position,
  }));
}
