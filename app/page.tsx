import AppShell from "@/components/ui/AppShell";
import SearchBar from "@/components/ui/SearchBar";

export default function Home() {
  return (
    <AppShell>
      <section className="pt-8">
        <h1 className="animate-rise font-display text-2xl font-medium leading-snug text-foreground sm:text-3xl">
          Build your day, one food at a time.
        </h1>
        <p className="animate-rise-delay-1 mt-2 max-w-sm text-base leading-relaxed text-muted">
          Search the library, shape meals, and keep daily nutrition clear.
        </p>
        <div className="animate-rise-delay-2 mt-6">
          <SearchBar />
        </div>
      </section>
    </AppShell>
  );
}
