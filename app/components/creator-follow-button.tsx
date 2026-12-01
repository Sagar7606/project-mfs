"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { SupabaseConfigError } from "@/lib/supabase/config";

export function CreatorFollowButton({
  creatorSlug,
  compact = false,
}: {
  creatorSlug: string;
  compact?: boolean;
}) {
  const [userId, setUserId] = useState<string | null>(null);
  const [following, setFollowing] = useState(false);
  const [pending, setPending] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function loadFollow() {
      try {
        const supabase = createClient();
        const { data, error: authError } = await supabase.auth.getUser();
        if (!active) return;
        if (authError) {
          setError("Follow status could not be checked.");
          return;
        }

        const user = data.user;
        setUserId(user?.id ?? null);
        if (!user) return;

        const { data: follow, error: followError } = await supabase
          .from("creator_follows")
          .select("creator_slug")
          .eq("follower_id", user.id)
          .eq("creator_slug", creatorSlug)
          .maybeSingle();

        if (!active) return;
        if (followError) {
          setError("Follow status could not be checked.");
        } else {
          setFollowing(Boolean(follow));
        }
      } catch (error) {
        if (!active) return;
        setError(
          error instanceof SupabaseConfigError
            ? error.message
            : "Follow status could not be checked.",
        );
      } finally {
        if (active) setPending(false);
      }
    }

    void loadFollow();
    return () => {
      active = false;
    };
  }, [creatorSlug]);

  async function toggleFollow() {
    if (!userId) {
      router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }

    const nextFollowing = !following;
    setFollowing(nextFollowing);
    setBusy(true);
    setError("");

    try {
      const supabase = createClient();
      const result = nextFollowing
        ? await supabase
            .from("creator_follows")
            .insert({ follower_id: userId, creator_slug: creatorSlug })
        : await supabase
            .from("creator_follows")
            .delete()
            .eq("follower_id", userId)
            .eq("creator_slug", creatorSlug);

      if (result.error) {
        setFollowing(!nextFollowing);
        setError("Follow status could not be saved.");
      }
    } catch (error) {
      setFollowing(!nextFollowing);
      setError(
        error instanceof SupabaseConfigError
          ? error.message
          : "Follow status could not be saved.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        aria-pressed={following}
        disabled={pending || busy || Boolean(error)}
        onClick={toggleFollow}
        className={`border border-accent px-4 py-2 text-[10px] font-medium transition hover:bg-accent hover:text-black disabled:cursor-wait disabled:opacity-60 ${
          following ? "bg-accent text-black" : "text-accent-foreground"
        } ${compact ? "" : "sm:px-5 sm:py-3 sm:text-[11px]"}`}
      >
        {pending ? "Loading…" : following ? "Following" : "Follow"}
      </button>
      {error && (
        <p role="alert" className="mt-2 max-w-56 break-words text-[10px] leading-4 text-warning">
          {error}
        </p>
      )}
      {!userId && !pending && !error && (
        <p className="sr-only">
          <Link href={`/sign-in?next=${encodeURIComponent(pathname)}`}>
            Sign in to follow this creator
          </Link>
        </p>
      )}
    </div>
  );
}
