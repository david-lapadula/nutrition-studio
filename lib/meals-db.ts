import type {
  Food,
  Meal,
  MealFood,
  Serving,
} from "@/lib/generated/prisma/client";
import type { Meal as ClientMeal, MealInput, MealItem } from "@/types/meal";

export type MealFoodWithFood = MealFood & {
  food: Food & { servings: Serving[] };
  serving: Serving | null;
};

export type MealWithFoods = Meal & {
  foods: MealFoodWithFood[];
};

export const mealInclude = {
  foods: {
    include: {
      food: {
        include: { servings: true },
      },
      serving: true,
    },
    orderBy: { id: "asc" as const },
  },
} as const;

function servingFromRow(
  row: MealFoodWithFood,
): MealItem["serving"] {
  const fromLink = row.serving;
  const fromFood = row.food.servings[0];
  const source = fromLink ?? fromFood ?? null;
  if (!source) return null;
  return {
    name: source.name,
    grams_per_unit: source.grams_per_unit,
  };
}

export function toClientMealItem(row: MealFoodWithFood): MealItem {
  return {
    foodId: row.food_id,
    foodName: row.food.name,
    brand: row.food.brand,
    foodGrams: row.food.grams,
    foodCalories: row.food.calories,
    targetCalories: row.calories,
    grams: row.grams,
    serving: servingFromRow(row),
    carbs: row.carbs,
    fat: row.fat,
    fiber: row.fiber,
    sugar: row.sugar,
    protein: row.protein,
  };
}

export function toClientMeal(row: MealWithFoods): ClientMeal {
  return {
    id: row.id,
    name: row.name,
    items: row.foods.map(toClientMealItem),
    createdAt: row.created_at.toISOString(),
  };
}

export function mealFoodCreateFromItem(item: MealItem) {
  const servingCount =
    item.serving && item.serving.grams_per_unit > 0
      ? item.grams / item.serving.grams_per_unit
      : null;

  return {
    food_id: item.foodId,
    serving_id: null as string | null,
    serving_count: servingCount,
    grams: item.grams,
    calories: item.targetCalories,
    protein: item.protein,
    carbs: item.carbs,
    fat: item.fat,
    sugar: item.sugar,
    fiber: item.fiber,
  };
}

export function mealCreateData(input: MealInput) {
  return {
    name: input.name.trim(),
    foods: {
      create: input.items.map(mealFoodCreateFromItem),
    },
  };
}
