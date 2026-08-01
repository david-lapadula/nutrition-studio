import Link from "next/link";
import { Leaf } from "lucide-react";

export default function Header() {
  return (
    <header className="relative z-20 border-b border-brand/8 bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-3xl items-center px-5">
        <Link
          href="/"
          className="group flex items-center gap-2.5 text-brand transition-opacity hover:opacity-80"
          aria-label="Nutrition Studio home"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent transition-colors group-hover:bg-accent/25">
            <Leaf className="h-4 w-4" strokeWidth={2} aria-hidden />
          </span>
          <span className="font-display text-lg font-semibold tracking-tight">
            Nutrition Studio
          </span>
        </Link>
      </div>
    </header>
  );
}
