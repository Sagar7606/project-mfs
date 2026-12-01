import Link from "next/link";
import { TmdbImage } from "./tmdb-image";
import { CreatorFollowButton } from "./creator-follow-button";
import type { TmdbPerson } from "@/lib/tmdb/types";

export type SelectedEditorWork = {
  requestedTitle: string;
  title: string | null;
  year: string | null;
  posterPath: string | null;
  editorCreditVerified: boolean;
};

export function EditorPortfolio({
  person,
  works,
}: {
  person: TmdbPerson;
  works: SelectedEditorWork[];
}) {
  return (
    <main>
      <section className="border-b border-border-subtle bg-surface">
        <div className="mx-auto max-w-[1240px] px-4 py-10 sm:px-7 sm:py-14 lg:px-10 lg:py-16">
          <Link
            href="/#creators"
            className="text-[10px] text-muted transition hover:text-accent-foreground"
          >
            ← All creators
          </Link>
          <div className="mt-8 grid gap-8 sm:grid-cols-[minmax(160px,250px)_1fr] sm:items-end sm:gap-10 lg:gap-14">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[250px] overflow-hidden border border-border-subtle bg-panel sm:mx-0">
              <TmdbImage
                path={person.profile_path}
                kind="profile"
                alt={`Profile portrait of ${person.name}`}
                sizes="(max-width: 640px) 220px, 250px"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] tracking-[0.2em] text-accent-foreground">
                RENOWNED FILM EDITOR
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">
                A. Sreekar Prasad
              </h1>
              <p className="mt-3 text-[9px] tracking-[0.16em] text-muted">
                BIOGRAPHY · FILM EDITING · INDIAN CINEMA
              </p>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-secondary">
                An Indian film editor whose work spans Hindi, Malayalam,
                Tamil, Telugu and Assamese-language cinema.
              </p>
              <p className="mt-5 max-w-2xl border-l border-accent pl-4 text-xs leading-6 text-secondary">
                Recognized by the National Film Awards for film editing. No
                unverified award totals are displayed.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <CreatorFollowButton creatorSlug="a-sreekar-prasad" />
                <span className="text-[9px] tracking-[0.14em] text-muted">
                  SPECIALIZATION · FILM EDITING
                </span>
              </div>
              <p className="mt-5 text-[9px] leading-5 text-muted">
                Portrait: Sreekar Prasad,{" "}
                <a
                  href="https://creativecommons.org/licenses/by/3.0/"
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2 hover:text-accent-foreground"
                >
                  CC BY 3.0
                </a>
                .{" "}
                <a
                  href="https://commons.wikimedia.org/wiki/File:Sreekar_Prasad.png"
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2 hover:text-accent-foreground"
                >
                  Source and license
                </a>
                . Career and award background:{" "}
                <a
                  href="https://en.wikipedia.org/wiki/A._Sreekar_Prasad"
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2 hover:text-accent-foreground"
                >
                  cited reference
                </a>
                .
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-12 sm:px-7 sm:py-16 lg:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-[9px] tracking-[0.2em] text-muted">
              REQUESTED FILMS · POSTERS AND RELEASE YEARS
            </p>
            <h2 className="font-serif text-3xl tracking-[-0.03em] text-foreground sm:text-4xl">
              Selected films.
            </h2>
          </div>
          <p className="max-w-sm text-[10px] leading-5 text-muted">
            These requested titles provide film and release-year context.
            Editing is attributed only when a matching TMDB credit is verified.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {works.map((work) => (
            <article key={work.requestedTitle} className="min-w-0">
              <div className="relative aspect-[2/3] overflow-hidden border border-border-subtle bg-panel">
                <TmdbImage
                  path={work.posterPath}
                  kind="poster"
                  alt={
                    work.title
                      ? `Poster for ${work.title}`
                      : `Poster unavailable for ${work.requestedTitle}`
                  }
                  sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 18vw"
                />
              </div>
              <h3 className="mt-3 font-serif text-lg leading-5 text-foreground">
                {work.title ?? work.requestedTitle}
              </h3>
              <p className="mt-1 text-[9px] tracking-[0.1em] text-muted">
                {work.year ?? "YEAR NOT LISTED"}
              </p>
              <p className="mt-2 text-[10px] text-secondary">
                {work.editorCreditVerified
                  ? "Editing · verified credit"
                  : "Editor credit not confirmed · not attributed"}
              </p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
