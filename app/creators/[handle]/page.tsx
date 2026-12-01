import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CinemaPageFrame } from "@/app/components/cinema-page-frame";
import { CommunityCreatorProfile } from "@/app/components/community-creator-profile";
import { CreatorProfile } from "@/app/components/creator-profile";
import { DemoSetDesignerProfile } from "@/app/components/demo-set-designer-profile";
import {
  EditorPortfolio,
  type SelectedEditorWork,
} from "@/app/components/editor-portfolio";
import {
  MoviePageLoading,
  MoviePageState,
} from "@/app/components/movie-page-state";
import { getFeaturedCreator } from "@/lib/creators/directory";
import { SupabaseConfigError } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import {
  getMovie,
  getMovieCredits,
  getPerson,
} from "@/lib/tmdb/data";
import {
  TmdbConfigurationError,
  TmdbNotFoundError,
  TmdbRequestError,
} from "@/lib/tmdb/api";
import type { TmdbPerson } from "@/lib/tmdb/types";
import {
  getYouTubeCreator,
  youtubeCreators,
} from "@/lib/youtube/creators";

const requestedEditorWorks = [
  { title: "Dil Chahta Hai", tmdbId: 14752 },
  { title: "Black Friday", tmdbId: 28740 },
  { title: "Pink", tmdbId: 415358 },
  { title: "Talvar", tmdbId: 353464 },
  { title: "Raazi", tmdbId: 491629 },
] as const;

async function getSelectedEditorWorks(
  personId: number,
): Promise<SelectedEditorWork[]> {
  return Promise.all(
    requestedEditorWorks.map(async ({ title, tmdbId }) => {
      const [movie, credits] = await Promise.all([
        getMovie(tmdbId),
        getMovieCredits(tmdbId),
      ]);
      return {
        requestedTitle: title,
        title: movie.title,
        year: movie.release_date.match(/^\d{4}/)?.[0] ?? null,
        posterPath: movie.poster_path,
        editorCreditVerified: credits.crew.some(
          (member) => member.id === personId && member.job === "Editor",
        ),
      };
    }),
  );
}

export const metadata: Metadata = {
  title: "Creator Profile | FELLAS",
  description: "Meet creators and explore their work on FELLAS.",
};

export function generateStaticParams() {
  return [
    ...Object.keys(youtubeCreators).map((handle) => ({ handle })),
    { handle: "a-sreekar-prasad" },
    { handle: "independent-set-designer" },
  ];
}

export default function CreatorPage({
  params,
}: PageProps<"/creators/[handle]">) {
  return (
    <Suspense
      fallback={<MoviePageLoading message="Finding this creator profile..." />}
    >
      <CreatorContent params={params} />
    </Suspense>
  );
}

async function CreatorContent({
  params,
}: {
  params: PageProps<"/creators/[handle]">["params"];
}) {
  const { handle } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(handle)) notFound();

  const featuredCreator = getFeaturedCreator(handle);
  if (featuredCreator?.profileKind === "youtube") {
    const creator = getYouTubeCreator(handle);
    if (!creator) notFound();
    return (
      <CinemaPageFrame attribution={{ label: "Video content provided by YouTube" }}>
        <CreatorProfile creator={creator} />
      </CinemaPageFrame>
    );
  }

  if (featuredCreator?.profileKind === "editor") {
    let person: TmdbPerson;
    let works: SelectedEditorWork[];
    try {
      const personData = await getPerson(37242);
      const selectedWorks = await getSelectedEditorWorks(personData.id);
      person = personData;
      works = selectedWorks;
    } catch (error) {
      if (error instanceof TmdbNotFoundError) notFound();
      const message =
        error instanceof TmdbConfigurationError
          ? "This portfolio needs a valid TMDB read token. No sample credits are shown."
          : error instanceof TmdbRequestError &&
              (error.status === 401 || error.status === 403)
            ? "TMDB rejected the configured read token. Check its local configuration."
            : "TMDB could not load verified editor credits right now.";
      return (
        <MoviePageState
          eyebrow="THE PEOPLE BEHIND THE FRAME"
          title="This portfolio is out of frame."
          message={message}
        />
      );
    }

    return (
      <CinemaPageFrame
        attribution={{
          label: "Filmography and poster data provided by TMDB",
          href: "https://www.themoviedb.org/",
        }}
      >
        <EditorPortfolio person={person} works={works} />
      </CinemaPageFrame>
    );
  }

  if (featuredCreator?.profileKind === "demo") {
    return (
      <CinemaPageFrame attribution={{ label: "FELLAS demo portfolio · sample work only" }}>
        <DemoSetDesignerProfile />
      </CinemaPageFrame>
    );
  }

  let supabase: Awaited<ReturnType<typeof createClient>>;
  try {
    supabase = await createClient();
  } catch (error) {
    if (!(error instanceof SupabaseConfigError)) throw error;
    return (
      <CinemaPageFrame attribution={{ label: "FELLAS creator profile" }}>
        <MoviePageState
          eyebrow="CREATOR COMMUNITY"
          title="This creator is out of frame."
          message="Community creator profiles need Supabase to be configured in the deployment environment."
        />
      </CinemaPageFrame>
    );
  }

  const { data: profile, error } = await supabase
    .from("creator_profiles")
    .select("*")
    .eq("slug", handle)
    .maybeSingle();
  if (error) {
    throw new Error(`Could not load creator profile: ${error.message}`);
  }
  if (!profile || profile.is_demo || profile.is_featured) notFound();

  return (
    <CinemaPageFrame attribution={{ label: "FELLAS creator profile" }}>
      <CommunityCreatorProfile profile={profile} />
    </CinemaPageFrame>
  );
}
