import AppShell from "@/components/ui/AppShell";

export default function MealsPage() {
  return (
    <AppShell>
      <section className="pt-8">
        <h1 className="font-display text-2xl font-medium text-foreground sm:text-3xl">
          Meals
        </h1>
        <p className="mt-2 max-w-sm text-base leading-relaxed text-muted">
          Meal building is coming next. For now, manage foods in the library.
        </p>
      </section>
    </AppShell>
  );
}
