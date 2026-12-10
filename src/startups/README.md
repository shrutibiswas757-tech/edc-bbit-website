# Entrepreneurship & Startups

The showcase shares the React/Vite app, React Router, Supabase project and authenticated admin portal used by the EDC alumni directory. Main-site navigation links to the showcase on desktop and in the mobile menu.

## Run and deploy

1. Install Node 20 or later and run `npm ci`.
2. Set `VITE_SUPABASE_URL` to the project origin and `VITE_SUPABASE_ANON_KEY` to its publishable/anon key in `.env.local`. The deployment also accepts `SUPABASE_URL` and `SUPABASE_ANON_KEY`. Put only public client values in these variables.
3. On the existing Supabase project, apply `supabase/migrations/20261210_startup_directory.sql` if the startup table and bucket are new, then `supabase/migrations/20261210_startup_showcase.sql`. Then run `supabase/migrations/20261210_startup_profile_content.sql` to store FSL?s full profile in the protected table and validate extended fields. The profile-content migration also covers the optional seed repair. It seeds five labeled SAMPLE records, of which three are public. FSL keeps its original URL.
4. Run `npm run dev` and open `/startups`. Run `npm run build` and `npm run preview` to test the production bundle.
5. Push to the connected GitHub branch for Vercel. Vercel runs the build and serves `dist/`. GitHub Pages uses the existing Actions workflow and repository base path. Set the two public Supabase values on both hosts. `PUBLIC_SITE_URL` optionally sets the production URL for generated metadata and the sitemap. Include a repo prefix on Pages.
6. For a college domain, add the hostname to the hosting project, ask the college DNS administrator to enter the record shown by the hosting platform, and verify ownership and HTTPS there. Set the public site URL, add the HTTPS origin to the existing Supabase Auth redirect allowlist, and rebuild. The showcase is served at `/startups` on that hostname.

## Pages and editing

| Route | Purpose |
| --- | --- |
| `/startups` | Dedicated home, counters, featured and searchable All startups, About and navigation |
| `/startups/directory` | Search and filter published successful startups |
| `/startups/:slug` | Startup profile, founders, achievements and links |
| `/startups/about` | Administrator-editable About text |
| `/admin` → **Startups** | Existing admin login, profiles, pictures, samples and imports |
| `/sitemap.xml` | Public route list generated at deployment |

Use the existing administrator email and password. To add another administrator, create the user in Supabase Auth and assign `app_metadata.role = "admin"` using a trusted server-side Supabase Admin API. Sign in again to refresh the JWT. The database checks this role for writes. Keep service-role credentials on a trusted server.

A profile appears in the public directory only when **Published** and **Mark as successful** are both selected. **Featured** also includes it on Home. The public pages reload records on entry, on tab visibility and every 30 seconds. Profile edits require no redeployment. The sitemap is refreshed at build time. Vercel renders signed-out profile metadata per request. GitHub Pages updates individual profile metadata in the browser. New batch end years default to start + 4 and can be edited. Founder counts use recorded founders; executive team entries do not imply founder status.

Use **Site pictures** to change each banner or the default cover. The home hero starts with the gradient placeholder. The directory and default cover use the local Join Cell photo. Removing the banner switches to the gradient placeholder. Take image rights and consent into account before uploading. Bulk imports create drafts. A CSV template is available in the editor. A JSON file accepts an array with the same fields; list fields such as founders and achievements can use arrays. The picture field takes a selected folder file or a CORS-enabled public image URL.

## Acceptance checks

- From the desktop navbar and mobile menu, enter Startups. Visit Home, Directory, About, a profile and Back to EDC BBIT. Try 360, 390, 768, 1024 and 1366px widths.
- Search by founder, name and tagline, combine sector and batch, then enter a missing name to see the empty state.
- In Admin, preview a draft, set an academic batch, add a founder and a background picture, then save. In a signed-out tab verify it stays hidden until both public flags are set. Mark it featured and check Home. Unpublish it and verify the profile disappears on refresh. Test deletion using a SAMPLE or disposable record.
- Upload and remove a banner, drag the startup crop, and try a file above 3 MB. Bulk import one valid row and one missing picture and inspect the row report.
- Enable reduced motion and navigate using Tab and Enter. Counters should show final values and cards should open without motion.
