# Photo guide — where the real photography goes

Drop image files into `src/assets/photos/` (videos into `src/assets/videos/`). The site finds them by **file name** — no code changes. Anything missing falls back to the built-in vector artwork, so you can add photos gradually.

Accepted: `.jpg .jpeg .png .webp .avif`. Please compress before adding (about 1600 px on the long side, under ~300 KB each) so pages stay fast.

Use only photographs you own, have commissioned, or are licensed to use. If you generate AI imagery, keep the sarees and models consistent and avoid showing real people's likenesses without permission.

> Easiest: upload every image in the admin panel (/admin). This file lists the names if you prefer files.
> Extra slots: `muse-film-poster` (poster image for the film), `reel-1-poster` … `reel-5-poster`.

## Hero

`hero-1` — wide landscape, subject on the right (text covers the left).

## Six Moods (arch windows)

Portrait 3:4.

- `mood-wedding` — Wedding Edit
- `mood-kanchi` — Kanchipuram Icons
- `mood-banarasi` — Banarasi Heirlooms
- `mood-temple` — Temple Borders
- `mood-festive` — Festive Brocade
- `mood-checks` — Checked Classics

## Pick a Silk (fanned cards)

Portrait 3:4: `pick-1` … `pick-5`.


## Products

Portrait 3:4. Views: `front`, `back`, `drape` (worn / draped, also shown on card hover), `detail` (close-up of border / zari / pallu). If only `-front` exists it is used for every view.

| Product | Files |
|---|---|
| Ruby Temple-Border Silk | `s1-front` `s1-back` `s1-drape` `s1-detail` |
| Emerald Zari Silk | `s2-front` `s2-back` `s2-drape` `s2-detail` |
| Peacock Blue Silk | `s3-front` `s3-back` `s3-drape` `s3-detail` |
| Ivory Elephant Silk | `s4-front` `s4-back` `s4-drape` `s4-detail` |
| Palace Check Silk | `k1-front` `k1-back` `k1-drape` `k1-detail` |
| Kanchi Rani Check Silk | `k2-front` `k2-back` `k2-drape` `k2-detail` |
| Rose Half Saree | `h1-front` `h1-back` `h1-drape` `h1-detail` |
| Mint Half Saree | `h2-front` `h2-back` `h2-drape` `h2-detail` |
| Bengal Garden Brocade | `z1-front` `z1-back` `z1-drape` `z1-detail` |
| Banarasi Gold Brocade | `z2-front` `z2-back` `z2-drape` `z2-detail` |
| Festive Maroon Zari | `z3-front` `z3-back` `z3-drape` `z3-detail` |
| Saffron Festive Brocade | `z4-front` `z4-back` `z4-drape` `z4-detail` |
| Crimson Bridal Zari | `b1-front` `b1-back` `b1-drape` `b1-detail` |
| Ivory & Gold Bridal | `b2-front` `b2-back` `b2-drape` `b2-detail` |
| Blush Bridal Brocade | `b3-front` `b3-back` `b3-drape` `b3-detail` |
| Emerald Bridal Silk | `b4-front` `b4-back` `b4-drape` `b4-detail` |
| Royal Purple Bridal | `b5-front` `b5-back` `b5-drape` `b5-detail` |
| Gold Zari Blouse Piece | `bl1-front` `bl1-back` `bl1-drape` `bl1-detail` |
| Emerald Silk Blouse | `bl2-front` `bl2-back` `bl2-drape` `bl2-detail` |
| Ruby Brocade Blouse | `bl3-front` `bl3-back` `bl3-drape` `bl3-detail` |

## Try the Look (8 looks)

Portrait, roughly 4:5.

- `look-l1` — Ruby Gopuram
- `look-l2` — Emerald Mayil
- `look-l3` — Peacock Dusk
- `look-l4` — Kanchi Rani
- `look-l5` — Bengal Garden
- `look-l6` — Banarasi Gold
- `look-l7` — Ivory Elephant
- `look-l8` — Crimson Muhurtham

## Muse Film

`muse-film.mp4` in `src/assets/videos/` (16:9). Optional poster `muse-film.jpg` in photos. The Sound button appears only when a video is present.

## Lifestyle columns (Muse Film side strips)

Portrait photos `lifestyle-1` … `lifestyle-16`.

## Muse Reels

Vertical 9:16 videos in `src/assets/videos/` (`.mp4` or `.webm`); optional poster image in `photos/`.

- `reel-1.mp4` (poster `reel-1.jpg`) — Temple-border drape
- `reel-2.mp4` (poster `reel-2.jpg`) — Bridal zari, up close
- `reel-3.mp4` (poster `reel-3.jpg`) — Palace check in the breeze
- `reel-4.mp4` (poster `reel-4.jpg`) — Brocade at golden hour
- `reel-5.mp4` (poster `reel-5.jpg`) — Ivory and gold
