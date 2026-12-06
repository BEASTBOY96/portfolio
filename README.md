# Kavin Madheswaran — Portfolio

Static portfolio site deployed on Vercel. No build step: every page is a self-contained `.dc.html` file that renders in the browser via `support.js`.

## Pages

| Route (live) | File | Notes |
|---|---|---|
| `/` | `Portfolio Home v2.dc.html` | Home / Work. Work cards, testimonials, Pills Deliver "coming soon" modal |
| `/about` | `About.dc.html` | Bio, sagas, skills, photos. Contains **demo buttons** (see below) |
| `/things-i-love` | `Play.dc.html` | Anime / games / movies shelves |
| `/infinity-withdrawals` | `Infinity Case Study v2.dc.html` | Case study |
| `/infinity-invoicing` | `Infinity Invoicing Case Study.dc.html` | Case study |
| `/pills-code` | `Pills Code Case Study.dc.html` | Case study |

Routes are defined in `vercel.json` (rewrites + redirects). Internal links in deploy/ use the clean routes; old `.dc.html` page URLs redirect to them.

## Shared components

Imported into pages with `<dc-import name="…">`.

| File | Purpose |
|---|---|
| `Loader.dc.html` | First-visit loader (once per session, min 0.6 s) |
| `Logo.dc.html` | Animated logo with hover power-up + sound. Images in `assets/logo-a.png`, `assets/logo-b.png` |
| `MobileNav.dc.html` | Mobile header + menu |
| `Footer.dc.html` | Contact links, Dragon Radar, hunt modal |
| `Orb.dc.html` | A hidden Dragon Ball (one per page) + the Shenron wish experience and claim form |

## Scripts

| File | Purpose |
|---|---|
| `support.js` | Runtime that renders `.dc.html` files. Do not edit |
| `mute.js` | Global mute button, first-visit sound modal, pointer tip. State in `localStorage.kSoundOff` / `kSoundModal`. `?soundintro` in the URL forces the modal |
| `sfx.js` | Short synthesized UI sounds (`window.KSFX`) |
| `features.js` | Site switches. `dragonHunt: false` hides the Dragon Balls, radar and Shenron everywhere |
| `lock.js` | Password locks for case studies. Edit `PASSWORD` and the `locked` true/false list at the top |
| `kanji-tip.js` | Hover tooltips for the kanji seals |
| `image-slot.js` | Image placeholder element, used on Home and Things I love only |

## Backend: Dragon Ball claims

- `integrations/dragon-claims.gs` — Google Apps Script web app (source of truth; paste into Apps Script to deploy).
- Front end posts claims from `Orb.dc.html` → `claim()` → `CLAIMS_URL`.
- Each claim is logged to the "Dragon ball winners" sheet, the owner is notified, and the winner receives a styled email.
- "Hire Kavin" and custom typed wishes are not sent to the backend.

## Client storage keys

| Key | Store | Meaning |
|---|---|---|
| `kavin-orbs` | localStorage | Dragon Balls found |
| `k-vouchers` | localStorage | Claims made in this browser |
| `kSoundOff` | localStorage | Sound muted |
| `kSoundModal` | localStorage | Sound intro modal dismissed |
| `kavin-loaded` | sessionStorage | Loader already shown this session |

## Assets

`assets/` is organised by page/feature (`infinity/`, `invoicing/`, `pills/`, `about/`, `anime/`, `games/`, `movies/`, `logos/`, `senseis/`, `sfx/`). Screenshots and photos are served as resized JPEGs; transparent images stay PNG/WebP. Originals (`.png` next to a `.jpg` of the same name) are kept as source files and are not loaded by the site.

## Demo buttons — never ship

`About.dc.html` has two testing buttons: **DEMO: SUMMON SHENRON** (`demoSummon`) and **DEMO: SOUND INTRO** (`demoSound`). Remove them from any export or deploy build; keep them in working files.

## Deploy

1. Push the project root to Vercel (static, no build command).
2. `vercel.json` handles routes and cache headers (`/assets/*` cached 30 days; pages always revalidate).
3. After changing `integrations/dragon-claims.gs`, redeploy it in Apps Script as a new version (URL stays the same).

## Not used by the live site

`Mobile Preview.dc.html` (internal phone/tablet preview tool), `Take a Break.dc.html`, `Pills Code Case Study.dc-print.html`, `doc-page.js`, `assets/email/`, `uploads/`, and the original `.png` files that have `.jpg` replacements.
