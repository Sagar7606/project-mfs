"use client";

import Link from "next/link";

export const CREATOR_BOOKMARKS_KEY = "fellas-saved-creator-posts";
export const CREATOR_BOOKMARKS_CHANGE = "fellas-saved-creator-posts-change";

export function CreatorSavedPosts() {
  return (
    <div className="border-t border-border-subtle py-5">
      <p className="text-xs leading-5 text-muted">
        Saving published posts is not enabled in Demo Mode. Follow creators to
        see their selected work in your local Following feed.
      </p>
      <Link
        href="/following"
        className="mt-4 inline-block border-b border-border pb-2 text-[10px] text-accent-foreground transition hover:border-accent-hover"
      >
        Open Following
      </Link>
    </div>
  );
}
