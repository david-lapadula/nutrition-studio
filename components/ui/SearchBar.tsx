export default function SearchBar() {
  return (
    <div className="flex w-full max-w-xl gap-2" role="search">
      <label htmlFor="food-search" className="sr-only">
        Search foods
      </label>
      <input
        id="food-search"
        type="search"
        name="q"
        placeholder="Search foods…"
        className="min-w-0 flex-1 rounded-2xl border border-brand/10 bg-surface/90 px-4 py-3 text-brand outline-none transition-[border-color,background-color] placeholder:text-muted/70 focus:border-accent/40 focus:bg-surface"
      />
      <button
        type="button"
        className="shrink-0 rounded-2xl bg-accent px-5 py-3 font-medium text-white transition-colors hover:bg-accent-hover"
      >
        Search
      </button>
    </div>
  );
}
