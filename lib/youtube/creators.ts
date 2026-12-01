export type CuratedYouTubeVideo = {
  id: string;
  title: string;
};

export type YouTubeCreator = {
  slug: string;
  name: string;
  handle: string;
  platform: "YouTube";
  channelUrl: string;
  avatarUrl: string;
  bio: string;
  shorts: readonly CuratedYouTubeVideo[];
  videos: readonly CuratedYouTubeVideo[];
};

export const youtubeCreators = {
  stupidone: {
    slug: "stupidone",
    name: "Stupid One",
    handle: "@stupidone",
    platform: "YouTube",
    channelUrl: "https://www.youtube.com/@stupidone",
    avatarUrl:
      "https://yt3.googleusercontent.com/0az773a1jW7ptl2Oj58eUOjHSCRJWLh8WspVpBsfcXH8B7qkfLKfoO5B_svLsyTmNDCphMy1=s900-c-k-c0x00ffffff-no-rj",
    bio: "Selected short-form lessons and film breakdowns for curious filmmakers.",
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
  cinemaan: {
    slug: "cinemaan",
    name: "Cinemaan",
    handle: "@cinemaanreal",
    platform: "YouTube",
    channelUrl: "https://www.youtube.com/@cinemaanreal",
    avatarUrl:
      "https://yt3.googleusercontent.com/WPPJ_AvyWzYMbZ1y0BUsQTU2eNUVCtibSC_ZMHOh8gKVC3jLyI1dsDMJrzm45hToZu0GTJbb=s900-c-k-c0x00ffffff-no-rj",
    bio: "A YouTube channel exploring Indian cinema, filmmakers, and storytelling.",
    shorts: [],
    videos: [
      { id: "T-5h02AkbRs", title: "Why everyone got OBSESSED with Dhurandhar!" },
      {
        id: "jyfiybwsxX4",
        title: "How Priyadarshan can SAVE Bollywood Comedy!",
      },
      {
        id: "pBp37MB3WDY",
        title: "WHAT IF India had a superhero universe like the MCU!",
      },
      {
        id: "JFXZERhZX6k",
        title:
          "How Raju Hirani makes movies Part 4 - Acting & Cinematography (हिन्दी) | Director's Playlist",
      },
    ],
  },
  flickverse: {
    slug: "flickverse",
    name: "FlickVerse",
    handle: "@Flickverseyt",
    platform: "YouTube",
    channelUrl: "https://www.youtube.com/@Flickverseyt/featured",
    avatarUrl:
      "https://yt3.googleusercontent.com/yWlIig9kMTC8cFCvEehHlKv7-bbI2sb20Hiu2Xvsxq18EztcnKwSi5EbGnK3RAvwXTncycwx8Gk=s900-c-k-c0x00ffffff-no-rj",
    bio: "Selected recaps and explainers across Indian film and television franchises.",
    shorts: [],
    videos: [
      { id: "rlB7ntL6GVo", title: "Vanvas Begins - Valmiki Ramayan 10" },
      {
        id: "nGCM6P3aW7M",
        title: "Complete Family Man Recap - Before season 3",
      },
      { id: "w0ScH1wJj_c", title: "Complete Spy Universe Recap" },
      {
        id: "wkic49kmrgY",
        title: "Dhurandhar Ending & Post Credits Explained!",
      },
      { id: "9EEkbj0RS9U", title: "Complete LCU Recap... Before Coolie!" },
    ],
  },
} satisfies Record<string, YouTubeCreator>;

export function getYouTubeCreator(slug: string) {
  return Object.values(youtubeCreators).find(
    (creator) => creator.slug === slug,
  ) ?? null;
}
