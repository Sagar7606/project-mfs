import Link from "next/link";
import { CreatorFollowButton } from "./creator-follow-button";
import { CinematicImage } from "./cinematic-image";

const sampleProjects = [
  {
    label: "ADVERTISING PRODUCTION SET",
    title: "Amber hour campaign",
    description:
      "Illustrative concept for a warm, modular tabletop product set.",
    image: "/fellas-scene-window.svg",
  },
  {
    label: "FILM SET DESIGN",
    title: "The rain-room study",
    description:
      "A fictional interior concept exploring reflection, shadow and silence.",
    image: "/fellas-scene-street.svg",
  },
  {
    label: "STUDIO ENVIRONMENT",
    title: "A room for every take",
    description:
      "Sample studio layout concept for a small multi-camera production.",
    image: "/fellas-cinematic-hero.svg",
  },
  {
    label: "BEHIND THE SCENES",
    title: "Building the frame",
    description:
      "Illustrative production-process artwork; not documentation of a real set.",
    image: "/fellas-scene-cut.svg",
  },
  {
    label: "CREATIVE SET CONCEPT",
    title: "Paper city",
    description:
      "A fictional miniature world built around handmade shapes and practical light.",
    image: "/fellas-scene-window.svg",
  },
];

export function DemoSetDesignerProfile() {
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
          <div className="mt-8 grid gap-7 md:grid-cols-[1fr_auto] md:items-end">
            <div className="max-w-3xl">
              <p className="text-[9px] tracking-[0.2em] text-accent-foreground">
                FELLAS DEMO CREATOR · FICTIONAL IDENTITY
              </p>
              <h1 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.04em] text-foreground sm:text-6xl">
                FELLAS Set Lab
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-secondary">
                A fictional set-design practice exploring environments for
                advertising agencies, film and visual productions. The portfolio
                below is illustrative demo work, not a record of commissioned
                projects.
              </p>
            </div>
            <CreatorFollowButton creatorSlug="independent-set-designer" />
          </div>
          <p className="mt-6 inline-block border border-accent/50 px-3 py-2 text-[9px] tracking-[0.14em] text-accent-foreground">
            ALL PROJECTS ARE SAMPLE / DEMO CONCEPTS
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-12 sm:px-7 sm:py-16 lg:px-10">
        <div className="mb-8">
          <p className="mb-2 text-[9px] tracking-[0.2em] text-muted">
            PRODUCTION DESIGN · SETS · WORLDS
          </p>
          <h2 className="font-serif text-3xl tracking-[-0.03em] text-foreground sm:text-4xl">
            Rooms with a point of view.
          </h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sampleProjects.map((project, index) => (
            <article
              key={project.title}
              className={`group border border-border-subtle bg-surface ${
                index === 0 ? "sm:col-span-2 lg:col-span-2" : ""
              }`}
            >
              <div
                className={`relative overflow-hidden bg-panel ${
                  index === 0 ? "aspect-[16/9]" : "aspect-[4/3]"
                }`}
              >
                <CinematicImage
                  src={project.image}
                  alt={`Illustrative FELLAS demo work: ${project.title}`}
                  className="transition-transform duration-700 group-hover:scale-[1.025]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/10" />
                <span className="absolute bottom-3 left-3 border border-white/40 bg-black/45 px-2 py-1 text-[8px] tracking-[0.15em] text-white">
                  SAMPLE / DEMO WORK
                </span>
              </div>
              <div className="p-5">
                <p className="text-[8px] tracking-[0.17em] text-accent-foreground">
                  {project.label}
                </p>
                <h3 className="mt-2 font-serif text-xl text-foreground">
                  {project.title}
                </h3>
                <p className="mt-2 text-[11px] leading-5 text-secondary">
                  {project.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
