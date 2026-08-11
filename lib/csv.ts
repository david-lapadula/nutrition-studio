import type { Food, FoodImportInput, FoodServing } from "@/types/food";
import type { Day, Meal } from "@/types/meal";

/** Required food nutrient columns. */
export const FOOD_CSV_REQUIRED_HEADERS = [
  "name",
  "brand",
  "carbs",
  "fat",
  "fiber",
  "sugar",
  "protein",
  "calories_100g",
] as const;

/** Optional serving columns — both empty ⇒ serving null; both set ⇒ create serving. */
export const FOOD_CSV_SERVING_HEADERS = [
  "serving_name",
  "grams_per_unit",
] as const;

export const FOOD_CSV_HEADERS = [
  ...FOOD_CSV_REQUIRED_HEADERS,
  ...FOOD_CSV_SERVING_HEADERS,
] as const;

type RequiredCsvHeader = (typeof FOOD_CSV_REQUIRED_HEADERS)[number];

function escapeCsvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (inQuotes) {
      if (char === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      cells.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }

  cells.push(current.trim());
  return cells;
}

function parseNumber(raw: string, field: string, row: number): number {
  if (raw === "") {
    throw new Error(`Row ${row}: missing ${field}`);
  }
  const value = Number(raw);
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`Row ${row}: invalid ${field} "${raw}"`);
  }
  return value;
}

function parseOptionalServing(
  servingName: string,
  gramsRaw: string,
  row: number,
): FoodServing | null {
  const name = servingName.trim();
  const gramsText = gramsRaw.trim();

  if (!name && !gramsText) {
    return null;
  }

  if (!name || !gramsText) {
    throw new Error(
      `Row ${row}: serving_name and grams_per_unit must both be set, or both left empty`,
    );
  }

  const grams_per_unit = Number(gramsText);
  if (!Number.isFinite(grams_per_unit) || grams_per_unit <= 0) {
    throw new Error(`Row ${row}: invalid grams_per_unit "${gramsRaw}"`);
  }

  return { name, grams_per_unit };
}

export function foodsToCsv(foods: Food[]): string {
  const header = FOOD_CSV_HEADERS.join(",");
  const rows = foods.map((food) =>
    [
      escapeCsvCell(food.name),
      escapeCsvCell(food.brand),
      escapeCsvCell(food.carbs),
      escapeCsvCell(food.fat),
      escapeCsvCell(food.fiber),
      escapeCsvCell(food.sugar),
      escapeCsvCell(food.protein),
      escapeCsvCell(food.calories),
      escapeCsvCell(food.serving?.name ?? ""),
      escapeCsvCell(food.serving?.grams_per_unit ?? ""),
    ].join(","),
  );
  return [header, ...rows].join("\n");
}

export function parseFoodsCsv(text: string): {
  foods: FoodImportInput[];
  errors: string[];
} {
  const lines = text
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { foods: [], errors: ["CSV is empty."] };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.toLowerCase());

  const missingRequired = FOOD_CSV_REQUIRED_HEADERS.filter(
    (h) => !headers.includes(h),
  );

  if (missingRequired.length > 0) {
    return {
      foods: [],
      errors: [`Missing required columns: ${missingRequired.join(", ")}`],
    };
  }

  const indexByHeader = Object.fromEntries(
    FOOD_CSV_REQUIRED_HEADERS.map((h) => [h, headers.indexOf(h)]),
  ) as Record<RequiredCsvHeader, number>;

  const servingNameIndex = headers.indexOf("serving_name");
  const gramsPerUnitIndex = headers.indexOf("grams_per_unit");

  const foods: FoodImportInput[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i++) {
    const rowNumber = i + 1;
    const cells = splitCsvLine(lines[i]);

    try {
      const name = cells[indexByHeader.name] ?? "";
      const brand = cells[indexByHeader.brand] ?? "";
      if (!name) {
        throw new Error(`Row ${rowNumber}: missing name`);
      }

      const serving = parseOptionalServing(
        servingNameIndex >= 0 ? (cells[servingNameIndex] ?? "") : "",
        gramsPerUnitIndex >= 0 ? (cells[gramsPerUnitIndex] ?? "") : "",
        rowNumber,
      );

      foods.push({
        name,
        brand,
        carbs: parseNumber(cells[indexByHeader.carbs] ?? "", "carbs", rowNumber),
        fat: parseNumber(cells[indexByHeader.fat] ?? "", "fat", rowNumber),
        fiber: parseNumber(cells[indexByHeader.fiber] ?? "", "fiber", rowNumber),
        sugar: parseNumber(cells[indexByHeader.sugar] ?? "", "sugar", rowNumber),
        protein: parseNumber(
          cells[indexByHeader.protein] ?? "",
          "protein",
          rowNumber,
        ),
        calories_100g: parseNumber(
          cells[indexByHeader.calories_100g] ?? "",
          "calories_100g",
          rowNumber,
        ),
        serving,
      });
    } catch (error) {
      errors.push(error instanceof Error ? error.message : `Row ${rowNumber}: invalid`);
    }
  }

  return { foods, errors };
}

export function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

const MEAL_CSV_HEADERS = [
  "meal_name",
  "food_name",
  "brand",
  "target_calories",
  "carbs",
  "fat",
  "fiber",
  "sugar",
  "protein",
] as const;

const DAY_CSV_HEADERS = [
  "day_name",
  "meal_name",
  "food_name",
  "brand",
  "target_calories",
  "carbs",
  "fat",
  "fiber",
  "sugar",
  "protein",
] as const;

export function mealToCsv(meal: Pick<Meal, "name" | "items">): string {
  const header = MEAL_CSV_HEADERS.join(",");
  const rows = meal.items.map((item) =>
    [
      escapeCsvCell(meal.name),
      escapeCsvCell(item.foodName),
      escapeCsvCell(item.brand),
      escapeCsvCell(item.targetCalories),
      escapeCsvCell(item.carbs),
      escapeCsvCell(item.fat),
      escapeCsvCell(item.fiber),
      escapeCsvCell(item.sugar),
      escapeCsvCell(item.protein),
    ].join(","),
  );
  return [header, ...rows].join("\n");
}

export function dayToCsv(day: Pick<Day, "name" | "meals">): string {
  const header = DAY_CSV_HEADERS.join(",");
  const rows = day.meals.flatMap((meal) =>
    meal.items.map((item) =>
      [
        escapeCsvCell(day.name),
        escapeCsvCell(meal.mealName),
        escapeCsvCell(item.foodName),
        escapeCsvCell(item.brand),
        escapeCsvCell(item.targetCalories),
        escapeCsvCell(item.carbs),
        escapeCsvCell(item.fat),
        escapeCsvCell(item.fiber),
        escapeCsvCell(item.sugar),
        escapeCsvCell(item.protein),
      ].join(","),
    ),
  );
  return [header, ...rows].join("\n");
}
