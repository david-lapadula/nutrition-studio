import type { Food } from "@/types/food";

export type MealItem = {
  foodId: string;
  foodName: string;
  brand: string;
  /** Library reference weight (g) */
  foodGrams: number;
  /** Library calories for foodGrams */
  foodCalories: number;
  /** User-chosen calorie amount for this food in the meal */
  targetCalories: number;
  /** Scaled weight (g) for targetCalories */
  grams: number;
  /** Countable unit from the library food, if any */
  serving: { name: string; grams_per_unit: number } | null;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  protein: number;
};

export type Meal = {
  id: string;
  name: string;
  items: MealItem[];
  createdAt: string;
};

export type MealInput = {
  name: string;
  items: MealItem[];
};

/** Draft row in the meal form (needs a local key for React lists). */
export type MealFormItem = MealItem & {
  key: string;
};

export function scaleFoodToCalories(food: Food, targetCalories: number): MealItem {
  const base = food.calories > 0 ? food.calories : 1;
  const scale = targetCalories / base;

  return {
    foodId: food.id,
    foodName: food.name,
    brand: food.brand,
    foodGrams: food.grams,
    foodCalories: food.calories,
    targetCalories,
    grams: round1(food.grams * scale),
    serving: food.serving
      ? {
          name: food.serving.name,
          grams_per_unit: food.serving.grams_per_unit,
        }
      : null,
    carbs: round1(food.carbs * scale),
    fat: round1(food.fat * scale),
    fiber: round1(food.fiber * scale),
    sugar: round1(food.sugar * scale),
    protein: round1(food.protein * scale),
  };
}

export function totalsFromItems(
  items: Pick<
    MealItem,
    "targetCalories" | "grams" | "carbs" | "fat" | "fiber" | "sugar" | "protein"
  >[],
) {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.targetCalories,
      grams: acc.grams + item.grams,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
      fiber: acc.fiber + item.fiber,
      sugar: acc.sugar + item.sugar,
      protein: acc.protein + item.protein,
    }),
    { calories: 0, grams: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, protein: 0 },
  );
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}
