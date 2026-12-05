# GALLERY (HOUSE OF SAREE) — website

React + TypeScript + Tailwind CSS + Framer Motion + Lucide icons, built with Vite.

## Run locally

Requires Node 20 or newer (the content server has no dependencies).

```bash
npm install
npm run build                       # type-checks, builds the site into dist/
ADMIN_PASSWORD='choose-a-strong-one' npm start   # site + admin at http://localhost:8787
```

- Site: `http://localhost:8787` · Admin panel: `http://localhost:8787/admin` (username `admin`).
- If you do not set `ADMIN_PASSWORD`, a random password is printed once in the console on the first start.
  Change it in Admin → Settings. Setting `ADMIN_PASSWORD` again on a later start resets the password.
- Development with hot reload: run `npm run dev:server` in one terminal and `npm run dev` in another
  (Vite proxies `/api` and `/uploads` to the server).
- All admin data (content, hashed password, uploaded images/videos) lives in the `data/` folder. **Back it up**, and keep it
  on persistent storage when you deploy (a host that wipes the disk on every deploy will lose uploads).
- Run it behind HTTPS in production. Env vars: `PORT` (8787), `DATA_DIR`, `DIST_DIR`.

## Deploy on Netlify

For the Netlify + Supabase production setup, follow [`NETLIFY_SUPABASE_SETUP.md`](./NETLIFY_SUPABASE_SETUP.md) and run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor before deploying. The serverless API lives in `netlify/functions/api.mjs`; never expose the Supabase service-role key to browser code.

## Admin panel

Dashboard · Home / Saree Collection / Saree Fletting page managers (every image slot: upload, replace, remove, preview) ·
Products (edit prices/names/photos, hide, add your own) · Saree Fletting (add, edit, delete) · Settings (Instagram link, WhatsApp number and message, password).

Changes are saved automatically as a **draft**. **Preview** opens the site with the draft (admin only); **Publish** makes it live.
Removing an image goes back to the default artwork. Images are shrunk in the browser (max 1800 px) before upload; videos up to 80 MB.
There is no About page in this site yet, so there is no About manager.

## Add the real photography

You can upload every image in the admin panel. Alternatively, drop image files into `src/assets/photos/` named as listed in **PHOTO_GUIDE.md** (product `s1-front.jpg`,
`s1-back.jpg`, `s1-drape.jpg`, `s1-detail.jpg`; `hero-1`; `mood-*`; `look-l1`…`l8`; `pick-1`…`pick-5`;
`lifestyle-1`…`16`; `muse-film-poster`, `reel-N-poster`; videos `muse-film.mp4` and `reel-1`…`5.mp4` in `src/assets/videos/`).
They are picked up automatically. Anything missing keeps showing the built-in vector artwork,
so you can add photos a few at a time. Compress them first (about 1600 px, under ~300 KB).

## Edit shop content

| What | File |
|---|---|
| Address, phone, hours, Google Maps link, social links | `src/data/store.ts` |
| Categories | `src/data/categories.ts` |
| Products (name, price, fabric, colours, optional blouse / care / delivery text) | `src/data/products.ts` |
| Six Moods and Pick a Silk cards | `src/data/moods.ts` |
| Try the Look outfits, accessories, bundles (10% bundle discount is `BUNDLE_DISCOUNT` in `store.ts`) | `src/data/looks.ts` |
| Muse Reels (fabric, location, duration are sample text) | `src/data/reels.ts` |

- Set `SAMPLE_DATA = false` in `store.ts` once real products are entered; this removes the "sample listing" note on product pages.
- Paste the shop's exact Google Maps embed or share link into `mapEmbedUrl` / `mapUrl` in `store.ts`. Until then the map is built from the address.
- The 20 products, prices and looks are **sample data**, not the shop's real stock.

## Home page sections

Hero with glass navbar and gold ticker · Six Moods · Try the Look · Pick a Silk · The Rack (with detail overlay, sizes 34–42) ·
Muse Film · Muse Reels · Bridal Collection · Visit the store.

## What works

Routing (`/`, `/shop`, `/product/:id`), loader, page transitions, scroll reveals, parallax, 3D tilt cards,
search, category filter and sorting (URL-based on `/shop`), product gallery with front / back / drape / detail views and zoom,
quantity controls, wishlist and bag (saved in the browser), full-screen reels.

There is **no online payment or ordering backend**. "Review Order" shows the order list with a call button and a copy button, and says so.

## Please verify before launch

- Set the **Instagram link** in Admin → Settings (the icon stays hidden until you do). The WhatsApp number defaults to the shop phone number
  099940 84089 (91 9994084089) — confirm that number uses WhatsApp.
- Sample text taken from the brief and not confirmed by the shop: "Pure Zari" / "Woven by hand" wording, the 10% look-bundle discount,
  "% off" tags (`mrp` values), reel locations / fabrics / durations, and all prices.
- The Sound button and reel sound only appear once real videos are added.
- The server was tested for real. The React site was tested in a browser with simplified stand-ins for React Router, Framer Motion and the icon library, so animations and TypeScript type-checking were not run with the real packages.
  Run `npm install && npm run typecheck && npm run dev` first and fix anything it reports.
