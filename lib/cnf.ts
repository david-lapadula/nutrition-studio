import type { CnfFood, CnfNutrient } from "@/types/cnf";

const CNF_BASE =
  "https://food-nutrition.canada.ca/api/canadian-nutrient-file";

let foodsCache: CnfFood[] | null = null;

export async function fetchCnfFoodsFromSource(): Promise<CnfFood[]> {
  if (foodsCache) return foodsCache;

  const response = await fetch(`${CNF_BASE}/food/?lang=en&type=json`, {
    next: { revalidate: 60 * 60 * 24 },
  });

  if (!response.ok) {
    throw new Error(`CNF foods request failed (${response.status})`);
  }

  const data = (await response.json()) as CnfFood[];
  foodsCache = data;
  return data;
}

export async function fetchCnfNutrientsFromSource(
  foodCode: number | string,
): Promise<CnfNutrient[]> {
  const response = await fetch(
    `${CNF_BASE}/nutrientamount/?id=${foodCode}&type=json&lang=en`,
    { next: { revalidate: 60 * 60 * 24 } },
  );

  if (!response.ok) {
    throw new Error(`CNF nutrients request failed (${response.status})`);
  }

  return (await response.json()) as CnfNutrient[];
}
