# FELLAS

**Where Cinema People Belong.**

Meet. Create. Collaborate. FELLAS is a home for filmmakers, film students,
and cinema enthusiasts to learn, share ideas, and make things together.

## Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the app.

## Available scripts

- `npm run dev` — start the development server
- `npm run lint` — run ESLint
- `npm run build` — create a production build
- `npm run start` — serve the production build

FELLAS is built with Next.js, React, TypeScript, and Tailwind CSS.

## Supabase connection

Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in
`.env.local` at the project root. Use a Supabase publishable key (`sb_publishable_…`);
never put a secret or service-role key in a `NEXT_PUBLIC_` variable. `.env.local`
is ignored by Git.

For Vercel, add both variables to the project's Production environment and
redeploy. `NEXT_PUBLIC_` values are included in the client bundle at build time.
Without them, the main site remains available, but sign-in and creator
community features cannot connect to Supabase.

The browser and server clients are available from `lib/supabase/client.ts` and
`lib/supabase/server.ts`. Next.js 16's root `proxy.ts` refreshes auth cookies.
After configuring the environment, request `/api/supabase/health` to check the
Supabase Auth endpoint. It performs no database reads or writes and returns only
a generic connection status.

## Creator community setup

Apply `supabase/migrations/202612010001_creators_social.sql` to the Supabase
project (for example, with the Supabase CLI after linking the project, or from
the SQL Editor). It seeds the five featured creator records, creates the
creator-follow, post, like, and comment tables, enables row-level security, and
creates the public `creator-media` bucket with upload/delete policies scoped to
each authenticated user's folder.

Creator sign-in uses Supabase email magic links. Enable email OTP in the
Supabase Auth provider settings, set the project's Site URL, and add
`http://localhost:3000/auth/callback` plus the deployed
`https://<your-domain>/auth/callback` to the allowed redirect URLs. Users can
then follow creators, create one FELLAS creator profile, and publish original
text, image, or video posts from `/creators/studio`. Client code uses only the
publishable key; no service-role key is required.

## TMDB movie discovery

Set `TMDB_API_READ_ACCESS_TOKEN` in the app-root `.env.local` file. This token is
read only by the server-side TMDB utility and must not use a `NEXT_PUBLIC_`
variable. If it is missing or rejected, movie discovery shows an explicit
configuration error rather than sample titles.

The homepage movie section uses the `/api/movies/discover`,
`/api/movies/search`, and `/api/movies/recommendations` route handlers. Its
recommendation rail is based on the first trending film, not personalized user
preferences. Movie and person pages fetch TMDB data on the server at
`/movies/[id]` and `/people/[id]`. TMDB responses are runtime validated and
cached by endpoint; title searches and movie rails are paginated. Image URLs
use TMDB's poster, backdrop, and profile size paths.

Advanced filters are not enabled yet. TMDB Discover can directly filter by
genres, cast/crew/person IDs, original language, country, release-date ranges,
and keyword IDs. TMDB supports comma-separated AND and pipe-separated OR for
supported multi-value parameters. Role-specific matches for several directors,
screenwriters, cinematographers, editors, or composers require retrieving movie
credits because the API does not expose a distinct filter for every crew job.
Arbitrary nested AND/OR groups across genres, people, roles, and keywords will
need server-side filtering and merging. The homepage only previews planned
filter dimensions; no filter controls are active yet.
