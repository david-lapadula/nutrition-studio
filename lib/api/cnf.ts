import type { CnfFood, CnfNutrient } from "@/types/cnf";

export async function getCnfFoods(): Promise<CnfFood[]> {
  const response = await fetch("/api/cnf/foods");
  if (!response.ok) {
    throw new Error("Could not load foods");
  }
  return response.json();
}

export async function getCnfNutrients(foodCode: number): Promise<CnfNutrient[]> {
  const response = await fetch(`/api/cnf/nutrients/${foodCode}`);
  if (!response.ok) {
    throw new Error("Could not load nutrients");
  }
  return response.json();
}
