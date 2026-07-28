import Header from "@/components/ui/Header";
import SearchBar from "@/components/ui/SearchBar";
import BottomNav from "@/components/ui/BottomNav";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background pb-28">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_#ebeae6_0%,_#f3f2ef_50%,_#eceeea_100%)]" />
        <div className="atmosphere-blob absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#d9ddd6]/55 blur-3xl" />
        <div className="atmosphere-blob-delayed absolute -right-16 top-52 h-80 w-80 rounded-full bg-[#cfd8d0]/40 blur-3xl" />
        <div className="atmosphere-glow absolute bottom-40 left-1/4 h-64 w-64 rounded-full bg-[#e2ddd4]/45 blur-3xl" />
      </div>

      <Header />

      <div className="relative z-10 mx-auto w-full max-w-lg px-5">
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
      </div>

      <BottomNav />
    </main>
  );
}
