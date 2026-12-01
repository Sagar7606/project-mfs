"use client";

import { useEffect, useRef, useState, type TouchEvent } from "react";
import type {
  CuratedYouTubeVideo,
  YouTubeCreator,
} from "@/lib/youtube/creators";
import { YouTubeInlinePlayer } from "./youtube-inline-player";
import { YouTubeVideoCard } from "./youtube-video-card";

type CreatorTab = "shorts" | "videos";

type SelectedVideo =
  | { type: "short"; index: number }
  | { type: "video"; video: CuratedYouTubeVideo }
  | null;

export function CreatorChannel({ creator }: { creator: YouTubeCreator }) {
  const [selectedTab, setSelectedTab] = useState<CreatorTab>(
    creator.shorts.length > 0 ? "shorts" : "videos",
  );
  const [selectedVideo, setSelectedVideo] = useState<SelectedVideo>(null);

  function openShort(index: number) {
    setSelectedTab("shorts");
    setSelectedVideo({ type: "short", index });
  }

  function openVideo(video: CuratedYouTubeVideo) {
    setSelectedTab("videos");
    setSelectedVideo({ type: "video", video });
  }

  function closeViewer() {
    setSelectedVideo(null);
  }

  const selectedShort =
    selectedVideo?.type === "short"
      ? creator.shorts[selectedVideo.index]
      : null;

  return (
    <>
      <div className="sticky top-0 z-30 border-b border-border-subtle bg-background/95 backdrop-blur">
        <div
          role="tablist"
          aria-label={`${creator.name} videos`}
          className="mx-auto flex max-w-[1240px] gap-8 px-4 sm:px-7 lg:px-10"
        >
          {creator.shorts.length > 0 && (
            <button
              id="creator-shorts-tab"
              type="button"
              role="tab"
              aria-selected={selectedTab === "shorts"}
              aria-controls="creator-shorts-panel"
              tabIndex={selectedTab === "shorts" ? 0 : -1}
              onClick={() => setSelectedTab("shorts")}
              className={`border-b-2 py-4 text-xs transition ${
                selectedTab === "shorts"
                  ? "border-accent text-accent-foreground"
                  : "border-transparent text-muted hover:text-foreground"
              }`}
            >
              Shorts
            </button>
          )}
          <button
            id="creator-videos-tab"
            type="button"
            role="tab"
            aria-selected={selectedTab === "videos"}
            aria-controls="creator-videos-panel"
            tabIndex={selectedTab === "videos" ? 0 : -1}
            onClick={() => setSelectedTab("videos")}
            className={`border-b-2 py-4 text-xs transition ${
              selectedTab === "videos"
                ? "border-accent text-accent-foreground"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            Videos
          </button>
        </div>
      </div>

      {selectedTab === "shorts" ? (
        <section
          id="creator-shorts-panel"
          role="tabpanel"
          aria-labelledby="creator-shorts-tab"
          className="mx-auto max-w-[1240px] px-4 py-8 sm:px-7 sm:py-12 lg:px-10"
        >
          <div className="mb-7 flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-[9px] tracking-[0.2em] text-muted">
                {creator.shorts.length} SELECTED
              </p>
              <h2 className="font-serif text-3xl tracking-[-0.03em] text-foreground sm:text-4xl">
                Shorts
              </h2>
            </div>
            <span className="hidden text-[9px] tracking-[0.14em] text-muted sm:block">
              SELECT A SHORT TO WATCH
            </span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 xl:grid-cols-5">
            {creator.shorts.map((video, index) => (
              <YouTubeVideoCard
                key={video.id}
                video={video}
                creatorName={creator.name}
                layout="short"
                onSelect={() => openShort(index)}
              />
            ))}
          </div>
        </section>
      ) : (
        <section
          id="creator-videos-panel"
          role="tabpanel"
          aria-labelledby="creator-videos-tab"
          className="mx-auto min-h-[60vh] max-w-[1240px] px-4 py-8 sm:px-7 sm:py-12 lg:px-10"
        >
          <div className="mb-7">
            <p className="mb-2 text-[9px] tracking-[0.2em] text-muted">
              {creator.videos.length} SELECTED · FILM BREAKDOWN &amp; ANALYSIS
            </p>
            <h2 className="font-serif text-3xl tracking-[-0.03em] text-foreground sm:text-4xl">
              Videos
            </h2>
          </div>
          <div className="grid gap-x-5 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
            {creator.videos.map((video) => (
              <YouTubeVideoCard
                key={video.id}
                video={video}
                creatorName={creator.name}
                layout="landscape"
                onSelect={() => openVideo(video)}
              />
            ))}
          </div>
        </section>
      )}

      {selectedVideo?.type === "short" && selectedShort && (
        <ShortsViewer
          key={selectedShort.id}
          creator={creator}
          index={selectedVideo.index}
          video={selectedShort}
          onClose={closeViewer}
          onSelectIndex={(index) => setSelectedVideo({ type: "short", index })}
        />
      )}
      {selectedVideo?.type === "video" && (
        <WatchViewer
          key={selectedVideo.video.id}
          creator={creator}
          video={selectedVideo.video}
          onClose={closeViewer}
        />
      )}
    </>
  );
}

function ShortsViewer({
  creator,
  index,
  video,
  onClose,
  onSelectIndex,
}: {
  creator: YouTubeCreator;
  index: number;
  video: CuratedYouTubeVideo;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}) {
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const hasPrevious = index > 0;
  const hasNext = index < creator.shorts.length - 1;

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      } else if (event.key === "ArrowDown" && hasNext) {
        event.preventDefault();
        onSelectIndex(index + 1);
      } else if (event.key === "ArrowUp" && hasPrevious) {
        event.preventDefault();
        onSelectIndex(index - 1);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hasNext, hasPrevious, index, onClose, onSelectIndex]);

  function handleTouchStart(event: TouchEvent<HTMLElement>) {
    const touch = event.changedTouches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: TouchEvent<HTMLElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;

    const touch = event.changedTouches[0];
    const deltaY = touch.clientY - start.y;
    const deltaX = touch.clientX - start.x;
    if (Math.abs(deltaY) < 60 || Math.abs(deltaY) < Math.abs(deltaX)) return;

    if (deltaY < 0 && hasNext) onSelectIndex(index + 1);
    if (deltaY > 0 && hasPrevious) onSelectIndex(index - 1);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shorts viewer"
      className="fixed inset-0 z-[70] flex flex-col bg-background text-foreground"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-border-subtle px-4 sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-secondary transition hover:text-accent-foreground"
        >
          ← Shorts
        </button>
        <p className="text-[9px] tracking-[0.18em] text-muted">
          SHORT {index + 1} / {creator.shorts.length}
        </p>
        <span className="w-12" aria-hidden="true" />
      </header>

      <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 px-3 py-3 sm:flex-row sm:gap-8">
        <div className="h-[calc(100dvh-220px)] max-h-[720px] aspect-[9/16] w-auto max-w-full sm:h-[calc(100dvh-88px)] sm:max-h-[820px]">
          <YouTubeInlinePlayer video={video} layout="short" />
        </div>
        <aside className="w-full max-w-[min(92vw,440px)] shrink-0 sm:w-64 sm:max-w-none">
          <p className="text-[9px] tracking-[0.18em] text-accent-foreground">
            {creator.name.toUpperCase()} · YOUTUBE SHORT
          </p>
          <h1 className="mt-2 font-serif text-lg leading-6 text-foreground sm:text-xl">
            {video.title}
          </h1>
          <div className="mt-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => onSelectIndex(index - 1)}
              disabled={!hasPrevious}
              className="border border-border-strong px-3 py-2 text-[10px] text-secondary transition hover:border-accent-hover hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              ↑ Previous
            </button>
            <button
              type="button"
              onClick={() => onSelectIndex(index + 1)}
              disabled={!hasNext}
              className="border border-border-strong px-3 py-2 text-[10px] text-secondary transition hover:border-accent-hover hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
            >
              ↓ Next
            </button>
          </div>
          <p className="mt-3 text-[10px] leading-5 text-muted">
            Swipe vertically or use the arrow keys to browse Shorts.
          </p>
        </aside>
      </main>
    </div>
  );
}

function WatchViewer({
  creator,
  video,
  onClose,
}: {
  creator: YouTubeCreator;
  video: CuratedYouTubeVideo;
  onClose: () => void;
}) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Video player"
      className="fixed inset-0 z-[70] overflow-y-auto bg-background text-foreground"
    >
      <header className="sticky top-0 z-10 flex h-14 items-center border-b border-border-subtle bg-background/95 px-4 backdrop-blur sm:px-6">
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-secondary transition hover:text-accent-foreground"
        >
          ← Back to Videos
        </button>
      </header>
      <main className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-7 sm:py-10 lg:px-10">
        <div className="mx-auto aspect-video w-full max-w-6xl overflow-hidden">
          <YouTubeInlinePlayer video={video} layout="landscape" />
        </div>
        <div className="mx-auto mt-5 max-w-6xl">
          <p className="text-[9px] tracking-[0.18em] text-accent-foreground">
            {creator.name.toUpperCase()} · YOUTUBE
          </p>
          <h1 className="mt-2 font-serif text-2xl leading-tight text-foreground sm:text-3xl">
            {video.title}
          </h1>
        </div>
      </main>
    </div>
  );
}
