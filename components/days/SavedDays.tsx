"use client";

import { Copy, Download, FolderOpen, Trash2 } from "lucide-react";
import { copyCsv, dayToCsv, downloadCsv } from "@/lib/csv";
import { totalsFromItems } from "@/types/meal";
import type { Day } from "@/types/day";
import { useState } from "react";

type SavedDaysProps = {
  days: Day[];
  loading: boolean;
  deletingId: string | null;
  onLoad: (day: Day) => void;
  onDelete: (day: Day) => void;
};

export default function SavedDays({
  days,
  loading,
  deletingId,
  onLoad,
  onDelete,
}: SavedDaysProps) {
  const [copyStatus, setCopyStatus] = useState<string | null>(null);

  async function handleCopy(day: Day) {
    try {
      await copyCsv(dayToCsv(day));
      setCopyStatus(`Copied “${day.name}”.`);
    } catch {
      setCopyStatus("Could not copy.");
    }
  }

  return (
    <section className="rounded-3xl bg-surface/85 px-5 py-5">
      <h2 className="font-display text-lg font-semibold text-brand">
        Saved days
      </h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        Load a day to edit it, export or copy CSV, or delete it.
      </p>

      <ul className="mt-4 space-y-2.5">
        {loading ? (
          <li className="rounded-2xl bg-background/35 px-4 py-6 text-center text-sm text-muted">
            Loading days…
          </li>
        ) : days.length === 0 ? (
          <li className="rounded-2xl bg-background/35 px-4 py-6 text-center text-sm text-muted">
            No saved days yet.
          </li>
        ) : (
          days.map((day) => {
            const totals = totalsFromItems(
              day.meals.flatMap((entry) => entry.meal.items),
            );
            return (
              <li
                key={day.id}
                className="rounded-2xl bg-background/35 px-4 py-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-medium text-brand">{day.name}</p>
                    <p className="mt-0.5 text-sm text-muted">
                      {day.meals.length} meal
                      {day.meals.length === 1 ? "" : "s"} ·{" "}
                      {Math.round(totals.calories)} kcal ·{" "}
                      {new Date(day.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onLoad(day)}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-brand/10 bg-surface/90 px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
                    >
                      <FolderOpen className="h-4 w-4" strokeWidth={1.75} />
                      Load
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          `${day.name.replace(/\s+/g, "-").toLowerCase()}.csv`,
                          dayToCsv(day),
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-2xl bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                    >
                      <Download className="h-4 w-4" strokeWidth={1.75} />
                      CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCopy(day)}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-brand/10 bg-surface/90 px-3 py-1.5 text-sm font-medium text-brand transition-colors hover:bg-mist/60"
                    >
                      <Copy className="h-4 w-4" strokeWidth={1.75} />
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(day)}
                      disabled={deletingId === day.id}
                      className="inline-flex items-center gap-1.5 rounded-2xl border border-brand/10 bg-surface/90 px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-45"
                      aria-label={`Delete ${day.name}`}
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            );
          })
        )}
      </ul>

      {copyStatus ? (
        <p className="mt-3 text-sm text-accent" role="status">
          {copyStatus}
        </p>
      ) : null}
    </section>
  );
}
