"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoMode } from "./demo-mode-provider";

export function DemoModeEntry({
  nextPath,
}: {
  nextPath: string;
}) {
  const router = useRouter();
  const {
    enterDemoMode,
    exitDemoMode,
    isDemoMode,
    isHydrated,
    storageError,
  } = useDemoMode();

  function enter() {
    enterDemoMode();
    router.replace(nextPath);
  }

  return (
    <main className="mx-auto flex min-h-[72vh] max-w-[900px] items-center px-4 py-12 sm:px-7 lg:px-10">
      <section className="w-full border border-border-subtle bg-surface p-6 sm:p-10">
        <p className="text-[9px] tracking-[0.22em] text-accent-foreground">
          YOUR FELLAS PREVIEW
        </p>
        <h1 className="mt-4 max-w-2xl font-serif text-4xl leading-[1.06] tracking-[-0.04em] text-foreground sm:text-6xl">
          Step into the
          <br />
          <span className="italic text-secondary">cinema community.</span>
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-6 text-secondary">
          Explore creator profiles and build a Following feed in this local
          demo. No email, password, account, or Supabase connection is used.
        </p>

        {isHydrated && isDemoMode ? (
          <div className="mt-8 border-t border-border-subtle pt-6">
            <p className="text-[9px] tracking-[0.16em] text-accent-foreground">
              DEMO MODE · ACTIVE
            </p>
            <p className="mt-2 font-serif text-2xl text-foreground">
              Welcome back, FELLAS Demo User.
            </p>
            <p className="mt-2 text-xs leading-5 text-muted">
              Your demo follows are saved only in this browser.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href={nextPath}
                className="border border-accent bg-accent px-5 py-3 text-xs text-black transition hover:bg-accent-hover"
              >
                Continue exploring
              </Link>
              <button
                type="button"
                onClick={exitDemoMode}
                className="border border-border-strong px-5 py-3 text-xs text-secondary transition hover:border-accent-hover hover:text-accent-foreground"
              >
                Exit Demo
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-8 border-t border-border-subtle pt-6">
            <p className="text-[9px] tracking-[0.16em] text-muted">
              NO ACCOUNT WILL BE CREATED
            </p>
            <button
              type="button"
              disabled={!isHydrated}
              onClick={enter}
              className="mt-4 border border-accent bg-accent px-5 py-3 text-xs text-black transition hover:bg-accent-hover disabled:cursor-wait disabled:opacity-60"
            >
              {isHydrated ? "Enter Demo Mode" : "Loading demo preferences…"}
            </button>
          </div>
        )}

        {storageError && (
          <p role="alert" className="mt-5 text-xs leading-5 text-warning">
            {storageError} Demo Mode is active for this visit, but may not
            persist after you close the browser.
          </p>
        )}
      </section>
    </main>
  );
}
