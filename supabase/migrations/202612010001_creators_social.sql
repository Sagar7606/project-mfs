create table if not exists public.creator_profiles (
  slug text primary key check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  display_name text not null,
  category text not null check (
    category in ('youtube', 'film_editor', 'set_designer', 'fellas_creator')
  ),
  bio text not null default '',
  avatar_url text,
  external_url text,
  owner_id uuid unique references auth.users (id) on delete cascade,
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  constraint creator_profiles_demo_is_unclaimed
    check (not is_demo or owner_id is null)
);

insert into public.creator_profiles (
  slug,
  display_name,
  category,
  bio,
  avatar_url,
  external_url,
  is_featured,
  is_demo
)
values
  (
    'stupidone',
    'Stupid One',
    'youtube',
    'Selected short-form lessons and film breakdowns for curious filmmakers.',
    'https://yt3.googleusercontent.com/0az773a1jW7ptl2Oj58eUOjHSCRJWLh8WspVpBsfcXH8B7qkfLKfoO5B_svLsyTmNDCphMy1=s900-c-k-c0x00ffffff-no-rj',
    'https://www.youtube.com/@stupidone',
    true,
    false
  ),
  (
    'cinemaan',
    'Cinemaan',
    'youtube',
    'A YouTube channel exploring Indian cinema, filmmakers, and storytelling.',
    'https://yt3.googleusercontent.com/WPPJ_AvyWzYMbZ1y0BUsQTU2eNUVCtibSC_ZMHOh8gKVC3jLyI1dsDMJrzm45hToZu0GTJbb=s900-c-k-c0x00ffffff-no-rj',
    'https://www.youtube.com/@cinemaanreal',
    true,
    false
  ),
  (
    'flickverse',
    'FlickVerse',
    'youtube',
    'Selected recaps and explainers across Indian film and television franchises.',
    'https://yt3.googleusercontent.com/yWlIig9kMTC8cFCvEehHlKv7-bbI2sb20Hiu2Xvsxq18EztcnKwSi5EbGnK3RAvwXTncycwx8Gk=s900-c-k-c0x00ffffff-no-rj',
    'https://www.youtube.com/@Flickverseyt/featured',
    true,
    false
  ),
  (
    'a-sreekar-prasad',
    'A. Sreekar Prasad',
    'film_editor',
    'An acclaimed Indian film editor whose work spans multiple Indian-language cinemas.',
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Sreekar_Prasad.png/960px-Sreekar_Prasad.png',
    null,
    true,
    false
  ),
  (
    'independent-set-designer',
    'FELLAS Set Lab',
    'set_designer',
    'A clearly labelled fictional studio exploring sets for advertising and visual productions.',
    '/fellas-cinematic-hero.svg',
    null,
    true,
    true
  )
on conflict (slug) do update
set
  display_name = excluded.display_name,
  category = excluded.category,
  bio = excluded.bio,
  avatar_url = excluded.avatar_url,
  external_url = excluded.external_url,
  is_featured = excluded.is_featured,
  is_demo = excluded.is_demo;

create table if not exists public.creator_follows (
  follower_id uuid not null references auth.users (id) on delete cascade,
  creator_slug text not null references public.creator_profiles (slug) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, creator_slug)
);

create table if not exists public.creator_posts (
  id uuid primary key default gen_random_uuid(),
  creator_slug text not null references public.creator_profiles (slug) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  post_type text not null default 'work' check (post_type in ('work', 'discussion')),
  caption text not null check (char_length(btrim(caption)) between 1 and 2000),
  media_path text,
  media_type text check (media_type in ('image', 'video')),
  created_at timestamptz not null default now(),
  constraint creator_posts_media_pair
    check ((media_path is null) = (media_type is null))
);

create index if not exists creator_posts_feed_idx
  on public.creator_posts (creator_slug, created_at desc);

create table if not exists public.creator_post_likes (
  post_id uuid not null references public.creator_posts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.creator_post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.creator_posts (id) on delete cascade,
  author_id uuid not null references auth.users (id) on delete cascade,
  author_slug text not null references public.creator_profiles (slug) on delete cascade,
  body text not null check (char_length(btrim(body)) between 1 and 1000),
  created_at timestamptz not null default now()
);

create index if not exists creator_post_comments_feed_idx
  on public.creator_post_comments (post_id, created_at);

