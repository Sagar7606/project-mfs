"use client";

import { usePathname, useRouter } from "next/navigation";
import { useDemoMode } from "./demo-mode-provider";

export function CreatorFollowButton({
  creatorSlug,
  compact = false,
}: {
  creatorSlug: string;
  compact?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    isDemoMode,
    isHydrated,
    isFollowing,
    storageError,
    toggleFollow,
  } = useDemoMode();
  const following = isFollowing(creatorSlug);

  function handleClick() {
    if (!isHydrated) return;
    if (!isDemoMode) {
      router.push(`/sign-in?next=${encodeURIComponent(pathname || "/")}`);
      return;
    }
    toggleFollow(creatorSlug);
  }

  return (
    <div>
      <button
        type="button"
        aria-pressed={isDemoMode ? following : undefined}
        disabled={!isHydrated}
        onClick={handleClick}
        className={`border border-accent px-4 py-2 text-[10px] font-medium transition hover:bg-accent hover:text-black disabled:cursor-wait disabled:opacity-60 ${
          following && isDemoMode
            ? "bg-accent text-black"
            : "text-accent-foreground"
        } ${compact ? "" : "sm:px-5 sm:py-3 sm:text-[11px]"}`}
      >
        {!isHydrated
          ? "Loading…"
          : isDemoMode && following
            ? "Following"
            : "Follow"}
      </button>
      {storageError && isDemoMode && (
        <p
          role="alert"
          className="mt-2 max-w-56 break-words text-[10px] leading-4 text-warning"
        >
          {storageError}
        </p>
      )}
      {!isDemoMode && isHydrated && (
        <p className="sr-only">Enter Demo Mode to follow this creator.</p>
      )}
    </div>
  );
}
