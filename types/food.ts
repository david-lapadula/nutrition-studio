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
};

export type FoodInput = Omit<Food, "id">;

export type FoodsPage = {
  items: Food[];
  total: number;
  page: number;
  pageSize: number;
};
