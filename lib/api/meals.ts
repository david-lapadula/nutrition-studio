import type { Meal, MealInput } from "@/types/meal";

async function readError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function fetchMeals(): Promise<Meal[]> {
  const response = await fetch("/api/meals");
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function createMeal(input: MealInput): Promise<Meal> {
  const response = await fetch("/api/meals", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function updateMeal(id: string, input: MealInput): Promise<Meal> {
  const response = await fetch(`/api/meals/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function deleteMeal(id: string): Promise<void> {
  const response = await fetch(`/api/meals/${id}`, { method: "DELETE" });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
}
