"use client";

type YouTubePlayerOptions = {
  width?: number;
  height?: number;
  videoId: string;
  playerVars: {
    autoplay: 1;
    controls: 1;
    origin: string;
    playsinline: 1;
    rel: 0;
  };
  events: {
    onReady: () => void;
    onError: (event: { data: number }) => void;
  };
};

export type YouTubePlayer = {
  destroy: () => void;
};

type YouTubeIframeApi = {
  Player: new (
    element: HTMLElement,
    options: YouTubePlayerOptions,
  ) => YouTubePlayer;
};

declare global {
  interface Window {
    YT?: YouTubeIframeApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let apiPromise: Promise<YouTubeIframeApi> | undefined;

export function loadYouTubeIframeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise<YouTubeIframeApi>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;
    script.dataset.youtubeIframeApi = "true";
    script.onerror = () => {
      script.remove();
      apiPromise = undefined;
      reject(new Error("The YouTube player could not be loaded."));
    };

    window.onYouTubeIframeAPIReady = () => {
      if (window.YT?.Player) {
        resolve(window.YT);
        return;
      }

      apiPromise = undefined;
      reject(new Error("The YouTube player is unavailable."));
    };

    document.head.appendChild(script);
  });

  return apiPromise;
}
