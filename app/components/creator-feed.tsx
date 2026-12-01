"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  CreatorCommentRow,
  CreatorPostRow,
  CreatorProfileRow,
} from "@/lib/supabase/database";
import { createClient } from "@/lib/supabase/client";
import { SupabaseConfigError } from "@/lib/supabase/config";
import { featuredCreators } from "@/lib/creators/directory";
import {
  CREATOR_BOOKMARKS_CHANGE,
  CREATOR_BOOKMARKS_KEY,
} from "./creator-saved-posts";

type FeedPost = CreatorPostRow & { creator: CreatorProfileRow };
type FeedComment = CreatorCommentRow & { creatorName: string };
type FeedTab = "For you" | "Following" | "Discussions";

const feedTabs: FeedTab[] = ["For you", "Following", "Discussions"];

function formatCreatedAt(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function creatorInitials(name: string) {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? "")
    .join("")
    .toUpperCase();
}

function creatorAvatar(slug: string, profile: CreatorProfileRow) {
  return (
    profile.avatar_url ??
    featuredCreators.find((creator) => creator.slug === slug)?.avatarUrl ??
    null
  );
}

export function CreatorFeed({
  creatorSlug,
}: {
  creatorSlug?: string;
}) {
  const [tab, setTab] = useState<FeedTab>("For you");
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [likedPostIds, setLikedPostIds] = useState<string[]>([]);
  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [comments, setComments] = useState<Record<string, FeedComment[]>>({});
  const [expandedComments, setExpandedComments] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingError, setLoadingError] = useState<
    "configuration" | "unavailable" | null
  >(null);
  const [actionError, setActionError] = useState("");
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<string | null>(null);
  const [shareNotice, setShareNotice] = useState("");
  const router = useRouter();

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setLoadingError(null);
    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch (error) {
      setLoadingError(
        error instanceof SupabaseConfigError ? "configuration" : "unavailable",
      );
      setLoading(false);
      return;
    }

    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError) {
      setLoadingError("unavailable");
      setLoading(false);
      return;
    }

    const activeUserId = authData.user?.id ?? null;
    setUserId(activeUserId);
    let followingSlugs: string[] | null = null;
    if (tab === "Following") {
      if (!activeUserId) {
        setPosts([]);
        setLikedPostIds([]);
        setLikeCounts({});
        setComments({});
        setLoading(false);
        return;
      }

      const { data: follows, error: followsError } = await supabase
        .from("creator_follows")
        .select("creator_slug")
        .eq("follower_id", activeUserId);
      if (followsError) {
        setLoadingError("unavailable");
        setLoading(false);
        return;
      }
      followingSlugs = follows.map((follow) => follow.creator_slug);
      if (followingSlugs.length === 0) {
        setPosts([]);
        setLikedPostIds([]);
        setLikeCounts({});
        setComments({});
        setLoading(false);
        return;
      }
    }

    let query = supabase
      .from("creator_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(40);

    if (creatorSlug) query = query.eq("creator_slug", creatorSlug);
    else if (tab === "Following" && followingSlugs) {
      query = query.in("creator_slug", followingSlugs);
    } else if (tab === "Discussions") {
      query = query.eq("post_type", "discussion");
    }

    const { data: postRows, error: postsError } = await query;
    if (postsError) {
      setLoadingError("unavailable");
      setLoading(false);
      return;
    }
    if (postRows.length === 0) {
      setPosts([]);
      setLikedPostIds([]);
      setLikeCounts({});
      setComments({});
      setLoading(false);
      return;
    }

    const slugs = [...new Set(postRows.map((post) => post.creator_slug))];
    const postIds = postRows.map((post) => post.id);
    const [profileResult, likeResult, commentResult] = await Promise.all([
      supabase
        .from("creator_profiles")
        .select("*")
        .in("slug", slugs),
      supabase
        .from("creator_post_likes")
        .select("post_id,user_id")
        .in("post_id", postIds),
      supabase
        .from("creator_post_comments")
        .select("*")
        .in("post_id", postIds)
        .order("created_at", { ascending: true })
        .limit(200),
    ]);

    const relatedError =
      profileResult.error ?? likeResult.error ?? commentResult.error;
    if (relatedError) {
      setLoadingError("unavailable");
      setLoading(false);
      return;
    }
    if (!profileResult.data || !likeResult.data || !commentResult.data) {
      setLoadingError("unavailable");
      setLoading(false);
      return;
    }

    const profiles = new Map(
      profileResult.data.map((profile) => [profile.slug, profile]),
    );
    setPosts(
      postRows.flatMap((post) => {
        const creator = profiles.get(post.creator_slug);
        return creator ? [{ ...post, creator }] : [];
      }),
    );

    const nextCounts: Record<string, number> = {};
    const nextLiked: string[] = [];
    for (const like of likeResult.data) {
      nextCounts[like.post_id] = (nextCounts[like.post_id] ?? 0) + 1;
      if (like.user_id === activeUserId) nextLiked.push(like.post_id);
    }
    setLikeCounts(nextCounts);
    setLikedPostIds(nextLiked);

    const commentSlugs = [
      ...new Set(commentResult.data.map((comment) => comment.author_slug)),
    ];
    const { data: commentProfiles, error: commentProfilesError } =
      commentSlugs.length > 0
        ? await supabase
            .from("creator_profiles")
            .select("slug,display_name")
            .in("slug", commentSlugs)
        : { data: [], error: null };
    if (commentProfilesError) {
      setLoadingError("unavailable");
      setLoading(false);
      return;
    }

    const names = new Map(
      commentProfiles.map((profile) => [profile.slug, profile.display_name]),
    );
    const groupedComments: Record<string, FeedComment[]> = {};
    for (const comment of commentResult.data) {
      groupedComments[comment.post_id] ??= [];
      groupedComments[comment.post_id].push({
        ...comment,
        creatorName: names.get(comment.author_slug) ?? "FELLAS creator",
      });
    }
    setComments(groupedComments);
    setLoading(false);
  }, [creatorSlug, tab]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadFeed(), 0);
    return () => window.clearTimeout(timer);
  }, [loadFeed]);

  useEffect(() => {
    const targetId = window.location.hash.slice(1);
    if (!targetId.startsWith("creator-post-")) return;
    document.getElementById(targetId)?.scrollIntoView({
      block: "start",
      behavior: "smooth",
    });
  }, [posts]);

  useEffect(() => {
    const readBookmarks = () => {
      try {
        const parsed: unknown = JSON.parse(
          localStorage.getItem(CREATOR_BOOKMARKS_KEY) ?? "[]",
        );
        if (!Array.isArray(parsed)) {
          throw new Error("Saved creator posts are in an invalid format.");
        }
        setSavedPostIds(parsed.filter((id): id is string => typeof id === "string"));
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : "Saved creator posts could not be read.",
        );
      }
    };
    const timer = window.setTimeout(readBookmarks, 0);
    window.addEventListener("storage", readBookmarks);
    window.addEventListener(CREATOR_BOOKMARKS_CHANGE, readBookmarks);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("storage", readBookmarks);
      window.removeEventListener(CREATOR_BOOKMARKS_CHANGE, readBookmarks);
    };
  }, []);

  function toggleBookmark(postId: string) {
    try {
      const current: unknown = JSON.parse(
        localStorage.getItem(CREATOR_BOOKMARKS_KEY) ?? "[]",
      );
      if (!Array.isArray(current)) {
        throw new Error("Saved creator posts are in an invalid format.");
      }
      const saved = current.filter((id): id is string => typeof id === "string");
      const next = saved.includes(postId)
        ? saved.filter((id) => id !== postId)
        : [...saved, postId];
      localStorage.setItem(CREATOR_BOOKMARKS_KEY, JSON.stringify(next));
      setSavedPostIds(next);
      window.dispatchEvent(new Event(CREATOR_BOOKMARKS_CHANGE));
      setActionError("");
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "This post could not be saved.",
      );
    }
  }

  async function toggleLike(postId: string) {
    if (!userId) {
      router.push(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    const wasLiked = likedPostIds.includes(postId);
    setLikedPostIds((current) =>
      wasLiked ? current.filter((id) => id !== postId) : [...current, postId],
    );
    setLikeCounts((current) => ({
      ...current,
      [postId]: Math.max(0, (current[postId] ?? 0) + (wasLiked ? -1 : 1)),
    }));
    setActionError("");
    const supabase = createClient();
    const result = wasLiked
      ? await supabase
          .from("creator_post_likes")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", userId)
      : await supabase
          .from("creator_post_likes")
          .insert({ post_id: postId, user_id: userId });
    if (result.error) {
      setLikedPostIds((current) =>
        wasLiked ? [...current, postId] : current.filter((id) => id !== postId),
      );
      setLikeCounts((current) => ({
        ...current,
        [postId]: Math.max(0, (current[postId] ?? 0) + (wasLiked ? 1 : -1)),
      }));
      setActionError(result.error.message);
    }
  }

  async function submitComment(
    event: React.FormEvent<HTMLFormElement>,
    postId: string,
  ) {
    event.preventDefault();
    const body = drafts[postId]?.trim() ?? "";
    if (!body || !userId) {
      if (!userId) {
        router.push(`/sign-in?next=${encodeURIComponent(window.location.pathname)}`);
      }
      return;
    }

    setSubmittingComment(postId);
    setActionError("");
    const supabase = createClient();
    const { data: authorProfile, error: profileError } = await supabase
      .from("creator_profiles")
      .select("slug,display_name")
      .eq("owner_id", userId)
      .maybeSingle();
    if (profileError) {
      setActionError(profileError.message);
      setSubmittingComment(null);
      return;
    }
    if (!authorProfile) {
      setActionError("Create your FELLAS creator profile before commenting.");
      setSubmittingComment(null);
      return;
    }

    const { data: newComment, error: commentError } = await supabase
      .from("creator_post_comments")
      .insert({
        post_id: postId,
        author_id: userId,
        author_slug: authorProfile.slug,
        body,
      })
      .select("*")
      .single();
    if (commentError) {
      setActionError(commentError.message);
      setSubmittingComment(null);
      return;
    }

    setComments((current) => ({
      ...current,
      [postId]: [
        ...(current[postId] ?? []),
        { ...newComment, creatorName: authorProfile.display_name },
      ],
    }));
    setDrafts((current) => ({ ...current, [postId]: "" }));
    setSubmittingComment(null);
  }

  async function sharePost(post: FeedPost) {
    const url = new URL(`/creators/${post.creator_slug}`, window.location.origin);
    url.hash = `creator-post-${post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${post.creator.display_name} on FELLAS`,
          text: post.caption,
          url: url.toString(),
        });
      } else {
        await navigator.clipboard.writeText(url.toString());
        setShareNotice("Post link copied.");
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      setActionError(
        error instanceof Error ? error.message : "The post could not be shared.",
      );
    }
  }

  return (
    <div>
      {!creatorSlug && (
        <div className="flex flex-wrap items-center justify-between gap-5 border-y border-border-subtle py-4">
          <div className="flex gap-5 sm:gap-7">
            {feedTabs.map((feedTab) => (
              <button
                key={feedTab}
                type="button"
                aria-pressed={tab === feedTab}
                onClick={() => setTab(feedTab)}
                className={`relative py-1 text-[11px] transition ${
                  tab === feedTab
                    ? "text-foreground"
                    : "text-muted hover:text-secondary"
                }`}
              >
                {feedTab}
                {tab === feedTab && (
                  <span className="absolute -bottom-[17px] left-0 right-0 h-px bg-accent" />
                )}
              </button>
            ))}
          </div>
          <Link
            href="/creators/studio"
            className="border-b border-border pb-1 text-[10px] text-secondary transition hover:border-accent-hover hover:text-accent-foreground"
          >
            Publish your work <span aria-hidden="true">→</span>
          </Link>
        </div>
      )}

      {actionError && (
        <p role="alert" className="mt-5 border-l border-warning pl-3 text-xs text-warning">
          {actionError}
          {actionError.includes("profile") && (
            <>
              {" "}
              <Link
                href="/creators/studio"
                className="underline underline-offset-2"
              >
                Open Creator Studio
              </Link>
              .
            </>
          )}
        </p>
      )}
      {shareNotice && (
        <p role="status" className="mt-4 text-xs text-secondary">
          {shareNotice}
        </p>
      )}
      {loading ? (
        <p role="status" className="py-12 text-center text-xs text-muted">
          Loading creator posts…
        </p>
      ) : loadingError ? (
        <p role="alert" className="break-words border-y border-border-subtle py-8 text-center text-xs text-warning">
          {loadingError === "configuration"
            ? "Creator features are unavailable. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in the deployment settings."
            : "Creator posts could not be loaded. Check the Supabase migration and connection."}
        </p>
      ) : posts.length === 0 ? (
        <div className="border-b border-border-subtle py-12 text-center">
          {tab === "Following" && !userId ? (
            <>
              <p className="font-serif text-2xl text-secondary">
                Your following feed starts with a sign-in.
              </p>
              <Link
                href={`/sign-in?next=${encodeURIComponent(window.location.pathname)}`}
                className="mt-4 inline-block text-xs text-accent-foreground underline underline-offset-4"
              >
                Sign in to see followed creators
              </Link>
            </>
          ) : (
            <>
              <p className="font-serif text-2xl text-secondary">
                No creator posts in this frame yet.
              </p>
              <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-muted">
                Posts appear here only after a FELLAS creator publishes them.
                Demo portfolio samples are kept on their profile and are not
                shown as community posts.
              </p>
              <Link
                href="/creators/studio"
                className="mt-5 inline-block text-xs text-accent-foreground underline underline-offset-4"
              >
                Create a FELLAS creator profile
              </Link>
            </>
          )}
        </div>
      ) : (
        <div>
          {posts.map((post) => {
            const avatar = creatorAvatar(post.creator_slug, post.creator);
            const mediaUrl = post.media_path
              ? createClient()
                  .storage.from("creator-media")
                  .getPublicUrl(post.media_path).data.publicUrl
              : null;
            const postComments = comments[post.id] ?? [];
            const commentsOpen = expandedComments.includes(post.id);

            return (
              <article
                key={post.id}
                id={`creator-post-${post.id}`}
                className="scroll-mt-24 border-b border-border-subtle py-7 sm:py-9"
              >
                <header className="flex items-center gap-3">
                  <Link
                    href={`/creators/${post.creator_slug}`}
                    className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border-strong bg-panel font-serif text-xs text-accent-foreground"
                    aria-label={`${post.creator.display_name} profile`}
                  >
                    {avatar ? (
                      <Image
                        src={avatar}
                        alt=""
                        fill
                        unoptimized
                        sizes="40px"
                        className="object-cover"
                      />
                    ) : (
                      creatorInitials(post.creator.display_name)
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/creators/${post.creator_slug}`}
                      className="text-xs font-medium text-foreground hover:text-accent-foreground"
                    >
                      {post.creator.display_name}
                    </Link>
                    <p className="mt-1 text-[9px] text-muted">
                      {post.creator.category.replaceAll("_", " ")} ·{" "}
                      <time dateTime={post.created_at}>
                        {formatCreatedAt(post.created_at)}
                      </time>
                    </p>
                  </div>
                  <span className="text-[8px] tracking-[0.14em] text-accent-foreground">
                    {post.post_type === "discussion" ? "DISCUSSION" : "CREATOR WORK"}
                  </span>
                </header>

                {mediaUrl && post.media_type === "image" && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={mediaUrl}
                    alt={`Work shared by ${post.creator.display_name}`}
                    className="mt-5 max-h-[680px] w-full bg-panel object-contain"
                  />
                )}
                {mediaUrl && post.media_type === "video" && (
                  <video
                    src={mediaUrl}
                    controls
                    playsInline
                    className="mt-5 max-h-[680px] w-full bg-black"
                  >
                    Your browser does not support video playback.
                  </video>
                )}

                <p className="mt-5 whitespace-pre-wrap text-sm leading-7 text-secondary">
                  {post.caption}
                </p>
                <div className="mt-5 flex items-center gap-5 border-t border-border-subtle pt-3">
                  <button
                    type="button"
                    aria-pressed={likedPostIds.includes(post.id)}
                    onClick={() => void toggleLike(post.id)}
                    className={`text-[11px] transition ${
                      likedPostIds.includes(post.id)
                        ? "text-accent-foreground"
                        : "text-muted hover:text-accent-foreground"
                    }`}
                  >
                    {likedPostIds.includes(post.id) ? "Liked" : "Like"} ·{" "}
                    {likeCounts[post.id] ?? 0}
                  </button>
                  <button
                    type="button"
                    aria-expanded={commentsOpen}
                    onClick={() =>
                      setExpandedComments((current) =>
                        commentsOpen
                          ? current.filter((id) => id !== post.id)
                          : [...current, post.id],
                      )
                    }
                    className="text-[11px] text-muted transition hover:text-accent-foreground"
                  >
                    Comments · {postComments.length}
                  </button>
                  <button
                    type="button"
                    aria-pressed={savedPostIds.includes(post.id)}
                    onClick={() => toggleBookmark(post.id)}
                    className={`text-[11px] transition ${
                      savedPostIds.includes(post.id)
                        ? "text-accent-foreground"
                        : "text-muted hover:text-accent-foreground"
                    }`}
                  >
                    {savedPostIds.includes(post.id) ? "Saved" : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void sharePost(post)}
                    className="ml-auto text-[11px] text-muted transition hover:text-accent-foreground"
                  >
                    Share
                  </button>
                </div>

                {commentsOpen && (
                  <div className="mt-4 border-l border-border pl-4">
                    {postComments.map((comment) => (
                      <p
                        key={comment.id}
                        className="mb-3 text-xs leading-5 text-secondary"
                      >
                        <Link
                          href={`/creators/${comment.author_slug}`}
                          className="mr-2 text-foreground hover:text-accent-foreground"
                        >
                          {comment.creatorName}
                        </Link>
                        {comment.body}
                      </p>
                    ))}
                    <form
                      onSubmit={(event) => void submitComment(event, post.id)}
                      className="flex gap-3"
                    >
                      <label className="sr-only" htmlFor={`comment-${post.id}`}>
                        Add a comment
                      </label>
                      <input
                        id={`comment-${post.id}`}
                        value={drafts[post.id] ?? ""}
                        maxLength={1000}
                        onChange={(event) =>
                          setDrafts((current) => ({
                            ...current,
                            [post.id]: event.target.value,
                          }))
                        }
                        placeholder={
                          userId
                            ? "Add to the conversation…"
                            : "Sign in to comment"
                        }
                        className="min-w-0 flex-1 border-b border-border bg-transparent py-2 text-xs text-foreground outline-none placeholder:text-muted focus:border-accent"
                      />
                      <button
                        type="submit"
                        disabled={
                          !drafts[post.id]?.trim() ||
                          submittingComment === post.id
                        }
                        className="text-xs text-foreground transition hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {submittingComment === post.id ? "Sending…" : "Reply"}
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
