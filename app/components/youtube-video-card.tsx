"use client";

import Image from "next/image";
import { useState } from "react";
import type { CuratedYouTubeVideo } from "@/lib/youtube/creators";

type YouTubeVideoCardProps = {
  video: CuratedYouTubeVideo;
  creatorName: string;
  layout: "short" | "landscape";
  onSelect: () => void;
};

export function YouTubeVideoCard({
  video,
  creatorName,
  layout,
  onSelect,
}: YouTubeVideoCardProps) {
  const [thumbnailUnavailable, setThumbnailUnavailable] = useState(false);
  const isShort = layout === "short";
  const [thumbnailQuality, setThumbnailQuality] = useState<
    "maxresdefault" | "hqdefault"
  >(isShort ? "hqdefault" : "maxresdefault");

  const aspectClass = isShort ? "aspect-[9/16]" : "aspect-video";

  return (
    <article className="min-w-0">
      <div
        className={`relative isolate overflow-hidden border border-border-subtle bg-panel ${aspectClass}`}
      >
        {!thumbnailUnavailable && (
          <Image
            src={`https://i.ytimg.com/vi/${video.id}/${thumbnailQuality}.jpg`}
            alt=""
            fill={isShort}
            width={isShort ? undefined : 1280}
            height={isShort ? undefined : 720}
            unoptimized={isShort}
            sizes={isShort ? "(max-width: 420px) 90vw, 380px" : "(max-width: 768px) 100vw, 50vw"}
            className={
              isShort
                ? "object-cover"
                : "aspect-[16/9] h-auto w-full object-contain"
            }
            onError={() => {
              if (!isShort && thumbnailQuality === "maxresdefault") {
                setThumbnailQuality("hqdefault");
              } else {
                setThumbnailUnavailable(true);
              }
            }}
          />
        )}
        {thumbnailUnavailable && (
          <div className="absolute inset-0 bg-gradient-to-br from-surface via-panel to-background" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/20" />
        <button
          type="button"
          aria-label={`Play ${video.title}`}
          onClick={onSelect}
          className="group absolute inset-0 z-10 flex items-center justify-center text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-accent"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-white/70 bg-black/45 transition group-hover:bg-black/70">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              className="ml-0.5 h-5 w-5 fill-current"
            >
              <path d="M7 4.8v14.4L19 12 7 4.8Z" />
            </svg>
          </span>
        </button>
        <span className="pointer-events-none absolute bottom-3 left-3 z-[1] text-[9px] tracking-[0.16em] text-white/85">
          {isShort ? "SHORT" : "VIDEO"}
        </span>
      </div>
      <h3 className="mt-3 break-words font-serif text-base leading-6 text-foreground">
        {video.title}
      </h3>
      <p className="mt-1 text-[9px] tracking-[0.14em] text-muted">
        {creatorName.toUpperCase()} · YOUTUBE
      </p>
    </article>
  );
}
