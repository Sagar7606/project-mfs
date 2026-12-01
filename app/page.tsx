"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CinematicImage } from "./components/cinematic-image";
import { CreatorDiscovery } from "./components/creator-discovery";
import { CreatorSavedPosts } from "./components/creator-saved-posts";
import { DemoFollowingFeed } from "./components/demo-following-feed";
import { DemoModeControls } from "./components/demo-mode-controls";
import { Logo } from "./components/logo";
import { MovieDiscovery } from "./components/movie-discovery";
import { ThemeToggle } from "./components/theme-toggle";

type IconName =
  | "search"
  | "plus"
  | "heart"
  | "message"
  | "bookmark"
  | "arrow"
  | "play"
  | "check"
  | "close";

type Course = {
  id: string;
  category: string;
  title: string;
  detail: string;
  lessons: string;
  duration: string;
  artwork: string;
};

const scenes = [
  {
    film: "IN THE MOOD FOR LOVE",
    label: "FRAMING · 04:12",
    title: "A frame within a feeling",
    detail: "Negative space, narrow hallways, and what stays unsaid.",
    search: "framing",
    artwork: "/fellas-scene-street.svg",
    alt: "Original noir city illustration for a discussion about framing",
  },
  {
    film: "BABY DRIVER",
    label: "EDITING · 02:06",
    title: "When a cut finds the beat",
    detail: "A closer look at movement, music, and the pause between them.",
    search: "editing",
    artwork: "/fellas-scene-cut.svg",
    alt: "Original abstract image about editing rhythm",
  },
  {
    film: "A WRITER’S EXERCISE",
    label: "STORY · 01:38",
    title: "Leave before the answer",
    detail: "An ending can open a door instead of closing one.",
    search: "scene endings",
    artwork: "/fellas-scene-window.svg",
    alt: "Original illustration of a room and a bright window",
  },
];

const courses: Course[] = [
  {
    id: "visual-language",
    category: "THE LANGUAGE OF FILM",
    title: "Reading the Frame",
    detail: "Learn to see what a shot is really saying.",
    lessons: "8 chapters",
    duration: "2h 15m",
    artwork: "/fellas-scene-street.svg",
  },
  {
    id: "light-and-shadow",
    category: "CINEMATOGRAPHY",
    title: "Light, Shadow & Story",
    detail: "Shape a scene with the light you have.",
    lessons: "6 chapters",
    duration: "1h 40m",
    artwork: "/fellas-scene-window.svg",
  },
  {
    id: "story-editing",
    category: "EDITING",
    title: "The Art of the Cut",
    detail: "Build emotion one cut at a time.",
    lessons: "7 chapters",
    duration: "1h 55m",
    artwork: "/fellas-scene-cut.svg",
  },
];

const iconContent: Record<IconName, ReactNode> = {
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.8" />
      <path d="m16 16 4 4" />
    </>
  ),
  plus: <path d="M12 5v14m-7-7h14" />,
  heart: (
    <path d="M20.8 8.8c0 4.2-8.8 10-8.8 10s-8.8-5.8-8.8-10a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3z" />
  ),
  message: (
    <>
      <path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.6-3.2A7.5 7.5 0 1 1 20 11.5Z" />
      <path d="M8.5 11.5h7m-7 3h4" />
    </>
  ),
  bookmark: (
    <path d="M6 4.8A1.8 1.8 0 0 1 7.8 3h8.4A1.8 1.8 0 0 1 18 4.8V21l-6-4-6 4z" />
  ),
  arrow: <path d="M5 12h14m-6-6 6 6-6 6" />,
  play: <path d="m9 6 10 6-10 6z" />,
  check: <path d="m5 12 4 4L19 6" />,
  close: <path d="m18 6-12 12M6 6l12 12" />,
};

function Icon({
  name,
  size = 17,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconContent[name]}
    </svg>
  );
}

