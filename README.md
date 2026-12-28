# Portfolio V6

Hi, I’m **Eki Zulfar Rachman**, a web developer. For the sixth version of my portfolio, I used **React** and **Supabase** to bring two parts of my work together — showcasing my projects and managing the content behind them.

**[Explore the live portfolio](https://ekizr.com/)** · [About me](https://ekizr.com/about) · [View my CV](https://ekizr.com/cv)

Each project has a dedicated page where you can explore its key features, see the technology stack, and follow links to a live demo or source code when available.

I also built a private dashboard to manage the site. I can publish projects, add certificates, replace my CV, and moderate the guestbook without editing the frontend.

**Tailwind CSS** and **GSAP** handle layout and motion. At build time, **Vite** generates HTML for each project so search engines and link previews can read the title, description, and cover image before JavaScript loads.

---

[Quick start](#quick-start) · [Supabase setup](#supabase-setup) · [SQL script](./supabase/setup.sql) · [Publishing](#publishing-content) · [Customization](#customization) · [Deployment](#deployment)

## Quick start

With **Node.js 22.12 or later** and **npm** installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed by Vite. Press **Esc** to skip the animated introduction. The site also respects the device's reduced motion preference.

You can preview the layout without creating any accounts. Choose the integrations you need before publishing.

| Configuration | What you can try |
| --- | --- |
| No environment file | Home, profile, navigation, and animations. The catalog starts empty. |
| Supabase | Database, Auth, Storage, and Realtime for the catalog, CV, guestbook, dashboard, and traffic reports. |
| Web3Forms | Contact form delivery to your inbox. Without a key, visitors can open an email draft. |

### Environment variables

Copy [`.env.example`](./.env.example) to `.env.local` in the repository root. Leave unused values blank and restart Vite after editing the file.

```dotenv
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_WEB3FORMS_ACCESS_KEY=
```

Use the project URL and [publishable or legacy anon key](https://supabase.com/docs/guides/getting-started/api-keys) from the **same** Supabase project. For contact delivery, create a [Web3Forms access key](https://app.web3forms.com/) for the receiving inbox. Update the fallback address separately in [profile.js](./src/features/contact/profile.js).

> [!IMPORTANT]
> Vite includes every `VITE_` value in the browser bundle. Keep database passwords, Supabase secret keys, and `service_role` keys out of these variables. Keep `.env.local` out of Git.

## Supabase setup

### 1. Install the database

Start with an empty Supabase project. [**setup.sql**](./supabase/setup.sql) is the only SQL file you need.

> [!WARNING]
> **Set your domain before running the SQL.** Update both `setup.sql` and `site.js` in step 3 so Insights can record visits to your site.

1. Create a fresh project in the [Supabase dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New query** and paste the entire contents of `supabase/setup.sql`.
3. Search for `example.com` in **Daily analytics** and replace the sample URLs with your own HTTPS origins. Set `origin` and `analyticsOrigins` at the top of [site.js](./src/shared/seo/site.js) to match. Include only domains you serve, without paths or trailing slashes.
4. Run the script once. It creates the tables, access policies, buckets, guestbook publication, and page view counter in one transaction.
5. Check that the Data API exposes `public`. Keep `portfolio_metrics` out of the exposed schemas. The browser records visits through `public.record_portfolio_view`.

For a single domain, edit the existing lines as shown below. Replace `portfolio.example.org` with your own hostname.

| File | Single-domain example |
| --- | --- |
| `supabase/setup.sql` inside `count_once` | `not in ('https://portfolio.example.org') then return; end if;` |
| `src/shared/seo/site.js` | `export const origin = "https://portfolio.example.org"` |
| `src/shared/seo/site.js` | `export const analyticsOrigins = [origin]` |

<details>
<summary><strong>What the script installs</strong></summary>

| Resource | Purpose |
| --- | --- |
| `profiles` | Links an Auth user ID to a dashboard role. Users can read their own role. |
| `projects`, `certificates`, `tech_stacks` | Anyone can read the catalog. Only admins can add, edit, or delete entries. The installer seeds 12 technologies. |
| `portfolio_comments` | Visitors can post an unpinned note with a name of up to 15 characters and a message of up to 200. The server sets the timestamp. Only admins can moderate notes. |
| `portfolio_daily_views`, `portfolio_metrics` | Daily reports in Jakarta time and a 30-minute cooldown for repeated view tokens. |
| `project-images`, `certificate-images` | Public project covers and certificate scans uploaded by administrators. |
| `profile-images` | Public guestbook avatars. Visitors can upload an image when posting. |
| `portfolio-cv` | Public PDF at `cv.pdf`. Only administrators can publish or replace it. |

All four buckets serve public files and limit each upload to **5 MiB**. Covers and certificates accept JPEG, PNG, and WebP. Avatars also accept GIF and AVIF. Visitors can upload avatars without signing in. Monitor usage and add server-side rate limits if submissions become abusive. Deleting a comment leaves its avatar in Storage.

Your portfolio starts with 12 technology icons. Add your own projects, certificates, and CV through the dashboard. If you import data directly, preserve the column names and capitalization. `projects."TechStack"` and `projects."Features"` store JSONB arrays of strings. Guestbook IDs are UUIDs.

</details>

### 2. Create the first administrator

In **Authentication → Users**, create and confirm an email/password user. Copy that user's UUID. Replace the placeholder below and run this statement in **SQL Editor**.

```sql
insert into public.profiles (id, role)
values ('YOUR_AUTH_USER_UUID'::uuid, 'admin')
on conflict (id) do update set role = excluded.role
returning id, role;
```

Confirm the returned role is `admin`. Set both Supabase environment variables, restart Vite, and sign in at `/login`. A successful login opens `/dashboard/projects`. Only the database operator assigns roles. Disable public signups if you provision all admins yourself. The current login form supports email and password. Implement and test the MFA challenge before enforcing a second factor for dashboard access.

### 3. Verify the installation

Run this read-only query in **SQL Editor** after creating the admin. Expect **12** starter technologies, **4** limited public buckets, **6** tables with row-level security (RLS), and **true** for both remaining checks. The technology count changes as you edit the catalog.

```sql
select
  (select count(*) from public.tech_stacks) as technologies,
  (select count(*) from storage.buckets
   where id in ('project-images', 'certificate-images', 'profile-images', 'portfolio-cv')
     and public and file_size_limit = 5242880 and allowed_mime_types is not null) as limited_buckets,
  (select count(*) from pg_tables where schemaname = 'public' and rowsecurity
   and tablename in ('projects','certificates','tech_stacks','profiles',
                     'portfolio_comments','portfolio_daily_views')) as rls_tables,
  exists (select 1 from public.profiles p join auth.users u on u.id = p.id
          where p.role = 'admin' and u.email_confirmed_at is not null) as confirmed_admin,
  exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime'
          and schemaname = 'public' and tablename = 'portfolio_comments') as guestbook_realtime;
```

Check permissions in the browser on a test installation. The SQL Editor runs with elevated privileges.

1. In a private window, read the catalog and post a note with a small JPEG. Check that `/dashboard` requires sign-in.
2. As an admin, pin the note, confirm the public feed updates, then remove the test note.
3. Create, edit, and delete a test project and technology. Upload and remove a test certificate. Publish a sample PDF, replace it, and check `/cv`.

## Publishing content

| Dashboard route | Workflow |
| --- | --- |
| `/dashboard/projects` | Add a title, cover, features, stack, and links. Mark a private repository in the editor to hide its link. |
| `/dashboard/tech-stack` | Manage the technologies available in the project editor. |
| `/dashboard/certificates` | Upload and crop certificate images. Update the ID-based labels in [Certificate.jsx](./src/features/portfolio/Certificate.jsx) to match your records. |
| `/dashboard/cv` | Preview an unencrypted PDF up to 5 MiB, select **Publish CV**, then check `/cv`. |
| `/dashboard/comments` | Search, pin, or remove guestbook entries. |
| `/dashboard/insights` | Review recent activity and daily traffic. Local development visits are excluded. |

**Project titles determine URLs.** For example, `Campus Portal` becomes `/project/campus-portal`. Use distinct titles that produce unique slugs. If a published URL changes, redirect the old path to the new one.

The browser reads the live catalog from Supabase. **Rebuild after changing projects** so the static HTML, optimized covers, social previews, and sitemap reflect the latest catalog.

## Customization

Start with the identity and domain, then replace the assets and contact details.

| Area | Files to edit |
| --- | --- |
| Name, domain, metadata, social profiles | [site.js](./src/shared/seo/site.js), [index.html](./index.html), [robots.txt](./public/robots.txt), [sitemap.xml](./public/sitemap.xml) |
| Introduction, terminal, biography, timeline | [Home](./src/features/home/), [About](./src/features/about/) |
| Contact links, footer, CV filename | [Contact](./src/features/contact/), [Footer.jsx](./src/shared/layout/Footer.jsx), [cv.js](./src/features/cv/cv.js) |
| GitHub account and analytics | [githubStats.js](./src/shared/githubStats.js), [site.js](./src/shared/seo/site.js), [setup.sql](./supabase/setup.sql) |
| Portraits, icons, QR code, social preview | [public/](./public/) — replace the `eki-*` assets and `ekizr-qr.png`. Keep the current dimensions and filenames to preserve responsive image selection. |
| Brand-specific checks | [site.test.js](./tests/site.test.js), [checkBuild.js](./scripts/checkBuild.js) |

Search the repository for `Eki Zulfar Rachman`, `EkiZR`, and `ekizr.com` before publishing under a new identity. Check the QR destination and send a test message to your own inbox.

## Deployment

Run the complete verification suite and preview the production build locally.

```sh
npm run check
npm run preview
```

The build generates HTML for `/`, `/about`, `/cv`, and each eligible `/project/<slug>`. The verification step checks public pages, metadata, and assets against the generated sitemap.

For **Vercel**, import the repository, set your environment variables, and use `npm run build` with output directory `dist`. The included [vercel.json](./vercel.json) handles clean URLs and dashboard routing. On another host, serve generated pages first and use the app fallback for client-side routes.

After deployment, open a project URL directly, refresh it, and check `/sitemap.xml`. Verify the CV download and contact delivery on mobile as well as desktop.

<details>
<summary><strong>Development commands</strong></summary>

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server. |
| `npm run lint` | Check JavaScript and React code. |
| `npm test` | Run the Node.js test suite. |
| `npm run icons` | Regenerate the technology icon catalog. |
| `npm run build` | Bundle the app, render public pages, and generate the sitemap. |
| `npm run check` | Run lint, tests, production build, and output validation. |
| `npm run preview` | Serve the latest production build locally. |

</details>

<details>
<summary><strong>Troubleshooting</strong></summary>

| Symptom | What to check |
| --- | --- |
| `/login` returns a 404 | Provide both Supabase variables and restart Vite or redeploy. |
| Login cannot verify access or reports missing admin access | Confirm the UUID in `public.profiles` matches the Auth user, the role is `admin`, and the user can read their own profile. |
| A project appears in the browser but has no static page | Check for an empty or duplicate slug, then rebuild and redeploy. |
| Contact opens an email draft | Check the Web3Forms key in the environment used for the build. |
| Insights stays empty | Check that `analyticsOrigins` in `site.js` matches the origins in the installed `portfolio_metrics.count_once` function. Rebuild after frontend changes. The production page must stay visible for three seconds. |
| Build cannot fetch the catalog | Check the Supabase URL, public key, and read policies. Local builds may reuse a cached catalog. CI and Vercel stop when a configured catalog cannot be fetched. |

</details>
