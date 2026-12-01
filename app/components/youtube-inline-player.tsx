"use client";

import { useEffect, useRef, useState } from "react";
import {
  loadYouTubeIframeApi,
  type YouTubePlayer,
} from "@/lib/youtube/iframe-api";
import type { CuratedYouTubeVideo } from "@/lib/youtube/creators";

function playerErrorMessage(code: number) {
  switch (code) {
    case 2:
      return "YouTube could not play this video.";
    case 5:
      return "This video cannot be played in the embedded player.";
    case 100:
      return "This video is unavailable, private, or deleted.";
    case 101:
    case 150:
      return "The video owner has disabled embedded playback.";
    case 153:
      return "YouTube could not verify this embed request.";
    default:
      return "This video is temporarily unavailable.";
  }
}

export function YouTubeInlinePlayer({
  video,
  layout,
}: {
  video: CuratedYouTubeVideo;
  layout: "short" | "landscape";
}) {
  const [playerLoading, setPlayerLoading] = useState(true);
  const [playerError, setPlayerError] = useState("");
  const playerHost = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    let player: YouTubePlayer | null = null;

    loadYouTubeIframeApi()
      .then(({ Player }) => {
        if (!active || !playerHost.current) return;

        const bounds = playerHost.current.getBoundingClientRect();
        const playerTarget = document.createElement("div");
        playerHost.current.appendChild(playerTarget);
        const fitShortIframe = () => {
          if (layout !== "short") return;
          const iframe = playerHost.current?.querySelector("iframe");
          if (!iframe) return;
          iframe.style.width = "100%";
          iframe.style.height = "100%";
          iframe.style.maxWidth = "100%";
          iframe.style.maxHeight = "100%";
          iframe.style.objectFit = "contain";
          iframe.style.display = "block";
        };
        const fitLandscapeIframe = () => {
          if (layout !== "landscape") return;
          const iframe = playerHost.current?.querySelector("iframe");
          if (!iframe) return;
          iframe.style.width = "100%";
          iframe.style.height = "100%";
          iframe.style.maxWidth = "100%";
          iframe.style.maxHeight = "100%";
          iframe.style.display = "block";
        };

        player = new Player(playerTarget, {
          ...(layout === "short"
            ? {
                width: Math.round(bounds.width),
                height: Math.round(bounds.height),
              }
            : {}),
          ...(layout === "landscape"
            ? {
                width: Math.round(bounds.width),
                height: Math.round(bounds.height),
              }
            : {}),
          videoId: video.id,
          playerVars: {
            autoplay: 1,
            controls: 1,
            origin: window.location.origin,
            playsinline: 1,
            rel: 0,
          },
          events: {
            onReady: () => {
              if (!active) return;
              fitShortIframe();
              fitLandscapeIframe();
              setPlayerLoading(false);
            },
            onError: (event) => {
              if (!active) return;
              setPlayerError(playerErrorMessage(event.data));
              setPlayerLoading(false);
            },
          },
        });
        fitShortIframe();
        fitLandscapeIframe();
      })
      .catch(() => {
        if (!active) return;
        setPlayerError("The YouTube player could not be loaded. Try again later.");
        setPlayerLoading(false);
      });

    return () => {
      active = false;
      player?.destroy();
    };
  }, [layout, video.id]);

  return (
    <div
      className={`relative isolate h-full w-full ${
        layout === "short" ? "overflow-visible bg-black" : "overflow-hidden bg-panel"
      }`}
      aria-busy={playerLoading}
    >
      <div
        ref={playerHost}
        className={`absolute inset-0 ${
          layout === "short" ? "flex items-center justify-center" : ""
        }`}
      />
      {playerLoading && !playerError && (
        <div
          role="status"
          className="absolute inset-0 z-10 flex items-center justify-center bg-panel/90 px-4 text-center text-xs text-secondary"
        >
          Loading YouTube player…
        </div>
      )}
      {playerError && (
        <div
          role="alert"
          className="absolute inset-0 z-10 flex items-center justify-center bg-panel p-4 text-center"
        >
          <p className="text-xs leading-5 text-secondary">{playerError}</p>
        </div>
      )}
    </div>
  );
}
