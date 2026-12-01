"use client";

import Image from "next/image";
import Link from "next/link";
import type { YouTubeCreator } from "@/lib/youtube/creators";
import { CreatorChannel } from "./creator-channel";
import { CreatorFollowButton } from "./creator-follow-button";

export function CreatorProfile({ creator }: { creator: YouTubeCreator }) {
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
              className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border border-border-strong bg-panel sm:h-24 sm:w-24"
            >
              <Image
                src={creator.avatarUrl}
                alt={`${creator.name} profile`}
                fill
                sizes="96px"
                className="object-cover"
              />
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
            <CreatorFollowButton creatorSlug={creator.slug} />
          </div>
          <p className="mt-5 max-w-2xl text-xs leading-6 text-secondary">
            {creator.bio}
          </p>
          <a
            href={creator.channelUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-block text-[9px] tracking-[0.12em] text-muted underline decoration-border underline-offset-4 transition hover:text-accent-foreground"
          >
            CHANNEL · YOUTUBE
          </a>
        </div>
      </section>

      <CreatorChannel creator={creator} />
    </main>
  );
}
