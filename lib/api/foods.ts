import type { Food, FoodImportInput, FoodInput, FoodsPage } from "@/types/food";

export const DEFAULT_PAGE_SIZE = 8;

async function readError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function fetchFoods(options?: {
  page?: number;
  pageSize?: number;
  query?: string;
}): Promise<FoodsPage> {
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? DEFAULT_PAGE_SIZE;
  const params = new URLSearchParams({
    page: String(page),
    pageSize: String(pageSize),
  });
  if (options?.query?.trim()) {
    params.set("query", options.query.trim());
  }

  const response = await fetch(`/api/foods?${params.toString()}`);
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function createFood(input: FoodInput): Promise<Food> {
  const response = await fetch("/api/foods", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function importFoods(
  inputs: FoodImportInput[],
): Promise<{ imported: number }> {
  const response = await fetch("/api/foods/import", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ foods: inputs }),
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function fetchFoodsByIds(ids: string[]): Promise<Food[]> {
  const response = await fetch("/api/foods/by-ids", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function deleteFood(id: string): Promise<void> {
  const response = await fetch(`/api/foods/${id}`, { method: "DELETE" });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
}

export async function fetchAllFoods(query?: string): Promise<Food[]> {
  const result = await fetchFoods({
    page: 1,
    pageSize: 500,
    query,
  });
  return result.items;
}
