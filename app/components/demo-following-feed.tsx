"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { getDemoFeedEntries } from "@/lib/creators/demo-feed";
import { getFeaturedCreator } from "@/lib/creators/directory";
import { YouTubeInlinePlayer } from "./youtube-inline-player";
import { YouTubeVideoCard } from "./youtube-video-card";
import { useDemoMode } from "./demo-mode-provider";
import { CinematicImage } from "./cinematic-image";

function DemoModePrompt() {
  return (
    <div className="border border-border-subtle bg-surface p-6 sm:p-8">
      <p className="text-[9px] tracking-[0.18em] text-accent-foreground">
        A FEED THAT FOLLOWS YOUR TASTE
      </p>
      <h2 className="mt-3 font-serif text-2xl text-foreground">
        Make yourself at home.
      </h2>
      <p className="mt-2 max-w-xl text-xs leading-5 text-secondary">
        Enter Demo Mode to follow creators and build a private, browser-only
        feed. No account is created.
      </p>
      <Link
        href="/sign-in?next=%2Ffollowing"
        className="mt-5 inline-flex border border-accent bg-accent px-4 py-3 text-xs text-black transition hover:bg-accent-hover"
      >
        Enter Demo Mode
      </Link>
    </div>
  );
}

function EmptyFollowingState({ compact }: { compact: boolean }) {
  return (
    <div className="relative overflow-hidden border border-border-subtle bg-surface p-6 sm:p-9">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full bg-accent/10 blur-3xl"
      />
      <p className="relative text-[9px] tracking-[0.2em] text-accent-foreground">
        YOUR NEXT SCENE STARTS HERE
      </p>
      <h2 className="relative mt-3 max-w-lg font-serif text-2xl leading-tight text-foreground sm:text-3xl">
        A little quiet before the first follow.
      </h2>
      <p className="relative mt-3 max-w-xl text-xs leading-5 text-secondary">
        Follow a creator to bring their selected videos and portfolio work into
        this feed. Your choices stay in local storage on this browser.
      </p>
      <Link
        href="/#creators"
        className="relative mt-6 inline-flex border border-accent bg-accent px-4 py-3 text-xs text-black transition hover:bg-accent-hover"
      >
        Discover creators
      </Link>
      {compact && (
        <p className="relative mt-4 text-[9px] tracking-[0.12em] text-muted">
          DEMO FEED · NO POSTS HAVE BEEN PUBLISHED
        </p>
      )}
    </div>
  );
}

