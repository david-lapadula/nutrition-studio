import type { Day, DayInput, Meal, MealInput } from "@/types/meal";

function delay(ms = 180) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const seedMeals: Meal[] = [
  {
    id: "m1",
    name: "Protein breakfast",
    createdAt: "2026-07-20T12:00:00.000Z",
    items: [
      {
        foodId: "1",
        foodName: "Greek Yogurt",
        brand: "Fage",
        caloriesPer100g: 59,
        targetCalories: 118,
        carbs: 7.2,
        fat: 0.8,
        fiber: 0,
        sugar: 7.2,
        protein: 20,
      },
      {
        foodId: "2",
        foodName: "Rolled Oats",
        brand: "Quaker",
        caloriesPer100g: 379,
        targetCalories: 190,
        carbs: 33.6,
        fat: 3.5,
        fiber: 5,
        sugar: 0.5,
        protein: 6.5,
      },
    ],
  },
  {
    id: "m2",
    name: "Salmon bowl",
    createdAt: "2026-07-22T18:30:00.000Z",
    items: [
      {
        foodId: "7",
        foodName: "Salmon",
        brand: "",
        caloriesPer100g: 208,
        targetCalories: 312,
        carbs: 0,
        fat: 19.5,
        fiber: 0,
        sugar: 0,
        protein: 30,
      },
      {
        foodId: "6",
        foodName: "Brown Rice",
        brand: "Lundberg",
        caloriesPer100g: 111,
        targetCalories: 222,
        carbs: 46,
        fat: 1.8,
        fiber: 3.6,
        sugar: 0.8,
        protein: 5.2,
      },
      {
        foodId: "8",
        foodName: "Spinach",
        brand: "",
        caloriesPer100g: 23,
        targetCalories: 23,
        carbs: 3.6,
        fat: 0.4,
        fiber: 2.2,
        sugar: 0.4,
        protein: 2.9,
      },
    ],
  },
];

const seedDays: Day[] = [
  {
    id: "d1",
    name: "Training day",
    createdAt: "2026-07-22T20:00:00.000Z",
    meals: [
      {
        mealId: "m1",
        mealName: "Protein breakfast",
        items: seedMeals[0].items,
      },
      {
        mealId: "m2",
        mealName: "Salmon bowl",
        items: seedMeals[1].items,
      },
    ],
  },
];

let meals: Meal[] = structuredClone(seedMeals);
let days: Day[] = structuredClone(seedDays);
let nextMealId = 3;
let nextDayId = 2;

export async function fetchMeals(): Promise<Meal[]> {
  await delay();
  return structuredClone(meals);
}

export async function createMeal(input: MealInput): Promise<Meal> {
  await delay(220);
  const meal: Meal = {
    id: `m${nextMealId++}`,
    name: input.name.trim(),
    items: structuredClone(input.items),
    createdAt: new Date().toISOString(),
  };
  meals = [meal, ...meals];
  return structuredClone(meal);
}

export async function updateMeal(id: string, input: MealInput): Promise<Meal> {
  await delay(220);
  const index = meals.findIndex((meal) => meal.id === id);
  if (index === -1) {
    throw new Error("Meal not found");
  }
  const updated: Meal = {
    ...meals[index],
    name: input.name.trim(),
    items: structuredClone(input.items),
  };
  meals = [...meals.slice(0, index), updated, ...meals.slice(index + 1)];
  return structuredClone(updated);
}

export async function fetchDays(): Promise<Day[]> {
  await delay();
  return structuredClone(days);
}

export async function createDay(input: DayInput): Promise<Day> {
  await delay(220);
  const day: Day = {
    id: `d${nextDayId++}`,
    name: input.name.trim(),
    meals: structuredClone(input.meals),
    createdAt: new Date().toISOString(),
  };
  days = [day, ...days];
  return structuredClone(day);
}

export async function updateDay(id: string, input: DayInput): Promise<Day> {
  await delay(220);
  const index = days.findIndex((day) => day.id === id);
  if (index === -1) {
    throw new Error("Day not found");
  }
  const updated: Day = {
    ...days[index],
    name: input.name.trim(),
    meals: structuredClone(input.meals),
  };
  days = [...days.slice(0, index), updated, ...days.slice(index + 1)];
  return structuredClone(updated);
}
