import AppShell from "@/components/ui/AppShell";
import MealsClient from "@/components/meals/MealsClient";

export default function MealsPage() {
  return (
    <AppShell wide>
      <MealsClient />
    </AppShell>
  );
}
