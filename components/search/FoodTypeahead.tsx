"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import type { CnfFood } from "@/types/cnf";

type FoodTypeaheadProps = {
  foods: CnfFood[];
  loading: boolean;
  disabled?: boolean;
  onSelect: (food: CnfFood) => void;
};

const MAX_RESULTS = 40;

export default function FoodTypeahead({
  foods,
  loading,
  disabled = false,
  onSelect,
}: FoodTypeaheadProps) {
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return foods
      .filter((food) => food.food_description.toLowerCase().includes(q))
      .slice(0, MAX_RESULTS);
  }, [foods, query]);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
        setActiveIndex(-1);
      }
    }
    document.addEventListener("mousedown", handlePointerDown);
    return () => document.removeEventListener("mousedown", handlePointerDown);
  }, []);

  function selectFood(food: CnfFood) {
    setQuery(food.food_description);
    setOpen(false);
    setActiveIndex(-1);
    onSelect(food);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (matches.length === 0) return;
      if (!open) setOpen(true);
      setActiveIndex((i) => (i < 0 ? 0 : Math.min(i + 1, matches.length - 1)));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (matches.length === 0) return;
      if (!open) setOpen(true);
      setActiveIndex((i) =>
        i < 0 ? matches.length - 1 : Math.max(i - 1, 0),
      );
    } else if (event.key === "Enter" && activeIndex >= 0 && matches[activeIndex]) {
      event.preventDefault();
      selectFood(matches[activeIndex]);
    } else if (event.key === "Escape") {
      setOpen(false);
      setActiveIndex(-1);
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <label htmlFor="food-typeahead" className="sr-only">
        Search foods
      </label>
      <input
        id="food-typeahead"
        type="search"
        role="combobox"
        aria-expanded={open && matches.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          activeIndex >= 0 ? `${listId}-option-${activeIndex}` : undefined
        }
        autoComplete="off"
        disabled={disabled || loading}
        value={query}
        placeholder={loading ? "Loading foods…" : "Start typing a food…"}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onFocus={() => {
          if (query.trim()) setOpen(true);
        }}
        onKeyDown={onKeyDown}
        className="w-full rounded-2xl border border-brand/10 bg-surface/90 px-4 py-3 text-brand outline-none transition-[border-color,background-color] placeholder:text-muted/70 focus:border-accent/40 focus:bg-surface disabled:opacity-60"
      />

      {open && query.trim() && !loading ? (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-30 mt-2 max-h-72 w-full overflow-auto rounded-2xl border border-brand/10 bg-surface py-1 shadow-[0_12px_40px_rgba(58,66,60,0.08)]"
        >
          {matches.length === 0 ? (
            <li className="px-4 py-3 text-sm text-muted">No foods match.</li>
          ) : (
            matches.map((food, index) => (
              <li key={food.food_code} role="presentation">
                <button
                  id={`${listId}-option-${index}`}
                  type="button"
                  role="option"
                  aria-selected={index === activeIndex}
                  className={`block w-full px-4 py-2.5 text-left text-sm transition-colors ${
                    index === activeIndex
                      ? "bg-accent/15 text-brand"
                      : "text-foreground/90 hover:bg-mist/70"
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectFood(food)}
                >
                  {food.food_description}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
    </div>
  );
}
