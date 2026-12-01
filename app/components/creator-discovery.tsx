"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { creatorCategories, featuredCreators } from "@/lib/creators/directory";
import { CreatorFollowButton } from "./creator-follow-button";

export function CreatorDiscovery() {
  const [activeCategory, setActiveCategory] = useState<string>("All Creators");
  const visibleCreators =
    activeCategory === "All Creators"
      ? featuredCreators
      : featuredCreators.filter((creator) => creator.category === activeCategory);

  return (
    <section
      id="creators"
      aria-labelledby="creators-heading"
      className="scroll-mt-24 border-y border-border-subtle bg-surface"
    >
      <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-7 sm:py-20 lg:px-10 lg:py-24">
        <div className="grid gap-8 border-b border-border-subtle pb-8 md:grid-cols-[1fr_auto] md:items-end">
          <div className="max-w-3xl">
            <p className="mb-4 text-[9px] tracking-[0.22em] text-accent-foreground">
              03 <span className="px-2 text-muted">/</span> PEOPLE BEHIND THE
              FRAME
            </p>
            <h2
              id="creators-heading"
              className="font-serif text-4xl leading-[1.06] tracking-[-0.04em] text-foreground sm:text-6xl"
            >
              Good work is
              <br />
              <span className="italic text-secondary">never made alone.</span>
            </h2>
          </div>
          <p className="max-w-sm text-xs leading-6 text-secondary md:text-right">
            Meet the storytellers, editors and world-builders shaping what we
            see on screen.
          </p>
        </div>

        <div
          aria-label="Filter creators by category"
          className="flex gap-2 overflow-x-auto border-b border-border-subtle py-5"
        >
          {creatorCategories.map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
              className={`shrink-0 border px-3 py-2 text-[10px] transition ${
                activeCategory === category
                  ? "border-accent bg-accent text-black"
                  : "border-border-strong text-secondary hover:border-accent-hover hover:text-accent-foreground"
              }`}
            >
              {category === "YouTube Creator" ? "YouTube Creators" : category === "Film Editor" ? "Film Editors" : category === "Set Designer" ? "Set Designers" : category}
            </button>
          ))}
        </div>

        <div className="grid gap-x-5 gap-y-8 pt-7 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCreators.map((creator, index) => (
            <article
              key={creator.slug}
              className="group border border-border-subtle bg-background transition-colors duration-300 hover:border-border-strong"
            >
              <Link
                href={`/creators/${creator.slug}`}
                className="relative block aspect-[4/3] overflow-hidden bg-panel"
                aria-label={`View ${creator.name}'s profile`}
              >
                <Image
                  src={creator.avatarUrl}
                  alt={`${creator.name} profile`}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.025]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/5" />
                <span className="absolute left-4 top-4 border border-white/30 bg-black/35 px-2 py-1 text-[8px] tracking-[0.17em] text-white">
                  {creator.category.toUpperCase()}
                </span>
                <span className="absolute bottom-4 right-4 font-serif text-2xl text-white/75">
                  0{index + 1}
                </span>
              </Link>
              <div className="p-5 sm:p-6">
                <h3 className="font-serif text-2xl leading-tight tracking-[-0.025em] text-foreground">
                  {creator.name}
                </h3>
                <p className="mt-2 min-h-10 text-[11px] leading-5 text-secondary">
                  {creator.summary}
                </p>
                {creator.profileKind === "demo" && (
                  <p className="mt-2 text-[8px] tracking-[0.13em] text-accent-foreground">
                    FELLAS DEMO CREATOR · SAMPLE WORK ONLY
                  </p>
                )}
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border-subtle pt-4">
                  <CreatorFollowButton creatorSlug={creator.slug} compact />
                  <Link
                    href={`/creators/${creator.slug}`}
                    className="text-[10px] text-secondary transition hover:text-accent-foreground"
                  >
                    View profile <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
