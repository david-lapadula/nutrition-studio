import type { Day, DayInput } from "@/types/day";

async function readError(response: Response): Promise<string> {
  try {
    const data = (await response.json()) as { error?: string };
    return data.error ?? `Request failed (${response.status})`;
  } catch {
    return `Request failed (${response.status})`;
  }
}

export async function fetchDays(): Promise<Day[]> {
  const response = await fetch("/api/days");
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function createDay(input: DayInput): Promise<Day> {
  const response = await fetch("/api/days", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function updateDay(id: string, input: DayInput): Promise<Day> {
  const response = await fetch(`/api/days/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
  return response.json();
}

export async function deleteDay(id: string): Promise<void> {
  const response = await fetch(`/api/days/${id}`, { method: "DELETE" });
  if (!response.ok) {
    throw new Error(await readError(response));
  }
}
