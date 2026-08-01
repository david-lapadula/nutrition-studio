import { summarizeMacros, type CnfFood, type CnfNutrient } from "@/types/cnf";

type NutritionPanelProps = {
  food: CnfFood | null;
  nutrients: CnfNutrient[] | null;
  loading: boolean;
  error: string | null;
};

function formatValue(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(2);
}

export default function NutritionPanel({
  food,
  nutrients,
  loading,
  error,
}: NutritionPanelProps) {
  if (!food && !loading && !error) {
    return (
      <section className="rounded-3xl bg-surface/85 px-5 py-6 text-sm text-muted">
        Select a food to see nutrition data (per 100g).
      </section>
    );
  }

  if (loading) {
    return (
      <section className="rounded-3xl bg-surface/85 px-5 py-6 text-sm text-muted">
        Loading nutrition data…
      </section>
    );
  }

  if (error) {
    return (
      <section className="rounded-3xl bg-surface/85 px-5 py-6 text-sm text-red-700/80" role="alert">
        {error}
      </section>
    );
  }

  if (!food || !nutrients) return null;

  const macros = summarizeMacros(nutrients);
  const sorted = [...nutrients].sort((a, b) =>
    a.nutrient_web_name.localeCompare(b.nutrient_web_name),
  );

  const macroCards = [
    { label: "Calories", value: macros.calories, unit: "kcal" },
    { label: "Protein", value: macros.protein, unit: "g" },
    { label: "Carbs", value: macros.carbs, unit: "g" },
    { label: "Fat", value: macros.fat, unit: "g" },
    { label: "Fiber", value: macros.fiber, unit: "g" },
    { label: "Sugar", value: macros.sugar, unit: "g" },
  ];

  return (
    <section className="rounded-3xl bg-surface/85 px-5 py-5">
      <h2 className="font-display text-lg font-semibold text-brand">{food.food_description}</h2>
      <p className="mt-1 text-sm text-muted">
        Per {macros.amountG}g
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
        {macroCards.map((item) => (
          <div
            key={item.label}
            className="rounded-2xl bg-background/45 px-3.5 py-3"
          >
            <p className="text-xs tracking-wide text-muted">{item.label}</p>
            <p className="mt-1 font-display text-xl font-semibold text-brand">
              {formatValue(item.value)}
              <span className="ml-1 text-sm font-sans font-normal text-muted">
                {item.unit}
              </span>
            </p>
          </div>
        ))}
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-medium text-brand">All nutrients</h3>
        <div className="mt-2 max-h-80 overflow-auto rounded-2xl border border-brand/8">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 bg-mist/80 text-muted backdrop-blur-sm">
              <tr>
                <th className="px-3 py-2.5 font-medium">Nutrient</th>
                <th className="px-3 py-2.5 font-medium">Value</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((nutrient) => (
                <tr
                  key={nutrient.nutrient_name_id}
                  className="border-t border-brand/6 odd:bg-background/25"
                >
                  <td className="px-3 py-2 text-foreground/90">
                    {nutrient.nutrient_web_name}
                  </td>
                  <td className="px-3 py-2 tabular-nums text-brand">
                    {formatValue(nutrient.nutrient_value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
