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

## Demo Mode

FELLAS currently runs without user accounts or Supabase authentication. Choose
**Enter Demo Mode** from the navigation or `/sign-in` to use the local demo
identity **FELLAS Demo User**. Follows are stored only in this browser's
`localStorage` under `fellas-demo-mode` and
`fellas-demo-followed-creators`. No database records, sessions, or file uploads
are created. The `/following` feed shows selected creator videos and clearly
labelled illustrative set-design samples from creators followed in Demo Mode.

Creator publishing and saved community posts are intentionally disabled in this
preview. Supabase client utilities, migrations, and former sign-in/publishing
handlers remain in the repository for possible future work, but the active demo
navigation and follow flow do not call Supabase. No Supabase credentials are
required to explore the demo.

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
