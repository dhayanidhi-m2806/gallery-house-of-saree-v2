# Deploy GALLERY with Netlify + Supabase

The website remains a Vite static site. Netlify Functions provide the existing same-origin `/api/*` routes. Supabase Auth protects the admin panel, Postgres stores draft and published content, and Supabase Storage stores uploaded images and videos.

## 1. Prepare Supabase

1. Create a Supabase project.
2. Open **SQL Editor** and run the full `supabase/schema.sql` file from this branch.
3. In **Authentication → Users**, create one admin user.
   - Use the email address that will be configured as `ADMIN_EMAIL`.
   - Set a strong password.
4. Disable public email sign-ups in Supabase Auth settings. Only create admin accounts yourself.
5. The SQL creates the public-read `gallery-media` storage bucket. It does not grant public upload or delete permissions.

## 2. Add Netlify environment variables

In **Netlify → Site configuration → Environment variables**, add:

| Variable | Value |
|---|---|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_ANON_KEY` | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret/service-role key |
| `ADMIN_EMAIL` | Exact email of the Supabase admin user |
| `SUPABASE_STORAGE_BUCKET` | `gallery-media` (optional; this is the default) |

Find the URL and keys in **Supabase → Project Settings → API** (the labels may vary with the current Supabase dashboard).

**Security:** `SUPABASE_SERVICE_ROLE_KEY` must be stored only as a Netlify server-side environment variable. Never put it in React code, a `VITE_*` variable, a frontend `.env` file, or GitHub. Do not send the key in this chat.

No `VITE_SUPABASE_*` variables are required. The browser calls the same-origin Netlify API and receives only short-lived signed upload URLs.

After adding variables, trigger a fresh Netlify deploy.

## 3. Netlify build settings

- Build command: `npm run build`
- Publish directory: `dist`
- Node version: 20
- Functions directory: `netlify/functions` (configured in `netlify.toml`)

## 4. Admin login

Open `https://YOUR-SITE.netlify.app/admin`. The existing username field remains for UI compatibility; the backend checks the password against the single `ADMIN_EMAIL` Supabase Auth account. Enter that account's Supabase password.

## 5. Uploads and publishing

- Images: maximum 12 MB; videos: MP4/WebM up to 80 MB.
- Uploads go directly from the browser to Supabase Storage using a short-lived signed URL, so large videos do not pass through a Netlify Function request body.
- Draft and published content are stored separately in the `gallery_content` row.
- Preview shows the draft only to the authenticated admin. Visitors see published content.
- Publish, discard, image replacement, product edits and settings use the existing admin interface.

## 6. Existing local data

The previous Node server stores content and media in the local `data/` folder, which is ignored by Git. Netlify cannot read that local folder. The initial Supabase row starts with empty overrides, so bundled website defaults continue to display. Re-upload existing custom images and re-enter existing draft changes through the admin panel after setup.

## 7. Important

The Supabase project and Netlify environment variables must be configured before the deployed admin panel can log in or save content. Do not deploy the new branch to production until the SQL and environment variables are in place.
