"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { CreatorProfileRow } from "@/lib/supabase/database";
import { createClient } from "@/lib/supabase/client";
import { SupabaseConfigError } from "@/lib/supabase/config";
import { useDemoMode } from "./demo-mode-provider";

const allowedMediaTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "video/mp4",
  "video/webm",
]);
const maximumMediaBytes = 100 * 1024 * 1024;

function createSlug(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
}

export function CreatorStudio() {
  const { isDemoMode, isHydrated } = useDemoMode();

  return (
    <main className="mx-auto min-h-[65vh] max-w-[900px] px-4 py-10 sm:px-7 sm:py-14 lg:px-10">
      <Link
        href="/#community"
        className="text-[10px] text-muted transition hover:text-accent-foreground"
      >
        ← Community
      </Link>
      <p className="mt-8 text-[9px] tracking-[0.2em] text-accent-foreground">
        CREATOR STUDIO · {isDemoMode ? "DEMO MODE" : "PREVIEW"}
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-[-0.04em] text-foreground sm:text-5xl">
        Make work. Share the process.
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-secondary">
        This development preview does not create accounts, publish posts, or
        upload files. Your demo follows stay in this browser only.
      </p>
      <div className="mt-9 border border-border-subtle bg-surface p-6 sm:p-8">
        <p className="text-[9px] tracking-[0.16em] text-muted">
          PUBLISHING IS DISABLED
        </p>
        <p className="mt-3 max-w-xl text-xs leading-5 text-secondary">
          Original creator publishing will be available when FELLAS enables its
          authenticated creator tools. No Supabase or storage requests are made
          from this preview.
        </p>
        <Link
          href="/following"
          className="mt-6 inline-flex border border-accent bg-accent px-4 py-3 text-xs text-black transition hover:bg-accent-hover"
        >
          View Following feed
        </Link>
        {!isDemoMode && isHydrated && (
          <Link
            href="/sign-in?next=%2Fcreators%2Fstudio"
            className="ml-3 mt-6 inline-flex border border-border-strong px-4 py-3 text-xs text-secondary transition hover:border-accent-hover hover:text-accent-foreground"
          >
            Enter Demo Mode
          </Link>
        )}
      </div>
    </main>
  );
}

