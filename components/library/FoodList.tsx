"use client";

import { Download, Trash2 } from "lucide-react";
import type { Food } from "@/types/food";

type FoodListProps = {
  foods: Food[];
  total: number;
  page: number;
  pageSize: number;
  selectedIds: Set<string>;
  loading: boolean;
  deletingId: string | null;
  onToggle: (id: string) => void;
  onTogglePage: (ids: string[], select: boolean) => void;
  onPageChange: (page: number) => void;
  onExportSelected: () => void;
  onExportAllPage: () => void;
  onDelete: (food: Food) => void;
};

function formatNutrient(value: number) {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export default function FoodList({
  foods,
  total,
  page,
  pageSize,
  selectedIds,
  loading,
  deletingId,
  onToggle,
  onTogglePage,
  onPageChange,
  onExportSelected,
  onExportAllPage,
  onDelete,
}: FoodListProps) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const pageIds = foods.map((food) => food.id);
  const allPageSelected =
    pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
  const selectedCount = selectedIds.size;
  const rangeStart = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(page * pageSize, total);

  return (
    <section className="rounded-3xl bg-surface/85 px-5 py-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-semibold text-brand">
            Food library
          </h2>
          <p className="mt-1 text-sm text-muted">
            {total === 0
              ? "No foods yet."
              : `Showing ${rangeStart}–${rangeEnd} of ${total}`}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onExportSelected}
            disabled={selectedCount === 0}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-brand/10 bg-background/50 px-3.5 py-2 text-sm font-medium text-brand transition-colors hover:bg-mist/60 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Export selected{selectedCount > 0 ? ` (${selectedCount})` : ""}
          </button>
          <button
            type="button"
            onClick={onExportAllPage}
            disabled={foods.length === 0}
            className="inline-flex items-center gap-1.5 rounded-2xl bg-accent px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Download className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Export page
          </button>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-2xl border border-brand/8">
        <table className="w-full min-w-[780px] border-collapse text-left text-sm">
          <thead className="bg-mist/50 text-muted">
            <tr>
              <th className="px-3 py-3 font-medium">
                <input
                  type="checkbox"
                  checked={allPageSelected}
                  onChange={(e) => onTogglePage(pageIds, e.target.checked)}
                  aria-label="Select all foods on this page"
                  className="h-4 w-4 accent-[var(--accent)]"
                  disabled={foods.length === 0}
                />
              </th>
              <th className="px-3 py-3 font-medium">Name</th>
              <th className="px-3 py-3 font-medium">Brand</th>
              <th className="px-3 py-3 font-medium">Weight</th>
              <th className="px-3 py-3 font-medium">Cal</th>
              <th className="px-3 py-3 font-medium">Carbs</th>
              <th className="px-3 py-3 font-medium">Fat</th>
              <th className="px-3 py-3 font-medium">Fiber</th>
              <th className="px-3 py-3 font-medium">Sugar</th>
              <th className="px-3 py-3 font-medium">Protein</th>
              <th className="px-3 py-3 font-medium">Serving</th>
              <th className="px-3 py-3 font-medium">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={12} className="px-3 py-8 text-center text-muted">
                  Loading foods…
                </td>
              </tr>
            ) : foods.length === 0 ? (
              <tr>
                <td colSpan={12} className="px-3 py-8 text-center text-muted">
                  Add a food or import a CSV to get started.
                </td>
              </tr>
            ) : (
              foods.map((food) => (
                <tr
                  key={food.id}
                  className="border-t border-brand/6 odd:bg-background/25"
                >
                  <td className="px-3 py-3">
                    <input
                      type="checkbox"
                      checked={selectedIds.has(food.id)}
                      onChange={() => onToggle(food.id)}
                      aria-label={`Select ${food.name}`}
                      className="h-4 w-4 accent-[var(--accent)]"
                    />
                  </td>
                  <td className="px-3 py-3 font-medium text-brand">{food.name}</td>
                  <td className="px-3 py-3 text-muted">{food.brand || "—"}</td>
                  <td className="px-3 py-3 tabular-nums text-foreground/90">
                    {formatNutrient(food.grams)}g
                  </td>
                  <td className="px-3 py-3 tabular-nums font-medium text-brand">
                    {formatNutrient(food.calories)}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-foreground/90">
                    {formatNutrient(food.carbs)}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-foreground/90">
                    {formatNutrient(food.fat)}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-foreground/90">
                    {formatNutrient(food.fiber)}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-foreground/90">
                    {formatNutrient(food.sugar)}
                  </td>
                  <td className="px-3 py-3 tabular-nums text-foreground/90">
                    {formatNutrient(food.protein)}
                  </td>
                  <td className="px-3 py-3 text-muted">
                    {food.serving
                      ? `${food.serving.name} (${formatNutrient(food.serving.grams_per_unit)}g)`
                      : "—"}
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => onDelete(food)}
                      disabled={deletingId === food.id}
                      className="rounded-xl p-2 text-muted transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-45"
                      aria-label={`Delete ${food.name}`}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1 || loading}
          className="rounded-2xl border border-brand/10 bg-background/50 px-3.5 py-2 text-sm font-medium text-brand transition-colors hover:bg-mist/60 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Previous
        </button>
        <p className="text-sm text-muted">
          Page {page} of {totalPages}
        </p>
        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages || loading}
          className="rounded-2xl border border-brand/10 bg-background/50 px-3.5 py-2 text-sm font-medium text-brand transition-colors hover:bg-mist/60 disabled:cursor-not-allowed disabled:opacity-45"
        >
          Next
        </button>
      </div>
    </section>
  );
}
