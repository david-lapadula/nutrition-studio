import type { Food, FoodImportInput } from "@/types/food";
import type { Meal, MealItem } from "@/types/meal";
import type { Day } from "@/types/day";
import { totalsFromItems } from "@/types/meal";

const REQUIRED = [
  "name",
  "brand",
  "weight",
  "calories",
  "carbs",
  "fat",
  "fiber",
  "sugar",
  "protein",
] as const;

const OPTIONAL_SERVING = "serving_name";

/** Nutrition export columns (meal + day). */
const NUTRITION_CSV_HEADERS = [
  "Food",
  "Amount",
  "Serving",
  "Calories",
  "Carbs",
  "Fats",
  "Fiber",
  "Protein",
  "Sugar",
] as const;

type RequiredKey = (typeof REQUIRED)[number];

export type CsvParseResult =
  | { ok: true; foods: FoodImportInput[]; warnings: string[] }
  | { ok: false; error: string };

/**
 * Parse a CSV of foods.
 * Required: name, brand, weight, calories, carbs, fat, fiber, sugar, protein
 * Optional: serving_name (creates a countable unit; unit weight = weight)
 *
 * `weight`, `calories`, and macros are absolute for that amount — not per 100g.
 */
export function parseFoodsCsv(text: string): CsvParseResult {
  const rows = parseCsv(text);
  if (rows.length < 2) {
    return { ok: false, error: "CSV needs a header row and at least one data row." };
  }

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const index = Object.fromEntries(header.map((h, i) => [h, i])) as Record<
    string,
    number
  >;

  for (const key of REQUIRED) {
    if (index[key] === undefined) {
      return {
        ok: false,
        error: `Missing required column "${key}". Expected: ${REQUIRED.join(", ")} (optional: ${OPTIONAL_SERVING}).`,
      };
    }
  }

  const foods: FoodImportInput[] = [];
  const warnings: string[] = [];

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    if (row.every((cell) => cell.trim() === "")) continue;

    const line = r + 1;
    const name = cell(row, index.name).trim();
    if (!name) {
      warnings.push(`Row ${line}: skipped (empty name).`);
      continue;
    }

    const nums: Partial<Record<RequiredKey, number>> = {};
    let bad = false;
    for (const key of REQUIRED) {
      if (key === "name" || key === "brand") continue;
      const raw = cell(row, index[key]).trim();
      const n = Number(raw);
      if (raw === "" || Number.isNaN(n) || n < 0) {
        warnings.push(`Row ${line}: skipped (invalid ${key}).`);
        bad = true;
        break;
      }
      nums[key] = n;
    }
    if (bad) continue;

    const weight = nums.weight!;
    if (weight <= 0) {
      warnings.push(`Row ${line}: skipped (weight must be > 0).`);
      continue;
    }

    const servingName = cell(row, index[OPTIONAL_SERVING]).trim();
    let serving: FoodImportInput["serving"] = null;
    if (servingName) {
      serving = { name: servingName, grams_per_unit: weight };
    }

    foods.push({
      name,
      brand: cell(row, index.brand).trim(),
      weight,
      calories: nums.calories!,
      carbs: nums.carbs!,
      fat: nums.fat!,
      fiber: nums.fiber!,
      sugar: nums.sugar!,
      protein: nums.protein!,
      serving,
    });
  }

  if (foods.length === 0) {
    return { ok: false, error: "No valid food rows found in CSV." };
  }

  return { ok: true, foods, warnings };
}

/** Serialize library foods to CSV (same columns as import). */
export function foodsToCsv(foods: Food[]): string {
  const header = [...REQUIRED, OPTIONAL_SERVING].join(",");
  const lines = foods.map((f) =>
    [
      escape(f.name),
      escape(f.brand),
      f.grams,
      f.calories,
      f.carbs,
      f.fat,
      f.fiber,
      f.sugar,
      f.protein,
      escape(f.serving?.name ?? ""),
    ].join(","),
  );
  return [header, ...lines].join("\n") + "\n";
}

/**
 * Meal export: header, food rows, then Total (macros only — no amount/weight).
 */
export function mealToCsv(meal: Pick<Meal, "name" | "items">): string {
  const lines = [
    NUTRITION_CSV_HEADERS.join(","),
    ...meal.items.map(foodRow),
    totalRow("Total", meal.items),
  ];
  return lines.join("\n") + "\n";
}

/**
 * Day export: header once, then each meal labeled with blank line(s) between
 * blocks, meal Total rows, and a final Daily totals row (no weight sums).
 */
export function dayToCsv(day: Pick<Day, "name" | "meals">): string {
  const lines: string[] = [NUTRITION_CSV_HEADERS.join(",")];

  day.meals.forEach((entry, index) => {
    // Blank line(s) after header / previous Total before this meal title
    lines.push("");
    if (index > 0) lines.push("");
    lines.push(escape(entry.meal.name));
    for (const item of entry.meal.items) {
      lines.push(foodRow(item));
    }
    lines.push(totalRow("Total", entry.meal.items));
  });

  const allItems = day.meals.flatMap((entry) => entry.meal.items);
  lines.push("");
  lines.push("");
  lines.push(totalRow("Daily totals", allItems));

  return lines.join("\n") + "\n";
}

export function downloadCsv(filename: string, contents: string) {
  const blob = new Blob([contents], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export async function copyCsv(contents: string): Promise<void> {
  await navigator.clipboard.writeText(contents);
}

function foodLabel(item: Pick<MealItem, "foodName" | "brand">): string {
  const brand = item.brand.trim();
  return brand ? `${item.foodName} (${brand})` : item.foodName;
}

function foodRow(item: MealItem): string {
  return [
    escape(foodLabel(item)),
    formatNum(item.grams),
    escape(servingLabel(item)),
    formatNum(item.targetCalories),
    formatNum(item.carbs),
    formatNum(item.fat),
    formatNum(item.fiber),
    formatNum(item.protein),
    formatNum(item.sugar),
  ].join(",");
}

/** Total / Daily totals — Amount and Serving left blank (no weight sum). */
function totalRow(label: string, items: MealItem[]): string {
  const totals = totalsFromItems(items);
  return [
    escape(label),
    "",
    "",
    formatNum(totals.calories),
    formatNum(totals.carbs),
    formatNum(totals.fat),
    formatNum(totals.fiber),
    formatNum(totals.protein),
    formatNum(totals.sugar),
  ].join(",");
}

/** e.g. "1 large" or "2.5 large"; empty when food has no serving. */
function servingLabel(item: MealItem): string {
  if (!item.serving || item.serving.grams_per_unit <= 0) return "";
  const count = item.grams / item.serving.grams_per_unit;
  return `${formatNum(count)} ${item.serving.name}`;
}

function formatNum(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return String(rounded);
}

function cell(row: string[], i: number | undefined): string {
  if (i === undefined) return "";
  return row[i] ?? "";
}

function escape(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Minimal RFC4180-ish CSV parser (handles quotes and commas). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let i = 0;
  let inQuotes = false;

  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    pushField();
    rows.push(row);
    row = [];
  };

  while (i < text.length) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += c;
      i++;
      continue;
    }

    if (c === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (c === ",") {
      pushField();
      i++;
      continue;
    }
    if (c === "\n") {
      pushRow();
      i++;
      continue;
    }
    if (c === "\r") {
      if (text[i + 1] === "\n") i++;
      pushRow();
      i++;
      continue;
    }
    field += c;
    i++;
  }

  if (field.length > 0 || row.length > 0) pushRow();
  return rows;
}
