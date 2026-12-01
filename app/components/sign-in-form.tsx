"use client";

import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";

export function SignInForm({
  nextPath,
  callbackError,
  configurationError,
}: {
  nextPath: string;
  callbackError: boolean;
  configurationError: boolean;
}) {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    try {
      const supabase = createClient();
      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("next", nextPath);
      const { error: signInError } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: callback.toString(),
          shouldCreateUser: true,
        },
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      setSent(true);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "FELLAS sign-in is currently unavailable.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-[65vh] max-w-[680px] items-center px-4 py-16 sm:px-7 lg:px-10">
      <section className="w-full border border-border-subtle bg-surface p-6 sm:p-10">
        <p className="text-[9px] tracking-[0.2em] text-accent-foreground">
          FELLAS · YOUR CREATOR COMMUNITY
        </p>
        <h1 className="mt-4 font-serif text-4xl tracking-[-0.04em] text-foreground sm:text-5xl">
          Sign in to follow.
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-6 text-secondary">
          We&apos;ll email you a secure sign-in link. You can use the same flow
          to create a FELLAS account.
        </p>

        {configurationError && (
          <p role="alert" className="mt-6 text-xs text-warning">
            FELLAS sign-in is unavailable until Supabase is configured in the
            deployment environment.
          </p>
        )}
        {callbackError && (
          <p role="alert" className="mt-6 text-xs text-warning">
            That sign-in link could not be verified. Request a fresh link and
            try again.
          </p>
        )}
        {sent ? (
          <p role="status" className="mt-8 border-t border-border-subtle pt-5 text-sm text-foreground">
            Check your inbox for a secure sign-in link.
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8">
            <label
              htmlFor="sign-in-email"
              className="text-[9px] tracking-[0.14em] text-muted"
            >
              EMAIL ADDRESS
            </label>
            <input
              id="sign-in-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2 h-12 w-full border-b border-border bg-transparent px-1 text-sm text-foreground outline-none placeholder:text-muted focus:border-accent"
              placeholder="you@example.com"
            />
            {error && (
              <p role="alert" className="mt-4 text-xs text-warning">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={pending}
              className="mt-6 border border-accent bg-accent px-5 py-3 text-xs font-medium text-black transition hover:bg-accent-hover disabled:cursor-wait disabled:opacity-60"
            >
              {pending ? "Sending link…" : "Email me a sign-in link"}
            </button>
          </form>
        )}
      </section>
    </main>
  );
}
