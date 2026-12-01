"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import type { YouTubeCreator } from "@/lib/youtube/creators";
import { CreatorChannel } from "./creator-channel";

const FOLLOWED_CREATORS_KEY = "fellas-followed-youtube-creators";
const FOLLOWED_CREATORS_CHANGE = "fellas-followed-creators-change";

function readFollowedCreators() {
  const value: unknown = JSON.parse(
    localStorage.getItem(FOLLOWED_CREATORS_KEY) ?? "[]",
  );
  return Array.isArray(value)
    ? value.filter((slug): slug is string => typeof slug === "string")
    : [];
}

function subscribeToFollowedCreators(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(FOLLOWED_CREATORS_CHANGE, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(FOLLOWED_CREATORS_CHANGE, callback);
  };
}

function getFollowStatus(slug: string) {
  try {
    return JSON.stringify({
      following: readFollowedCreators().includes(slug),
      storageError: false,
    });
  } catch {
    return JSON.stringify({ following: false, storageError: true });
  }
}

export function CreatorProfile({ creator }: { creator: YouTubeCreator }) {
  const [storageWriteError, setStorageWriteError] = useState(false);
  const followStatus: { following: boolean; storageError: boolean } = JSON.parse(
    useSyncExternalStore(
      subscribeToFollowedCreators,
      () => getFollowStatus(creator.slug),
      () => JSON.stringify({ following: false, storageError: false }),
    ),
  );

  function toggleFollowing() {
    const nextFollowing = !followStatus.following;

    try {
      const current = readFollowedCreators().filter(
        (slug) => slug !== creator.slug,
      );
      if (nextFollowing) current.push(creator.slug);
      localStorage.setItem(FOLLOWED_CREATORS_KEY, JSON.stringify(current));
      setStorageWriteError(false);
      window.dispatchEvent(new Event(FOLLOWED_CREATORS_CHANGE));
    } catch {
      setStorageWriteError(true);
    }
  }

  return (
    <main className="min-h-screen">
      <section className="border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-7 sm:py-14 lg:px-10 lg:py-16">
          <Link
            href="/#creators"
            className="text-[10px] text-muted transition hover:text-accent-foreground"
          >
            ← All creators
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-5 sm:gap-7">
            <div
              role="img"
              aria-label="Profile image placeholder for Stupid One"
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-border-strong bg-panel font-serif text-2xl text-accent-foreground sm:h-24 sm:w-24"
            >
              SO
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[9px] tracking-[0.2em] text-muted">
                YOUTUBE CREATOR
              </p>
              <h1 className="mt-2 font-serif text-4xl tracking-[-0.04em] text-foreground sm:text-5xl">
                {creator.name}
              </h1>
              <p className="mt-2 text-sm text-secondary">
                {creator.handle}
              </p>
            </div>
            <button
              type="button"
              aria-pressed={followStatus.following}
              onClick={toggleFollowing}
              className="min-w-28 border border-border-strong px-5 py-3 text-[11px] text-foreground transition hover:border-accent-hover hover:text-accent-foreground"
            >
              {followStatus.following ? "Following" : "Follow"}
            </button>
          </div>
          {(followStatus.storageError || storageWriteError) && (
            <p role="status" className="mt-4 text-xs text-warning">
              Follow status could not be saved in this browser.
            </p>
          )}
        </div>
      </section>

      <CreatorChannel creator={creator} />
    </main>
  );
}