create or replace function public.enforce_creator_created_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
  elsif new.created_at is distinct from old.created_at then
    raise exception 'created_at is immutable';
  end if;
  return new;
end;
$$;

create trigger creator_profiles_created_at_guard
  before insert or update on public.creator_profiles
  for each row execute function public.enforce_creator_created_at();

create trigger creator_follows_created_at_guard
  before insert or update on public.creator_follows
  for each row execute function public.enforce_creator_created_at();

create trigger creator_posts_created_at_guard
  before insert or update on public.creator_posts
  for each row execute function public.enforce_creator_created_at();

create trigger creator_post_likes_created_at_guard
  before insert or update on public.creator_post_likes
  for each row execute function public.enforce_creator_created_at();

create trigger creator_post_comments_created_at_guard
  before insert or update on public.creator_post_comments
  for each row execute function public.enforce_creator_created_at();

alter table public.creator_profiles enable row level security;
alter table public.creator_follows enable row level security;
alter table public.creator_posts enable row level security;
alter table public.creator_post_likes enable row level security;
alter table public.creator_post_comments enable row level security;

create policy "Creator profiles are public"
  on public.creator_profiles for select
  using (true);

create policy "Users create their own creator profile"
  on public.creator_profiles for insert to authenticated
  with check (
    owner_id = (select auth.uid())
    and not is_featured
    and not is_demo
    and category = 'fellas_creator'
    and external_url is null
  );

create policy "Users update their own creator profile"
  on public.creator_profiles for update to authenticated
  using (owner_id = (select auth.uid()) and not is_demo)
  with check (
    owner_id = (select auth.uid())
    and not is_featured
    and not is_demo
    and category = 'fellas_creator'
    and external_url is null
  );

create policy "Users delete their own creator profile"
  on public.creator_profiles for delete to authenticated
  using (owner_id = (select auth.uid()) and not is_demo);

create policy "Users read their own follows"
  on public.creator_follows for select to authenticated
  using (follower_id = (select auth.uid()));

create policy "Users follow creators"
  on public.creator_follows for insert to authenticated
  with check (follower_id = (select auth.uid()));

create policy "Users unfollow creators"
  on public.creator_follows for delete to authenticated
  using (follower_id = (select auth.uid()));

create policy "Creator posts are public"
  on public.creator_posts for select
  using (true);

create policy "Creator owners publish posts"
  on public.creator_posts for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1
      from public.creator_profiles
      where creator_profiles.slug = creator_posts.creator_slug
        and creator_profiles.owner_id = (select auth.uid())
        and not creator_profiles.is_demo
    )
  );

create policy "Creator owners update posts"
  on public.creator_posts for update to authenticated
  using (
    author_id = (select auth.uid())
    and exists (
      select 1
      from public.creator_profiles
      where creator_profiles.slug = creator_posts.creator_slug
        and creator_profiles.owner_id = (select auth.uid())
        and not creator_profiles.is_demo
    )
  )
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1
      from public.creator_profiles
      where creator_profiles.slug = creator_posts.creator_slug
        and creator_profiles.owner_id = (select auth.uid())
        and not creator_profiles.is_demo
    )
  );

create policy "Creator owners delete posts"
  on public.creator_posts for delete to authenticated
  using (
    author_id = (select auth.uid())
    and exists (
      select 1
      from public.creator_profiles
      where creator_profiles.slug = creator_posts.creator_slug
        and creator_profiles.owner_id = (select auth.uid())
        and not creator_profiles.is_demo
    )
  );

create policy "Likes are public"
  on public.creator_post_likes for select
  using (true);

create policy "Users like posts"
  on public.creator_post_likes for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy "Users remove their likes"
  on public.creator_post_likes for delete to authenticated
  using (user_id = (select auth.uid()));

create policy "Comments are public"
  on public.creator_post_comments for select
  using (true);

create policy "Creator owners comment"
  on public.creator_post_comments for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and exists (
      select 1
      from public.creator_profiles
      where creator_profiles.slug = creator_post_comments.author_slug
        and creator_profiles.owner_id = (select auth.uid())
        and not creator_profiles.is_demo
    )
  );

create policy "Users delete their comments"
  on public.creator_post_comments for delete to authenticated
  using (author_id = (select auth.uid()));

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'creator-media',
  'creator-media',
  true,
  104857600,
  array['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm']
)
on conflict (id) do nothing;

create policy "Users upload creator media into their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'creator-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users delete creator media from their own folder"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'creator-media'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