function FeedEntry({
  entry,
  playing,
  onPlay,
}: {
  entry: ReturnType<typeof getDemoFeedEntries>[number];
  playing: boolean;
  onPlay: () => void;
}) {
  const creator = getFeaturedCreator(entry.creatorSlug);
  if (!creator) return null;

  return (
    <article className="min-w-0 border border-border-subtle bg-surface">
      <header className="flex items-center gap-3 border-b border-border-subtle px-4 py-3">
        <Link
          href={`/creators/${creator.slug}`}
          className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border-subtle bg-panel"
        >
          <Image
            src={creator.avatarUrl}
            alt=""
            fill
            sizes="40px"
            unoptimized
            className="object-cover"
          />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={`/creators/${creator.slug}`}
            className="block truncate text-xs text-foreground transition hover:text-accent-foreground"
          >
            {creator.name}
          </Link>
          <p className="mt-1 text-[8px] tracking-[0.12em] text-muted">
            {creator.category.toUpperCase()}
          </p>
        </div>
        <Link
          href={`/creators/${creator.slug}`}
          className="shrink-0 text-[9px] text-accent-foreground underline decoration-accent/50 underline-offset-4"
        >
          View profile
        </Link>
      </header>

      <div className="p-3 sm:p-4">
        {entry.kind === "video" && entry.video ? (
          playing ? (
            <>
              <div className="relative aspect-video overflow-hidden bg-black">
                <YouTubeInlinePlayer
                  video={entry.video}
                  layout="landscape"
                />
              </div>
              <h3 className="mt-3 break-words font-serif text-base leading-6 text-foreground">
                {entry.title}
              </h3>
              <p className="mt-1 text-[9px] tracking-[0.12em] text-muted">
                {creator.name.toUpperCase()} · YOUTUBE
              </p>
            </>
          ) : (
            <YouTubeVideoCard
              video={entry.video}
              creatorName={creator.name}
              layout="landscape"
              onSelect={onPlay}
            />
          )
        ) : (
          <Link
            href={`/creators/${creator.slug}`}
            className="group block"
          >
            <div className="relative aspect-[16/9] overflow-hidden bg-black">
              {entry.image && (
                <CinematicImage
                  src={entry.image}
                  alt=""
                  className="transition duration-700 group-hover:scale-[1.02]"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
              <span className="absolute bottom-3 left-3 text-[8px] tracking-[0.16em] text-white/85">
                {entry.kind === "sample"
                  ? "FELLAS DEMO · SAMPLE WORK"
                  : "SELECTED FILM PORTFOLIO"}
              </span>
            </div>
            <h3 className="mt-3 font-serif text-lg leading-6 text-foreground transition group-hover:text-accent-foreground">
              {entry.title}
            </h3>
            <p className="mt-1 text-xs leading-5 text-secondary">
              {entry.description}
            </p>
          </Link>
        )}

        {entry.kind === "sample" && (
          <p className="mt-3 border-t border-border-subtle pt-3 text-[8px] tracking-[0.14em] text-accent-foreground">
            ILLUSTRATIVE DEMO CONTENT · NOT A REAL PROJECT
          </p>
        )}
        {entry.kind === "video" && (
          <p className="mt-3 border-t border-border-subtle pt-3 text-[8px] tracking-[0.14em] text-muted">
            SELECTED CHANNEL CONTENT · NO POST DATE OR ACTIVITY IS IMPLIED
          </p>
        )}
      </div>
    </article>
  );
}

export function DemoFollowingFeed({
  compact = false,
}: {
  compact?: boolean;
}) {
  const {
    followedCreatorSlugs,
    isDemoMode,
    isHydrated,
    storageError,
  } = useDemoMode();
  const [playingEntryId, setPlayingEntryId] = useState<string | null>(null);

  if (!isHydrated) {
    return (
      <p role="status" className="border-t border-border-subtle py-6 text-xs text-muted">
        Loading your demo feed…
      </p>
    );
  }

  if (!isDemoMode) return <DemoModePrompt />;

  const entries = getDemoFeedEntries(followedCreatorSlugs);
  const visibleEntries = compact ? entries.slice(0, 3) : entries;

  return (
    <div>
      {!compact && (
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[9px] tracking-[0.2em] text-accent-foreground">
              FELLAS DEMO MODE · FOLLOWING
            </p>
            <h1 className="mt-3 font-serif text-4xl tracking-[-0.04em] text-foreground sm:text-5xl">
              Your cinema, in motion.
            </h1>
            <p className="mt-3 text-xs text-secondary">
              FELLAS Demo User · {followedCreatorSlugs.length}{" "}
              {followedCreatorSlugs.length === 1 ? "creator" : "creators"}{" "}
              followed
            </p>
          </div>
          <Link
            href="/#creators"
            className="border-b border-border pb-2 text-[10px] text-accent-foreground transition hover:border-accent-hover"
          >
            Discover more creators
          </Link>
        </div>
      )}

      {storageError && (
        <p role="alert" className="mb-5 text-xs leading-5 text-warning">
          {storageError}
        </p>
      )}

      {visibleEntries.length === 0 ? (
        <EmptyFollowingState compact={compact} />
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            {visibleEntries.map((entry) => (
              <FeedEntry
                key={entry.id}
                entry={entry}
                playing={playingEntryId === entry.id}
                onPlay={() => setPlayingEntryId(entry.id)}
              />
            ))}
          </div>
          {compact && entries.length > 3 && (
            <Link
              href="/following"
              className="mt-5 inline-block border-b border-border pb-2 text-[10px] text-accent-foreground transition hover:border-accent-hover"
            >
              Open your full Following feed
            </Link>
          )}
        </>
      )}
    </div>
  );
}
