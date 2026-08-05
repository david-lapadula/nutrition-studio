import type { Food, FoodInput, FoodsPage } from "@/types/food";

const PAGE_SIZE_DEFAULT = 8;

const seedFoods: Food[] = [
  {
    id: "1",
    name: "Greek Yogurt",
    brand: "Fage",
    carbs: 3.6,
    fat: 0.4,
    fiber: 0,
    sugar: 3.6,
    protein: 10,
    calories: 59,
  },
  {
    id: "2",
    name: "Rolled Oats",
    brand: "Quaker",
    carbs: 67,
    fat: 7,
    fiber: 10,
    sugar: 1,
    protein: 13,
    calories: 379,
  },
  {
    id: "3",
    name: "Banana",
    brand: "",
    carbs: 23,
    fat: 0.3,
    fiber: 2.6,
    sugar: 12,
    protein: 1.1,
    calories: 89,
  },
  {
    id: "4",
    name: "Chicken Breast",
    brand: "",
    carbs: 0,
    fat: 3.6,
    fiber: 0,
    sugar: 0,
    protein: 31,
    calories: 165,
  },
  {
    id: "5",
    name: "Avocado",
    brand: "",
    carbs: 8.5,
    fat: 15,
    fiber: 6.7,
    sugar: 0.7,
    protein: 2,
    calories: 160,
  },
  {
    id: "6",
    name: "Brown Rice",
    brand: "Lundberg",
    carbs: 23,
    fat: 0.9,
    fiber: 1.8,
    sugar: 0.4,
    protein: 2.6,
    calories: 111,
  },
  {
    id: "7",
    name: "Salmon",
    brand: "",
    carbs: 0,
    fat: 13,
    fiber: 0,
    sugar: 0,
    protein: 20,
    calories: 208,
  },
  {
    id: "8",
    name: "Spinach",
    brand: "",
    carbs: 3.6,
    fat: 0.4,
    fiber: 2.2,
    sugar: 0.4,
    protein: 2.9,
    calories: 23,
  },
  {
    id: "9",
    name: "Almond Butter",
    brand: "Barney",
    carbs: 19,
    fat: 55,
    fiber: 10,
    sugar: 6,
    protein: 21,
    calories: 614,
  },
  {
    id: "10",
    name: "Whole Milk",
    brand: "Horizon",
    carbs: 4.8,
    fat: 3.3,
    fiber: 0,
    sugar: 5,
    protein: 3.2,
    calories: 61,
  },
  {
    id: "11",
    name: "Egg",
    brand: "",
    carbs: 0.7,
    fat: 10,
    fiber: 0,
    sugar: 0.4,
    protein: 13,
    calories: 143,
  },
  {
    id: "12",
    name: "Sweet Potato",
    brand: "",
    carbs: 20,
    fat: 0.1,
    fiber: 3,
    sugar: 4.2,
    protein: 1.6,
    calories: 86,
  },
];

/** In-memory store standing in for the backend until APIs exist. */
let foods: Food[] = [...seedFoods];
let nextId = seedFoods.length + 1;

function delay(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fetchFoods(options?: {
  page?: number;
  pageSize?: number;
  query?: string;
}): Promise<FoodsPage> {
  await delay();
  const page = Math.max(1, options?.page ?? 1);
  const pageSize = options?.pageSize ?? PAGE_SIZE_DEFAULT;
  const query = options?.query?.trim().toLowerCase() ?? "";

  const filtered = query
    ? foods.filter(
        (food) =>
          food.name.toLowerCase().includes(query) ||
          food.brand.toLowerCase().includes(query),
      )
    : foods;

  const total = filtered.length;
  const start = (page - 1) * pageSize;
  const items = filtered.slice(start, start + pageSize);

  return { items, total, page, pageSize };
}

export async function createFood(input: FoodInput): Promise<Food> {
  await delay();
  const food: Food = { ...input, id: String(nextId++) };
  foods = [food, ...foods];
  return food;
}

export async function importFoods(inputs: FoodInput[]): Promise<{ imported: number }> {
  await delay(220);
  const created = inputs.map((input) => {
    const food: Food = { ...input, id: String(nextId++) };
    return food;
  });
  foods = [...created, ...foods];
  return { imported: created.length };
}

export async function fetchFoodsByIds(ids: string[]): Promise<Food[]> {
  await delay();
  const idSet = new Set(ids);
  return foods.filter((food) => idSet.has(food.id));
}

export async function deleteFood(id: string): Promise<void> {
  await delay();
  const exists = foods.some((food) => food.id === id);
  if (!exists) {
    throw new Error("Food not found");
  }
  foods = foods.filter((food) => food.id !== id);
}

export async function fetchAllFoods(query?: string): Promise<Food[]> {
  const result = await fetchFoods({
    page: 1,
    pageSize: 500,
    query,
  });
  return result.items;
}

export const DEFAULT_PAGE_SIZE = PAGE_SIZE_DEFAULT;
