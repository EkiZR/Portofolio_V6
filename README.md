<div align="center">
  <img src="./public/eki-96.png" width="80" height="80" alt="Eki Zulfar Rachman">
  <h1>EkiZR Portfolio</h1>
  <p>Personal portfolio of Eki Zulfar Rachman</p>
  <p>
    <a href="https://ekizr.com/"><strong>Live website</strong></a> &nbsp;·&nbsp;
    <a href="https://ekizr.com/about">Profile</a> &nbsp;·&nbsp;
    <a href="https://ekizr.com/cv">View CV</a> &nbsp;·&nbsp;
    <a href="./supabase/setup.sql">Supabase SQL</a>
  </p>
</div>

EkiZR pairs a public portfolio with a private publishing dashboard. Visitors can search projects, zoom in on certificates, read a PDF résumé, and sign a live guestbook. The dashboard lets you update the catalog, publish a new CV, and moderate comments without editing React components.

The **React 18** frontend uses **Tailwind CSS** and **GSAP** for layout and motion. The **Vite** build generates a dedicated HTML page for each project so search engines and social previews can read its title, description, and cover before JavaScript loads.

[Quick start](#quick-start) · [Supabase setup](#supabase-setup) · [Publishing](#publishing-content) · [Customization](#customization) · [Deployment](#deployment)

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

**[Open the complete SQL script →](./supabase/setup.sql)**

1. Create a fresh project in the [Supabase dashboard](https://supabase.com/dashboard).
2. Open **SQL Editor → New query** and paste the entire contents of `supabase/setup.sql`.
3. In the **Daily analytics** section, replace `https://ekizr.com` and `https://www.ekizr.com` with your production origins. Use the same hostnames in [usePageView.js](./src/shared/usePageView.js).
4. Run the script once. It creates the schema, access policies, storage buckets, guestbook publication, and page view counter in one transaction.

> [!NOTE]
> This script is for an empty Supabase project. It includes the final schema from [the historical migrations](./supabase/migrations/). Skip those files after running the setup script. For an existing installation, review schema differences before applying changes.

<details>
<summary><strong>What the script installs</strong></summary>

| Resource | Purpose |
| --- | --- |
| `profiles` | Links an Auth user ID to a dashboard role. Users can read their own role. |
| `projects`, `certificates`, `tech_stacks` | Public catalog with admin-managed entries and 12 starter technologies. |
| `portfolio_comments` | Live guestbook with public posting and admin-only pinning and deletion. |
| `portfolio_daily_views`, `portfolio_metrics` | Daily reports in Jakarta time and a 30-minute cooldown for repeated view tokens. |
| `project-images`, `certificate-images` | Public project covers and certificate scans uploaded by administrators. |
| `profile-images` | Public guestbook avatars. Visitors can upload an image when posting. |
| `portfolio-cv` | Public PDF at `cv.pdf`. Only administrators can publish or replace it. |

All four buckets have a 5 MiB upload limit. Guestbook posts and avatars are public. Monitor storage usage and moderate submissions after launch.

</details>

### 2. Create the first administrator

In **Authentication → Users**, create and confirm an email/password user. Copy that user's UUID. Replace the placeholder below and run this statement in **SQL Editor**.

```sql
insert into public.profiles (id, role)
values ('YOUR_AUTH_USER_UUID'::uuid, 'admin')
on conflict (id) do update set role = excluded.role
returning id, role;
```

Confirm the returned role is `admin`. Set both Supabase environment variables, restart Vite, and sign in at `/login`. A successful login opens `/dashboard/projects`.

### 3. Verify the installation

Run this query in **SQL Editor**. A fresh install should return **12** technologies, **4** buckets, and **true** for guestbook updates.

```sql
select
  (select count(*) from public.tech_stacks) as technologies,
  (select count(*) from storage.buckets
   where id in ('project-images', 'certificate-images',
                'profile-images', 'portfolio-cv')) as buckets,
  exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public' and tablename = 'portfolio_comments'
  ) as guestbook_realtime;
```

Open the site in a private window, post a guestbook message, and check that it appears in the dashboard. Pin it as an administrator and verify that the public feed updates.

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
| GitHub account and analytics | [githubStats.js](./src/shared/githubStats.js), [usePageView.js](./src/shared/usePageView.js), [setup.sql](./supabase/setup.sql) |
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
| Login returns “Access denied” | Confirm the UUID in `public.profiles` matches the Auth user and the role is `admin`. |
| A project appears in the browser but has no static page | Check for an empty or duplicate slug, then rebuild and redeploy. |
| Contact opens an email draft | Check the Web3Forms key in the environment used for the build. |
| Insights stays empty | Match production hosts in the client and SQL origin filter. The page must stay visible for three seconds. |
| Build cannot fetch the catalog | Check the Supabase URL, public key, and read policies. Local builds may reuse a cached catalog. CI and Vercel stop when a configured catalog cannot be fetched. |

</details>
