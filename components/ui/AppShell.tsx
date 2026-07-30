import type { ReactNode } from "react";
import Header from "@/components/ui/Header";
import BottomNav from "@/components/ui/BottomNav";

type AppShellProps = {
  children: ReactNode;
  wide?: boolean;
};

export default function AppShell({ children, wide = false }: AppShellProps) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background pb-28">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#ebeae6_0%,_#f3f2ef_50%,_#eceeea_100%)]" />
        <div className="atmosphere-blob absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#d9ddd6]/55 blur-3xl" />
        <div className="atmosphere-blob-delayed absolute -right-16 top-52 h-80 w-80 rounded-full bg-[#cfd8d0]/40 blur-3xl" />
        <div className="atmosphere-glow absolute bottom-40 left-1/4 h-64 w-64 rounded-full bg-[#e2ddd4]/45 blur-3xl" />
      </div>

      <Header />

      <div
        className={`relative z-10 mx-auto w-full px-5 ${
          wide ? "max-w-3xl" : "max-w-lg"
        }`}
      >
        {children}
      </div>

      <BottomNav />
    </main>
  );
}
