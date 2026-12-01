"use client";

import Link from "next/link";
import { useDemoMode } from "./demo-mode-provider";

export function DemoModeControls() {
  const {
    isDemoMode,
    isHydrated,
    storageError,
    exitDemoMode,
  } = useDemoMode();

  if (!isHydrated) {
    return <span aria-hidden="true" className="h-8 w-20 animate-pulse bg-panel" />;
  }

  return (
    <div className="flex items-center gap-2">
      {isDemoMode ? (
        <>
          <div className="hidden text-right sm:block">
            <p className="text-[9px] leading-4 text-foreground">
              FELLAS Demo User
            </p>
            <p className="text-[8px] tracking-[0.12em] text-accent-foreground">
              DEMO MODE
            </p>
          </div>
          <span
            aria-label="FELLAS Demo User, Demo Mode"
            className="border border-accent/50 px-2 py-1 text-[9px] tracking-[0.1em] text-accent-foreground sm:hidden"
          >
            DEMO
          </span>
          <button
            type="button"
            onClick={exitDemoMode}
            className="border-b border-border-strong px-1 py-2 text-[9px] text-secondary transition hover:border-accent-hover hover:text-accent-foreground sm:px-2 sm:text-[10px]"
          >
            Exit Demo
          </button>
        </>
      ) : (
        <Link
          href="/sign-in"
          aria-label="Enter Demo Mode"
          className="border border-accent bg-accent px-2 py-2 text-[9px] text-black transition hover:bg-accent-hover sm:px-3 sm:text-[10px]"
        >
          <span className="sm:hidden">Demo</span>
          <span className="hidden sm:inline">Enter Demo Mode</span>
        </Link>
      )}
      {storageError && (
        <span className="sr-only" role="alert">
          {storageError}
        </span>
      )}
    </div>
  );
}
