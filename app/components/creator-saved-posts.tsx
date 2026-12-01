"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { CreatorPostRow, CreatorProfileRow } from "@/lib/supabase/database";
import { createClient } from "@/lib/supabase/client";
import { SupabaseConfigError } from "@/lib/supabase/config";

export const CREATOR_BOOKMARKS_KEY = "fellas-saved-creator-posts";
export const CREATOR_BOOKMARKS_CHANGE = "fellas-saved-creator-posts-change";

type SavedPost = CreatorPostRow & { creator: CreatorProfileRow };

function readBookmarkIds() {
  const parsed: unknown = JSON.parse(
    localStorage.getItem(CREATOR_BOOKMARKS_KEY) ?? "[]",
  );
  if (!Array.isArray(parsed)) {
    throw new Error("Saved creator posts are in an invalid format.");
  }
  return parsed.filter((id): id is string => typeof id === "string");
}

export function CreatorSavedPosts() {
  const [posts, setPosts] = useState<SavedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<
    "configuration" | "unavailable" | null
  >(null);

  useEffect(() => {
    let active = true;

    async function loadSavedPosts() {
      setLoading(true);
      setError(null);
      let ids: string[];
      try {
        ids = readBookmarkIds();
      } catch {
        setError("unavailable");
        setLoading(false);
        return;
      }

      if (ids.length === 0) {
        setPosts([]);
        setLoading(false);
        return;
      }

      let supabase: ReturnType<typeof createClient>;
      try {
        supabase = createClient();
      } catch (loadError) {
        if (!active) return;
        setError(
          loadError instanceof SupabaseConfigError ? "configuration" : "unavailable",
        );
        setLoading(false);
        return;
      }

      const { data: postRows, error: postError } = await supabase
        .from("creator_posts")
        .select("*")
        .in("id", ids)
        .order("created_at", { ascending: false });
      if (!active) return;
      if (postError) {
        setError("unavailable");
        setLoading(false);
        return;
      }

      if (postRows.length === 0) {
        setPosts([]);
        setLoading(false);
        return;
      }

      const slugs = [...new Set(postRows.map((post) => post.creator_slug))];
      const { data: profiles, error: profileError } = await supabase
        .from("creator_profiles")
        .select("*")
        .in("slug", slugs);
      if (!active) return;
      if (profileError) {
        setError("unavailable");
        setLoading(false);
        return;
      }

      const profilesBySlug = new Map(
        profiles.map((profile) => [profile.slug, profile]),
      );
      setPosts(
        postRows.flatMap((post) => {
          const creator = profilesBySlug.get(post.creator_slug);
          return creator ? [{ ...post, creator }] : [];
        }),
      );
      setLoading(false);
    }

    const timer = window.setTimeout(() => void loadSavedPosts(), 0);
    window.addEventListener("storage", loadSavedPosts);
    window.addEventListener(CREATOR_BOOKMARKS_CHANGE, loadSavedPosts);
    return () => {
      active = false;
      window.clearTimeout(timer);
      window.removeEventListener("storage", loadSavedPosts);
      window.removeEventListener(CREATOR_BOOKMARKS_CHANGE, loadSavedPosts);
    };
  }, []);

  return (
    <div className="border-t border-border-subtle">
      {loading ? (
        <p role="status" className="py-5 text-xs text-muted">
          Loading your saved creator posts…
        </p>
      ) : error ? (
        <p role="alert" className="py-5 text-xs text-warning">
          {error === "configuration"
            ? "Saved creator posts need Supabase to be configured in the deployment settings."
            : "Saved posts could not be loaded."}
        </p>
      ) : posts.length === 0 ? (
        <p className="py-5 text-xs text-muted">
          Nothing saved yet. Save a published creator post to keep it close.
        </p>
      ) : (
        posts.map((post) => (
          <Link
            key={post.id}
            href={`/creators/${post.creator_slug}#creator-post-${post.id}`}
            className="block border-b border-border-subtle py-4 transition hover:text-accent-foreground"
          >
            <p className="text-[8px] tracking-[0.16em] text-muted">
              {post.creator.display_name} <span className="px-1">/</span>{" "}
              <time dateTime={post.created_at}>
                {new Intl.DateTimeFormat("en", {
                  dateStyle: "medium",
                }).format(new Date(post.created_at))}
              </time>
            </p>
            <p className="mt-1 line-clamp-2 font-serif text-lg text-foreground">
              {post.caption}
            </p>
          </Link>
        ))
      )}
    </div>
  );
}
