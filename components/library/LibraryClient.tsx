"use client";

import { useCallback, useEffect, useState } from "react";
import CsvImport from "@/components/library/CsvImport";
import FoodForm from "@/components/library/FoodForm";
import FoodList from "@/components/library/FoodList";
import {
  DEFAULT_PAGE_SIZE,
  deleteFood,
  fetchFoods,
  fetchFoodsByIds,
} from "@/lib/api/foods";
import { downloadCsv, foodsToCsv } from "@/lib/csv";
import type { Food } from "@/types/food";

export default function LibraryClient() {
  const [foods, setFoods] = useState<Food[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [exportError, setExportError] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadPage = useCallback(async (nextPage: number) => {
    setLoading(true);
    try {
      const result = await fetchFoods({
        page: nextPage,
        pageSize: DEFAULT_PAGE_SIZE,
      });
      setFoods(result.items);
      setTotal(result.total);
      setPage(result.page);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadPage(1);
  }, [loadPage]);

  function refresh() {
    void loadPage(1);
    setSelectedIds(new Set());
  }

  function toggle(id: string) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function togglePage(ids: string[], select: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (select) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  async function exportSelected() {
    setExportError(null);
    if (selectedIds.size === 0) return;

    try {
      const selected = await fetchFoodsByIds([...selectedIds]);
      if (selected.length === 0) {
        setExportError("No selected foods found.");
        return;
      }
      downloadCsv("foods-selected.csv", foodsToCsv(selected));
    } catch {
      setExportError("Could not export selected foods.");
    }
  }

  function exportPage() {
    setExportError(null);
    if (foods.length === 0) return;
    downloadCsv(`foods-page-${page}.csv`, foodsToCsv(foods));
  }

  async function handleDelete(food: Food) {
    const confirmed = window.confirm(
      `Delete “${food.name}” from the library? This cannot be undone.`,
    );
    if (!confirmed) return;

    setDeleteError(null);
    setDeletingId(food.id);
    try {
      await deleteFood(food.id);
      setSelectedIds((current) => {
        const next = new Set(current);
        next.delete(food.id);
        return next;
      });

      const nextTotal = total - 1;
      const totalPages = Math.max(1, Math.ceil(nextTotal / DEFAULT_PAGE_SIZE));
      const nextPage = Math.min(page, totalPages);
      await loadPage(nextPage);
    } catch {
      setDeleteError(`Could not delete “${food.name}”.`);
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div className="space-y-6 pb-4 pt-8">
      <section>
        <h1 className="animate-rise font-display text-2xl font-medium leading-snug text-foreground sm:text-3xl">
          Library
        </h1>
        <p className="animate-rise-delay-1 mt-2 max-w-xl text-base leading-relaxed text-muted">
          Import, add, browse, and export foods. Each food stores weight plus
          calories and macros for that amount.
        </p>
      </section>

      <div className="animate-rise-delay-2 space-y-5">
        <CsvImport onImported={refresh} />
        <FoodForm onCreated={refresh} />
        <FoodList
          foods={foods}
          total={total}
          page={page}
          pageSize={DEFAULT_PAGE_SIZE}
          selectedIds={selectedIds}
          loading={loading}
          deletingId={deletingId}
          onToggle={toggle}
          onTogglePage={togglePage}
          onPageChange={(next) => void loadPage(next)}
          onExportSelected={() => void exportSelected()}
          onExportAllPage={exportPage}
          onDelete={(food) => void handleDelete(food)}
        />
        {exportError ? (
          <p className="text-sm text-red-700/80" role="alert">
            {exportError}
          </p>
        ) : null}
        {deleteError ? (
          <p className="text-sm text-red-700/80" role="alert">
            {deleteError}
          </p>
        ) : null}
      </div>
    </div>
  );
}
