import { demoSetDesignerProjects } from "./demo-set-designer";
import { getFeaturedCreator } from "./directory";
import { getYouTubeCreator, type CuratedYouTubeVideo } from "@/lib/youtube/creators";

export type DemoFeedEntry = {
  id: string;
  creatorSlug: string;
  kind: "video" | "portfolio" | "sample";
  title: string;
  description: string;
  image?: string;
  video?: CuratedYouTubeVideo;
};

export function getDemoFeedEntries(followedCreatorSlugs: readonly string[]) {
  return followedCreatorSlugs.flatMap((creatorSlug): DemoFeedEntry[] => {
    const creator = getFeaturedCreator(creatorSlug);
    if (!creator) return [];

    if (creator.profileKind === "youtube") {
      const channel = getYouTubeCreator(creatorSlug);
      if (!channel) return [];

      return channel.videos.map((video) => ({
        id: `${creatorSlug}:${video.id}`,
        creatorSlug,
        kind: "video",
        title: video.title,
        description: "Selected video from this creator's YouTube channel.",
        video,
      }));
    }

    if (creator.profileKind === "editor") {
      return [
        {
          id: `${creatorSlug}:portfolio`,
          creatorSlug,
          kind: "portfolio",
          title: "Selected editing portfolio",
          description:
            "Explore the profile for selected films and their verified editor-credit status.",
          image: creator.avatarUrl,
        },
      ];
    }

    return demoSetDesignerProjects.map((project, index) => ({
      id: `${creatorSlug}:sample:${index}`,
      creatorSlug,
      kind: "sample",
      title: project.title,
      description: project.description,
      image: project.image,
    }));
  });
}
