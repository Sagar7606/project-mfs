import Link from "next/link";
import type { CreatorProfileRow } from "@/lib/supabase/database";
import { CreatorFeed } from "./creator-feed";
import { CreatorFollowButton } from "./creator-follow-button";

export function CommunityCreatorProfile({
  profile,
}: {
  profile: CreatorProfileRow;
}) {
  return (
    <main>
      <section className="border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-7 sm:py-14 lg:px-10 lg:py-16">
          <Link
            href="/#creators"
            className="text-[10px] text-muted transition hover:text-accent-foreground"
          >
            ← Creator discovery
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-5 sm:gap-7">
            <div
              role="img"
              aria-label={`${profile.display_name} initials`}
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-border-strong bg-panel font-serif text-2xl text-accent-foreground sm:h-24 sm:w-24"
            >
              {profile.display_name
                .split(/\s+/)
                .slice(0, 2)
                .map((word) => word[0])
                .join("")
                .toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[9px] tracking-[0.2em] text-accent-foreground">
                FELLAS CREATOR
              </p>
              <h1 className="mt-2 font-serif text-4xl tracking-[-0.04em] text-foreground sm:text-5xl">
                {profile.display_name}
              </h1>
              <p className="mt-2 text-[10px] tracking-[0.12em] text-muted">
                {profile.category.replaceAll("_", " ")}
              </p>
            </div>
            <CreatorFollowButton creatorSlug={profile.slug} />
          </div>
          {profile.bio && (
            <p className="mt-5 max-w-2xl text-sm leading-6 text-secondary">
              {profile.bio}
            </p>
          )}
        </div>
      </section>
      <section className="mx-auto max-w-[960px] px-4 py-10 sm:px-7 sm:py-14">
        <div className="mb-5">
          <p className="text-[9px] tracking-[0.18em] text-muted">
            ORIGINAL FELLAS POSTS
          </p>
        </div>
        <CreatorFeed creatorSlug={profile.slug} />
      </section>
    </main>
  );
}