export function FutureSupabaseCreatorStudio() {
  const [userId, setUserId] = useState<string | null>(null);
  const [profile, setProfile] = useState<CreatorProfileRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [caption, setCaption] = useState("");
  const [postType, setPostType] = useState<"work" | "discussion">("work");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const router = useRouter();

  useEffect(() => {
    let active = true;

    async function loadAccount() {
      let supabase: ReturnType<typeof createClient>;
      try {
        supabase = createClient();
      } catch (loadError) {
        if (!active) return;
        setError(
          loadError instanceof SupabaseConfigError
            ? loadError.message
            : "Your FELLAS account could not be loaded.",
        );
        setLoading(false);
        return;
      }

      const { data, error: authError } = await supabase.auth.getUser();
      if (!active) return;
      if (authError) {
        setError(authError.message);
        setLoading(false);
        return;
      }

      const user = data.user;
      setUserId(user?.id ?? null);
      if (!user) {
        setLoading(false);
        return;
      }

      const { data: ownProfile, error: profileError } = await supabase
        .from("creator_profiles")
        .select("*")
        .eq("owner_id", user.id)
        .maybeSingle();
      if (!active) return;
      if (profileError) {
        setError(profileError.message);
      } else {
        setProfile(ownProfile);
        if (ownProfile) setDisplayName(ownProfile.display_name);
      }
      setLoading(false);
    }

    void loadAccount();
    return () => {
      active = false;
    };
  }, []);

  async function createProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId) return;
    const slug = createSlug(displayName);
    if (!slug) {
      setError("Enter a name that can be used in a profile link.");
      return;
    }

    setCreatingProfile(true);
    setError("");
    const supabase = createClient();
    const { data, error: insertError } = await supabase
      .from("creator_profiles")
      .insert({
        slug,
        display_name: displayName.trim(),
        category: "fellas_creator",
        bio: bio.trim(),
        avatar_url: null,
        external_url: null,
        owner_id: userId,
        is_featured: false,
        is_demo: false,
      })
      .select("*")
      .single();

    setCreatingProfile(false);
    if (insertError) {
      setError(insertError.message);
      return;
    }

    setProfile(data);
    setSuccess("Your FELLAS creator profile is ready.");
    router.refresh();
  }

  async function publishPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!userId || !profile) return;
    const trimmedCaption = caption.trim();
    if (!trimmedCaption) return;
    if (
      file &&
      (!allowedMediaTypes.has(file.type) || file.size > maximumMediaBytes)
    ) {
      setError(
        "Choose a JPG, PNG, WebP, MP4 or WebM file no larger than 100 MB.",
      );
      return;
    }

    setPublishing(true);
    setError("");
    setSuccess("");
    const supabase = createClient();
    let mediaPath: string | null = null;
    let mediaType: "image" | "video" | null = null;

    if (file) {
      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      mediaPath = `${userId}/${crypto.randomUUID()}-${safeFileName}`;
      const { error: uploadError } = await supabase.storage
        .from("creator-media")
        .upload(mediaPath, file, {
          cacheControl: "3600",
          contentType: file.type,
          upsert: false,
        });
      if (uploadError) {
        setError(uploadError.message);
        setPublishing(false);
        return;
      }
      mediaType = file.type.startsWith("video/") ? "video" : "image";
    }

    const { data: post, error: postError } = await supabase
      .from("creator_posts")
      .insert({
        creator_slug: profile.slug,
        author_id: userId,
        post_type: postType,
        caption: trimmedCaption,
        media_path: mediaPath,
        media_type: mediaType,
      })
      .select("id")
      .single();

    if (postError) {
      if (mediaPath) {
        const { error: cleanupError } = await supabase.storage
          .from("creator-media")
          .remove([mediaPath]);
        setError(
          cleanupError
            ? `${postError.message} The uploaded media could not be removed: ${cleanupError.message}`
            : postError.message,
        );
      } else {
        setError(postError.message);
      }
      setPublishing(false);
      return;
    }

    setCaption("");
    setFile(null);
    setSuccess("Your post is live in the FELLAS creator feed.");
    setPublishing(false);
    router.push(`/creators/${profile.slug}?post=${post.id}`);
    router.refresh();
  }

  return (
    <main className="mx-auto min-h-[65vh] max-w-[900px] px-4 py-10 sm:px-7 sm:py-14 lg:px-10">
      <Link
        href="/#community"
        className="text-[10px] text-muted transition hover:text-accent-foreground"
      >
        ← Community
      </Link>
      <p className="mt-8 text-[9px] tracking-[0.2em] text-accent-foreground">
        CREATOR STUDIO
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-[-0.04em] text-foreground sm:text-5xl">
        Make work. Share the process.
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-6 text-secondary">
        Publish original filmmaking work through your authenticated FELLAS
        creator profile. Posts in the feed are stored in Supabase with real
        publication times.
      </p>

      {loading ? (
        <p role="status" className="mt-10 text-xs text-muted">
          Checking your FELLAS account…
        </p>
      ) : !userId ? (
        <div className="mt-10 border border-border-subtle bg-surface p-6">
          <p className="text-sm text-secondary">
            Sign in before creating a creator profile or publishing work.
          </p>
          {error && (
            <p role="alert" className="mt-4 break-words text-xs text-warning">
              {error}
            </p>
          )}
          <Link
            href={`/sign-in?next=${encodeURIComponent("/creators/studio")}`}
            className="mt-5 inline-block border border-accent bg-accent px-4 py-3 text-xs text-black transition hover:bg-accent-hover"
          >
            Sign in to Creator Studio
          </Link>
        </div>
      ) : (
        <div className="mt-9 space-y-8">
          {!profile ? (
            <section className="border border-border-subtle bg-surface p-5 sm:p-8">
              <p className="text-[9px] tracking-[0.16em] text-muted">
                FIRST, YOUR CREATOR PROFILE
              </p>
              <h2 className="mt-2 font-serif text-2xl text-foreground">
                Introduce yourself.
              </h2>
              <form onSubmit={createProfile} className="mt-6 space-y-5">
                <label className="block">
                  <span className="text-[9px] tracking-[0.13em] text-muted">
                    CREATOR NAME
                  </span>
                  <input
                    value={displayName}
                    onChange={(event) => setDisplayName(event.target.value)}
                    required
                    maxLength={80}
                    className="mt-2 h-11 w-full border-b border-border bg-transparent px-1 text-sm text-foreground outline-none focus:border-accent"
                  />
                </label>
                <label className="block">
                  <span className="text-[9px] tracking-[0.13em] text-muted">
                    SHORT BIO
                  </span>
                  <textarea
                    value={bio}
                    onChange={(event) => setBio(event.target.value)}
                    maxLength={600}
                    rows={3}
                    className="mt-2 w-full resize-y border border-border-subtle bg-background p-3 text-sm text-foreground outline-none focus:border-accent"
                  />
                </label>
                <button
                  type="submit"
                  disabled={creatingProfile || !displayName.trim()}
                  className="border border-accent bg-accent px-4 py-3 text-xs text-black transition hover:bg-accent-hover disabled:cursor-wait disabled:opacity-50"
                >
                  {creatingProfile ? "Creating…" : "Create my profile"}
                </button>
              </form>
            </section>
          ) : (
            <section className="border border-border-subtle bg-surface p-5 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle pb-5">
                <div>
                  <p className="text-[9px] tracking-[0.16em] text-muted">
                    PUBLISHING AS
                  </p>
                  <h2 className="mt-1 font-serif text-2xl text-foreground">
                    {profile.display_name}
                  </h2>
                </div>
                <Link
                  href={`/creators/${profile.slug}`}
                  className="text-[10px] text-accent-foreground underline underline-offset-4"
                >
                  View profile
                </Link>
              </div>
              <form onSubmit={publishPost} className="mt-6 space-y-5">
                <label className="block">
                  <span className="text-[9px] tracking-[0.13em] text-muted">
                    POST TYPE
                  </span>
                  <select
                    value={postType}
                    onChange={(event) =>
                      setPostType(event.target.value as "work" | "discussion")
                    }
                    className="mt-2 h-11 w-full border-b border-border bg-background px-1 text-sm text-foreground outline-none focus:border-accent"
                  >
                    <option value="work">Filmmaking work</option>
                    <option value="discussion">Discussion</option>
                  </select>
                </label>
                <label className="block">
                  <span className="text-[9px] tracking-[0.13em] text-muted">
                    CAPTION
                  </span>
                  <textarea
                    value={caption}
                    onChange={(event) => setCaption(event.target.value)}
                    required
                    maxLength={2000}
                    rows={5}
                    placeholder="Share the work, the idea, or the process behind it…"
                    className="mt-2 w-full resize-y border border-border-subtle bg-background p-3 text-sm leading-6 text-foreground outline-none placeholder:text-muted focus:border-accent"
                  />
                </label>
                <label className="block">
                  <span className="text-[9px] tracking-[0.13em] text-muted">
                    IMAGE OR VIDEO · OPTIONAL · UP TO 100 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
                    onChange={(event) =>
                      setFile(event.target.files?.[0] ?? null)
                    }
                    className="mt-2 block w-full text-xs text-secondary file:mr-4 file:border file:border-border-strong file:bg-background file:px-3 file:py-2 file:text-[10px] file:text-foreground"
                  />
                  {file && (
                    <span className="mt-2 block text-[10px] text-muted">
                      {file.name} · {(file.size / (1024 * 1024)).toFixed(1)} MB
                    </span>
                  )}
                </label>
                {error && (
                  <p role="alert" className="text-xs text-warning">
                    {error}
                  </p>
                )}
                {success && (
                  <p role="status" className="text-xs text-secondary">
                    {success}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={publishing || !caption.trim()}
                  className="border border-accent bg-accent px-4 py-3 text-xs text-black transition hover:bg-accent-hover disabled:cursor-wait disabled:opacity-50"
                >
                  {publishing ? "Publishing…" : "Publish to FELLAS"}
                </button>
              </form>
            </section>
          )}
          {error && !profile && (
            <p role="alert" className="text-xs text-warning">
              {error}
            </p>
          )}
          {success && !profile && (
            <p role="status" className="text-xs text-secondary">
              {success}
            </p>
          )}
        </div>
      )}
    </main>
  );
}
