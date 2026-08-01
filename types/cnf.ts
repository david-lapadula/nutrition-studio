export type CnfFood = {
  food_code: number;
  food_description: string;
};

export type CnfNutrient = {
  food_code: number;
  nutrient_value: number;
  standard_error: number;
  number_observation: number;
  nutrient_name_id: number;
  nutrient_web_name: string;
  nutrient_source_id: number;
};

export type CnfMacroSummary = {
  amountG: number;
  calories: number;
  carbs: number;
  fat: number;
  fiber: number;
  protein: number;
  sugar: number;
};

const MACRO_MAP: Record<string, keyof Omit<CnfMacroSummary, "amountG">> = {
  "Energy (kcal)": "calories",
  Carbohydrate: "carbs",
  "Total Fat": "fat",
  "Fibre, total dietary": "fiber",
  Protein: "protein",
  "Sugars, total": "sugar",
};

export function summarizeMacros(nutrients: CnfNutrient[]): CnfMacroSummary {
  const summary: CnfMacroSummary = {
    amountG: 100,
    calories: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    protein: 0,
    sugar: 0,
  };

  for (const nutrient of nutrients) {
    const key = MACRO_MAP[nutrient.nutrient_web_name];
    if (key) {
      summary[key] = nutrient.nutrient_value;
    }
  }

  return summary;
}
