import type { Food as DbFood, Serving } from "@/lib/generated/prisma/client";
import type { Food, FoodImportInput, FoodInput, FoodServing } from "@/types/food";

export type FoodWithServings = DbFood & { servings: Serving[] };

export function toClientFood(row: FoodWithServings): Food {
  const primary = row.servings[0];
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    grams: row.grams,
    calories: row.calories,
    carbs: row.carbs,
    fat: row.fat,
    fiber: row.fiber,
    sugar: row.sugar,
    protein: row.protein,
    serving: primary
      ? { name: primary.name, grams_per_unit: primary.grams_per_unit }
      : null,
  };
}

export function servingCreateData(serving: FoodServing | null | undefined) {
  if (!serving) return undefined;
  return {
    create: {
      name: serving.name.trim(),
      grams_per_unit: serving.grams_per_unit,
    },
  };
}

export function foodCreateFromInput(input: FoodInput) {
  return {
    name: input.name.trim(),
    brand: input.brand.trim(),
    grams: input.grams,
    calories: input.calories,
    carbs: input.carbs,
    fat: input.fat,
    fiber: input.fiber,
    sugar: input.sugar,
    protein: input.protein,
    servings: servingCreateData(input.serving),
  };
}

export function foodCreateFromImport(input: FoodImportInput) {
  return {
    name: input.name.trim(),
    brand: input.brand.trim(),
    grams: input.weight,
    calories: input.calories,
    carbs: input.carbs,
    fat: input.fat,
    fiber: input.fiber,
    sugar: input.sugar,
    protein: input.protein,
    servings: servingCreateData(input.serving),
  };
}

export const foodInclude = { servings: true } as const;
