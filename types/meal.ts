import type { Food } from "@/types/food";

export type MealItem = {
  foodId: string;
  foodName: string;
  brand: string;
  /** Library calories per 100g (snapshot) */
  caloriesPer100g: number;
  /** User-chosen calorie amount for this food in the meal */
  targetCalories: number;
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

/** A meal slot inside a day (snapshot so history stays stable). */
export type DayMeal = {
  mealId: string;
  mealName: string;
  items: MealItem[];
};

export type Day = {
  id: string;
  name: string;
  meals: DayMeal[];
  createdAt: string;
};

export type DayInput = {
  name: string;
  meals: DayMeal[];
};

/** Draft row in the meal form (needs a local key for React lists). */
export type MealFormItem = MealItem & {
  key: string;
};

export function scaleFoodToCalories(food: Food, targetCalories: number): MealItem {
  const per100 = food.calories > 0 ? food.calories : 1;
  const scale = targetCalories / per100;

  return {
    foodId: food.id,
    foodName: food.name,
    brand: food.brand,
    caloriesPer100g: food.calories,
    targetCalories,
    carbs: round1(food.carbs * scale),
    fat: round1(food.fat * scale),
    fiber: round1(food.fiber * scale),
    sugar: round1(food.sugar * scale),
    protein: round1(food.protein * scale),
  };
}

export function totalsFromItems(items: Pick<MealItem, "targetCalories" | "carbs" | "fat" | "fiber" | "sugar" | "protein">[]) {
  return items.reduce(
    (acc, item) => ({
      calories: acc.calories + item.targetCalories,
      carbs: acc.carbs + item.carbs,
      fat: acc.fat + item.fat,
      fiber: acc.fiber + item.fiber,
      sugar: acc.sugar + item.sugar,
      protein: acc.protein + item.protein,
    }),
    { calories: 0, carbs: 0, fat: 0, fiber: 0, sugar: 0, protein: 0 },
  );
}

function round1(value: number) {
  return Math.round(value * 10) / 10;
}
