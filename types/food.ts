export type FoodServing = {
  name: string;
  grams_per_unit: number;
};

export type Food = {
  id: string;
  name: string;
  brand: string;
  /** Reference weight (g) the calories/macros apply to */
  grams: number;
  /** Absolute calories for `grams` */
  calories: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  protein: number;
  /** Present when the reference weight is a countable unit (e.g. large egg). */
  serving: FoodServing | null;
};

export type FoodInput = Omit<Food, "id">;

/** Shape produced by CSV import. */
export type FoodImportInput = {
  name: string;
  brand: string;
  weight: number;
  calories: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  protein: number;
  serving: FoodServing | null;
};

export type FoodsPage = {
  items: Food[];
  total: number;
  page: number;
  pageSize: number;
};
