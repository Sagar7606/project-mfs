import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";
import { DemoModeControls } from "./demo-mode-controls";

type CinemaPageFrameProps = {
  children: ReactNode;
  attribution?: {
    label: string;
    href?: string;
  };
};

export function CinemaPageFrame({
  children,
  attribution = {
    label: "Movie data provided by TMDB",
    href: "https://www.themoviedb.org/",
  },
}: CinemaPageFrameProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border-subtle bg-background">
        <div className="mx-auto flex h-[76px] max-w-[1240px] items-center justify-between gap-5 px-4 sm:px-7 lg:px-10">
          <Link href="/" aria-label="FELLAS home" className="shrink-0">
            <span className="sm:hidden">
              <Logo compact />
            </span>
            <span className="hidden sm:block">
              <Logo />
            </span>
          </Link>
          <div className="flex items-center gap-3 sm:gap-4">
            <Link
              href="/following"
              className="border-b border-border pb-1 text-[9px] text-secondary transition hover:border-accent-hover hover:text-accent-foreground sm:text-[10px]"
            >
              Following
            </Link>
            <Link
              href="/#movies"
              className="hidden border-b border-border pb-1 text-[10px] text-secondary transition hover:border-accent-hover hover:text-accent-foreground sm:block"
            >
              Discover films
            </Link>
            <ThemeToggle compact />
            <DemoModeControls />
          </div>
        </div>
      </header>
      {children}
      <footer className="border-t border-border-subtle">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-4 px-4 py-7 text-[9px] tracking-[0.12em] text-muted sm:px-7 lg:px-10">
          <span>FELLAS · WHERE CINEMA PEOPLE BELONG.</span>
          {attribution.href ? (
            <a
              href={attribution.href}
              target="_blank"
              rel="noreferrer"
              className="underline decoration-border underline-offset-4 hover:text-accent-foreground"
            >
              {attribution.label}
            </a>
          ) : (
            <span>{attribution.label}</span>
          )}
        </div>
      </footer>
    </div>
  );
}