export default function Home() {
  const [activeNav, setActiveNav] = useState("Films");
  const [progress, setProgress] = useState(3);
  const [joinedCourses, setJoinedCourses] = useState<string[]>([
    "visual-language",
  ]);
  const [notice, setNotice] = useState("");

  function navigate(label: string, target: string) {
    setActiveNav(label);
    document.getElementById(target)?.scrollIntoView({ behavior: "smooth" });
  }

  function joinCourse(courseId: string, courseTitle: string) {
    setJoinedCourses((current) =>
      current.includes(courseId) ? current : [...current, courseId],
    );
    setNotice(`Added “${courseTitle}” to your learning plan.`);
  }

  function exploreScene() {
    navigate("Community", "community");
  }

  const navItems = [
    { label: "Films", target: "movies" },
    { label: "Community", target: "community" },
    { label: "Creators", target: "creators" },
    { label: "Learn", target: "learn" },
    { label: "Collaborate", target: "collaborate" },
    { label: "Scenes", target: "cinema" },
    { label: "Saved", target: "library" },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border-subtle bg-background/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between gap-5 px-4 sm:px-7 lg:px-10">
          <a
            href="#home"
            aria-label="FELLAS home"
            onClick={(event) => {
              event.preventDefault();
              navigate("Films", "home");
            }}
            className="shrink-0"
          >
            <span className="sm:hidden">
              <Logo compact />
            </span>
            <span className="hidden sm:block">
              <Logo />
            </span>
          </a>

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-6 xl:flex"
          >
            {navItems.map((item) => (
              <button
                key={item.label}
                type="button"
                aria-current={activeNav === item.label ? "location" : undefined}
                onClick={() => navigate(item.label, item.target)}
                className={`text-[11px] transition ${
                  activeNav === item.label
                    ? "text-foreground"
                    : "text-muted hover:text-accent-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />
            <Link
              href="/following"
              className="hidden border-b border-border-strong py-2 text-[11px] text-foreground transition hover:border-accent-hover hover:text-accent-foreground sm:block"
            >
              Following
            </Link>
            <Link
              href="/creators/studio"
              className="hidden items-center gap-2 border-b border-border-strong py-2 text-[11px] text-foreground transition hover:border-accent-hover hover:text-accent-foreground sm:flex"
            >
              <Icon name="plus" size={15} />
              Creator Studio
            </Link>
            <Link
              href="/creators/studio"
              aria-label="Open Creator Studio"
              className="flex h-9 w-9 items-center justify-center text-foreground transition hover:text-accent-foreground sm:hidden"
            >
              <Icon name="plus" size={19} />
            </Link>
            <DemoModeControls />
          </div>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="flex gap-6 overflow-x-auto border-t border-border-subtle px-4 py-3 text-[11px] xl:hidden sm:px-7 lg:px-10"
        >
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              aria-current={activeNav === item.label ? "location" : undefined}
              onClick={() => navigate(item.label, item.target)}
              className={`shrink-0 transition ${
                activeNav === item.label
                  ? "text-foreground"
                  : "text-muted hover:text-accent-foreground"
              }`}
            >
              {item.label}
            </button>
          ))}
          <Link
            href="/following"
            className="shrink-0 text-muted transition hover:text-accent-foreground"
          >
            Following
          </Link>
        </nav>

      </header>

      <main>
        <section
          id="home"
          aria-labelledby="hero-heading"
          className="cinematic-surface relative isolate flex min-h-[380px] scroll-mt-32 items-end overflow-hidden border-b border-border-subtle sm:min-h-[450px] lg:min-h-[min(500px,60vh)]"
        >
          <CinematicImage
            src="/fellas-cinematic-hero.svg"
            alt="Original cinematic landscape: a lone figure facing a vast, illuminated doorway beneath a deep night sky"
            className="z-0 object-[62%_center]"
            preload
          />
          <div className="absolute inset-0 z-10 cinematic-gradient-left" />
          <div className="absolute inset-0 z-10 cinematic-gradient-bottom" />

          <div className="relative z-20 mx-auto w-full max-w-[1440px] px-4 pb-8 pt-20 sm:px-7 sm:pb-12 lg:px-10 lg:pb-14">
            <div className="max-w-[760px] animate-cinema-reveal">
              <p className="mb-5 text-[10px] font-medium tracking-[0.24em] text-secondary">
                FELLAS PRESENTS · A WORLD IN EVERY FRAME
              </p>
              <h1
                id="hero-heading"
                className="font-serif text-[clamp(3rem,7vw,6.4rem)] leading-[0.94] tracking-[-0.055em] text-foreground"
              >
                Explore the
                <br />
                <span className="italic text-secondary">world of cinema.</span>
              </h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-secondary sm:text-base">
                Discover films. Explore the minds behind them. Find your next
                obsession.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-8 gap-y-4">
                <button
                  type="button"
                  onClick={() => navigate("Films", "movies")}
                  className="group inline-flex items-center gap-3 border-b border-border-strong pb-2 text-xs font-medium text-inverse transition hover:border-accent-hover"
                >
                  Explore films
                  <Icon
                    name="arrow"
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("Creators", "creators")}
                  className="text-xs text-secondary transition hover:text-accent-foreground"
                >
                  Meet the creators
                </button>
              </div>
            </div>
            <p className="mt-10 text-[9px] tracking-[0.2em] text-inverse-secondary sm:mt-12">
              FELLAS <span className="px-2 text-inverse-secondary">/</span> MEET. CREATE.
              COLLABORATE.
            </p>
          </div>
          <div className="pointer-events-none absolute bottom-16 right-8 z-20 hidden text-right text-[9px] leading-5 tracking-[0.16em] text-inverse-secondary lg:block">
            WATCH CLOSER · THINK DEEPER
            <br />
            35° 41&apos; 22&quot; N — SOMEWHERE IN BETWEEN
          </div>
        </section>

        <MovieDiscovery />

        <section
          id="community"
          aria-labelledby="community-heading"
          className="scroll-mt-32"
        >
          <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-7 sm:py-24 lg:px-10">
            <div className="grid gap-8 pb-9 md:grid-cols-[1fr_auto] md:items-end">
              <div className="max-w-3xl">
                <p className="mb-4 text-[9px] tracking-[0.22em] text-muted">
                  02 <span className="px-2 text-muted">/</span> OPEN
                  CONVERSATIONS
                </p>
                <h2
                  id="community-heading"
                  className="font-serif text-4xl leading-[1.08] tracking-[-0.04em] text-foreground sm:text-5xl"
                >
                  The scene ends.
                  <br />
                  <span className="italic text-secondary">
                    The conversation doesn&apos;t.
                  </span>
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-muted">
                  A place for the details you noticed, the questions you kept,
                  and the ideas that grew after the credits.
                </p>
              </div>
              <Link
                href="/creators/studio"
                id="collaborate"
                className="group inline-flex items-center gap-3 justify-self-start border-b border-border pb-2 text-xs text-foreground transition hover:border-accent-hover md:justify-self-end"
              >
                Creator Studio preview
                <Icon
                  name="plus"
                  size={15}
                  className="transition-transform group-hover:rotate-90"
                />
              </Link>
            </div>

            <DemoFollowingFeed compact />
          </div>
        </section>

        <CreatorDiscovery />

        <section
          id="cinema"
          aria-labelledby="cinema-heading"
          className="scroll-mt-32"
        >
          <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-7 sm:py-24 lg:px-10">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="mb-4 text-[9px] tracking-[0.22em] text-muted">
                  04 <span className="px-2 text-muted">/</span> LOOK AGAIN
                </p>
                <h2
                  id="cinema-heading"
                  className="font-serif text-4xl tracking-[-0.04em] text-foreground sm:text-5xl"
                >
                  Scenes that stay with us.
                </h2>
              </div>
              <p className="max-w-xs text-xs leading-5 text-muted">
                Enter a moment. Notice what others missed. Find the conversation
                waiting inside it.
              </p>
            </div>

            <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
              <button
                type="button"
                onClick={exploreScene}
                className="group text-left"
              >
                <div className="cinematic-surface relative aspect-[1.22] overflow-hidden bg-panel sm:aspect-[1.55]">
                  <CinematicImage
                    src={scenes[0].artwork}
                    alt={scenes[0].alt}
                    className="transition-transform duration-700 group-hover:scale-[1.03]"
                    objectPosition="center 60%"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/10" />
                  <p className="absolute left-5 top-5 text-[9px] tracking-[0.18em] text-inverse-secondary">
                    SCENE NOTES <span className="px-1">/</span> 01
                  </p>
                  <p className="absolute bottom-5 left-5 text-[9px] tracking-[0.18em] text-inverse-secondary">
                    {scenes[0].film} <span className="px-1">·</span>{" "}
                    {scenes[0].label}
                  </p>
                </div>
                <h3 className="mt-5 font-serif text-2xl text-foreground transition group-hover:text-accent-foreground sm:text-3xl">
                  {scenes[0].title}
                </h3>
                <p className="mt-2 max-w-lg text-xs leading-5 text-muted">
                  {scenes[0].detail}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-[10px] text-secondary">
                  Find the discussion
                  <Icon
                    name="arrow"
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </span>
              </button>

              <div className="flex flex-col justify-between">
                {scenes.slice(1).map((scene, index) => (
                  <button
                    key={scene.title}
                    type="button"
                    onClick={exploreScene}
                    className="group grid grid-cols-[minmax(110px,0.85fr)_minmax(0,1.15fr)] gap-4 border-t border-border-subtle py-5 text-left sm:gap-5"
                  >
                    <div className="relative aspect-[1.2] overflow-hidden bg-panel">
                      <CinematicImage
                        src={scene.artwork}
                        alt={scene.alt}
                        className="transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                    <div className="flex flex-col justify-center">
                      <p className="text-[8px] tracking-[0.13em] text-muted">
                        0{index + 2} <span className="px-1">/</span> {scene.film}
                      </p>
                      <h3 className="mt-2 font-serif text-lg leading-tight text-foreground sm:text-xl">
                        {scene.title}
                      </h3>
                      <p className="mt-2 line-clamp-2 text-[10px] leading-5 text-muted">
                        {scene.detail}
                      </p>
                      <span className="mt-3 text-[8px] tracking-[0.15em] text-muted">
                        {scene.label}
                      </span>
                    </div>
                  </button>
                ))}
                <div className="border-t border-border-subtle pt-5">
                  <p className="text-[10px] leading-5 text-muted">
                    Original artwork, open interpretations. The images here are
                    visual studies, not frames from the films.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="learn"
          aria-labelledby="learn-heading"
          className="scroll-mt-32 border-y border-border-subtle bg-surface"
        >
          <div className="mx-auto max-w-[1240px] px-4 py-20 sm:px-7 sm:py-24 lg:px-10">
            <div className="grid gap-10 border-b border-border-subtle pb-10 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <p className="mb-4 text-[9px] tracking-[0.22em] text-muted">
                  05 <span className="px-2 text-muted">/</span> THE CRAFT
                </p>
                <h2
                  id="learn-heading"
                  className="font-serif text-4xl leading-[1.08] tracking-[-0.04em] text-foreground sm:text-5xl"
                >
                  Keep looking.
                  <br />
                  <span className="italic text-secondary">Keep making.</span>
                </h2>
                <p className="mt-4 max-w-lg text-xs leading-6 text-muted">
                  Small, thoughtful paths into the decisions behind a film —
                  built for curious people, not a curriculum checklist.
                </p>
              </div>

              <div className="flex flex-wrap items-end justify-between gap-5 border-l border-border pl-5 md:min-w-[280px] md:justify-end">
                <div>
                  <p className="text-[9px] tracking-[0.15em] text-muted">
                    BACK IN THE EDIT ROOM
                  </p>
                  <p className="mt-2 font-serif text-xl text-foreground">
                    Reading the Frame
                  </p>
                  <p className="mt-1 text-[10px] text-muted">
                    Lesson {Math.min(progress + 1, 8)} of 8 · The shape of a shot
                  </p>
                  <p className="mt-2 text-[9px] text-muted">
                    {progress} chapters explored
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setProgress((current) => Math.min(current + 1, 8))}
                  disabled={progress === 8}
                  className="group inline-flex items-center gap-2 border-b border-border pb-1.5 text-[10px] text-foreground transition hover:border-accent-hover disabled:cursor-default disabled:opacity-55"
                >
                  {progress === 8 ? "Path complete" : "Continue"}
                  <Icon name={progress === 8 ? "check" : "arrow"} size={14} />
                </button>
              </div>
            </div>

            <div className="mt-2">
              {courses.map((course, index) => {
                const isJoined = joinedCourses.includes(course.id);
                return (
                  <article
                    key={course.id}
                    className="grid gap-4 border-b border-border-subtle py-5 sm:grid-cols-[84px_minmax(0,1fr)_auto] sm:items-center sm:gap-6"
                  >
                    <div className="relative hidden aspect-[4/3] overflow-hidden bg-panel sm:block">
                      <CinematicImage src={course.artwork} alt="" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[8px] tracking-[0.16em] text-muted">
                        0{index + 1} <span className="px-1">/</span>{" "}
                        {course.category}
                      </p>
                      <h3 className="mt-1.5 font-serif text-xl text-foreground">
                        {course.title}
                      </h3>
                      <p className="mt-1 text-[10px] text-muted">
                        {course.detail} <span className="px-1">·</span>{" "}
                        {course.lessons} <span className="px-1">·</span>{" "}
                        {course.duration}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-pressed={isJoined}
                      onClick={() => joinCourse(course.id, course.title)}
                      className="inline-flex items-center gap-2 justify-self-start text-[10px] text-secondary transition hover:text-accent-foreground sm:justify-self-end"
                    >
                      {isJoined ? (
                        <>
                          <Icon name="check" size={13} /> In your practice
                        </>
                      ) : (
                        <>
                          Explore this path <Icon name="arrow" size={13} />
                        </>
                      )}
                    </button>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="library"
          aria-labelledby="library-heading"
          className="scroll-mt-32"
        >
          <div className="mx-auto max-w-[1240px] px-4 py-16 sm:px-7 sm:py-20 lg:px-10">
            <div className="grid gap-7 md:grid-cols-[0.8fr_1.2fr]">
              <div>
                <p className="mb-4 text-[9px] tracking-[0.22em] text-muted">
                  A PRIVATE NOTEBOOK
                </p>
                <h2
                  id="library-heading"
                  className="font-serif text-3xl tracking-[-0.03em] text-foreground"
                >
                  Scenes and ideas
                  <br />
                  <span className="italic text-secondary">to return to.</span>
                </h2>
                <p className="mt-3 max-w-sm text-xs leading-5 text-muted">
                  Keep the creator work and conversations you want to revisit.
                </p>
              </div>
              <CreatorSavedPosts />
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border-subtle">
        <div className="mx-auto flex max-w-[1240px] flex-wrap items-end justify-between gap-5 px-4 py-8 sm:px-7 lg:px-10">
          <div>
            <p className="font-serif text-2xl tracking-[0.08em] text-foreground">
              FELLAS
            </p>
            <p className="mt-1 text-[9px] tracking-[0.14em] text-muted">
              Where Cinema People Belong.
            </p>
          </div>
          <p className="text-[9px] tracking-[0.16em] text-muted">
            MEET. CREATE. COLLABORATE.
          </p>
        </div>
      </footer>

      {notice && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-[60] flex max-w-[calc(100vw-2.5rem)] items-center gap-3 border border-border bg-panel px-4 py-3 text-xs text-foreground shadow-xl"
        >
          {notice}
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => setNotice("")}
            className="ml-1 p-1 text-muted hover:text-accent-foreground"
          >
            <Icon name="close" size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
