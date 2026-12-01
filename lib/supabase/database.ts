type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type CreatorProfileRow = {
  slug: string;
  display_name: string;
  category: "youtube" | "film_editor" | "set_designer" | "fellas_creator";
  bio: string;
  avatar_url: string | null;
  external_url: string | null;
  owner_id: string | null;
  is_featured: boolean;
  is_demo: boolean;
  created_at: string;
};

export type CreatorPostRow = {
  id: string;
  creator_slug: string;
  author_id: string;
  post_type: "work" | "discussion";
  caption: string;
  media_path: string | null;
  media_type: "image" | "video" | null;
  created_at: string;
};

export type CreatorCommentRow = {
  id: string;
  post_id: string;
  author_id: string;
  author_slug: string;
  body: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      creator_profiles: Table<
        CreatorProfileRow,
        Omit<CreatorProfileRow, "created_at"> & { created_at?: string }
      >;
      creator_follows: Table<
        { follower_id: string; creator_slug: string; created_at: string },
        { follower_id: string; creator_slug: string; created_at?: string }
      >;
      creator_posts: Table<
        CreatorPostRow,
        Omit<CreatorPostRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        }
      >;
      creator_post_likes: Table<
        { post_id: string; user_id: string; created_at: string },
        { post_id: string; user_id: string; created_at?: string }
      >;
      creator_post_comments: Table<
        CreatorCommentRow,
        Omit<CreatorCommentRow, "id" | "created_at"> & {
          id?: string;
          created_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
