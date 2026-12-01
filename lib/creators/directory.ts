import { youtubeCreators } from "@/lib/youtube/creators";

export type CreatorCategory =
  | "YouTube Creator"
  | "Film Editor"
  | "Set Designer";

export type FeaturedCreator = {
  slug: string;
  name: string;
  category: CreatorCategory;
  summary: string;
  avatarUrl: string;
  profileKind: "youtube" | "editor" | "demo";
};

export const featuredCreators: readonly FeaturedCreator[] = [
  {
    slug: "stupidone",
    name: youtubeCreators.stupidone.name,
    category: "YouTube Creator",
    summary: youtubeCreators.stupidone.bio,
    avatarUrl: youtubeCreators.stupidone.avatarUrl,
    profileKind: "youtube",
  },
  {
    slug: "cinemaan",
    name: youtubeCreators.cinemaan.name,
    category: "YouTube Creator",
    summary: youtubeCreators.cinemaan.bio,
    avatarUrl: youtubeCreators.cinemaan.avatarUrl,
    profileKind: "youtube",
  },
  {
    slug: "flickverse",
    name: youtubeCreators.flickverse.name,
    category: "YouTube Creator",
    summary: youtubeCreators.flickverse.bio,
    avatarUrl: youtubeCreators.flickverse.avatarUrl,
    profileKind: "youtube",
  },
  {
    slug: "a-sreekar-prasad",
    name: "A. Sreekar Prasad",
    category: "Film Editor",
    summary:
      "An acclaimed Indian film editor whose work spans multiple Indian-language cinemas.",
    avatarUrl:
      "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Sreekar_Prasad.png/960px-Sreekar_Prasad.png",
    profileKind: "editor",
  },
  {
    slug: "independent-set-designer",
    name: "FELLAS Set Lab",
    category: "Set Designer",
    summary:
      "A clearly labelled fictional studio exploring sets for advertising and visual productions.",
    avatarUrl: "/fellas-cinematic-hero.svg",
    profileKind: "demo",
  },
];

export function getFeaturedCreator(slug: string) {
  return featuredCreators.find((creator) => creator.slug === slug) ?? null;
}

export const creatorCategories = [
  "All Creators",
  "YouTube Creator",
  "Film Editor",
  "Set Designer",
] as const;
