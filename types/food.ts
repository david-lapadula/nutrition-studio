export type FoodServing = {
  name: string;
  grams_per_unit: number;
};

export type Food = {
  id: string;
  name: string;
  brand: string;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  protein: number;
  /** Calories per 100g */
  calories: number;
  /** Present when the food has a countable unit (e.g. large egg). */
  serving: FoodServing | null;
};

export type FoodInput = Omit<Food, "id">;

/** Shape produced by CSV import (matches DB field naming). */
export type FoodImportInput = {
  name: string;
  brand: string;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  protein: number;
  calories_100g: number;
  serving: FoodServing | null;
};

export type FoodsPage = {
  items: Food[];
  total: number;
  page: number;
  pageSize: number;
};
