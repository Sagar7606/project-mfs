export type CuratedYouTubeVideo = {
  id: string;
  title: string;
};

export type YouTubeCreator = {
  slug: string;
  name: string;
  handle: string;
  platform: "YouTube";
  shorts: readonly CuratedYouTubeVideo[];
  videos: readonly CuratedYouTubeVideo[];
};

export const youtubeCreators = {
  stupidone: {
    slug: "stupidone",
    name: "Stupid One",
    handle: "@stupidone",
    platform: "YouTube",
    shorts: [
      { id: "n_pl8dte-cY", title: "4 Types of Narrative Structure in Filmmaking" },
      {
        id: "ibT3Q6XXqSQ",
        title: "4 Storytelling Techniques Every Filmmaker Must Know",
      },
      {
        id: "zhprImaTBWk",
        title: "If you don't know these, you aren't a filmmaker 🚫🎬 #filmmaking #tips",
      },
      { id: "eq8XB6vIXeI", title: "Types of Color in Screenplay but Why?" },
      {
        id: "EtKi9oDjaXs",
        title: "6 Essential Elements of Screenplay Formatting #screenplay",
      },
      {
        id: "x-3iaoQ3uLU",
        title: "4 Storytelling Structure for Screenwriters #filmmaking",
      },
      { id: "J6ATvjNgMzE", title: "EXPLAINING: 3 Act Structure!" },
      { id: "YE--U9cQj_M", title: "Rule of Three in Filmmaking" },
      { id: "A-D-m4VqtGY", title: "Most Unique Film of S.S. Rajamouli" },
      {
        id: "YCUi0opfodY",
        title: "S.S. Rajamouli vs Rajkumar Hirani Storytelling is same",
      },
      { id: "7IMf_gD8VlE", title: "Why Do Movies Need Heroines?" },
      {
        id: "r7qh0x25-xQ",
        title: "They all Look alike (same film again and again) #filmmaking #storytelling",
      },
      {
        id: "Wu7XQpYEaGU",
        title: "Build your story from the end #filmmaking #screenwriting",
      },
    ],
    videos: [
      { id: "DEA09CNV8Rk", title: "RAMAYANA 40 Hidden Details You Probably Missed" },
      { id: "LlM_VLIpMkc", title: "How GODFATHER Influence Indian Cinema" },
      {
        id: "x7VC1-udUmI",
        title: "Kalki 2898 ad have MindBlowing🤯 Hidden Details",
      },
      {
        id: "G7f8ZV9YDvI",
        title: "Nolan's Complete Filmography Decoded | All His Techniques Explained",
      },
      { id: "Nt3qc-TxFT8", title: "How HERA PHERI became Cult Classic🎥" },
      {
        id: "Iyk5UP_68cI",
        title: "Types of Camera Angles Every Cinephiles Need to Learn",
      },
    ],
  },
} satisfies Record<string, YouTubeCreator>;

export function getYouTubeCreator(slug: string) {
  return Object.values(youtubeCreators).find(
    (creator) => creator.slug === slug,
  ) ?? null;
}
