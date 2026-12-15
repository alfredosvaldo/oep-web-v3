# OEP Web v3

Separate continuation of the OEP interface. The v2 working files were restored byte-for-byte from the snapshot taken before the redesign, including the prior uncommitted changes.

## Local preview

`npm run dev -- --hostname 127.0.0.1 --port 3003`

The local `node_modules` link reuses v2 dependencies. On another computer, run `npm ci`.

## Validation and static export

`npm run check:atlas`

`GHPAGES=1 npm run build`

The export is written to `out/`. With `public/CNAME` set to `oep-chile.com`, assets, data and routes use the domain root. Without that file, `GHPAGES=1` uses the repository prefix `/oep-web-v3/`.

The shared atlas index and URL filters connect the map, table, project details, profiles and comparison. The homepage opens with the requested headline and a quiet, silent video backdrop, followed by the full-size map. The video pauses outside the viewport and has a still-image fallback for reduced motion.

## Verified in this version

- Data generation from the quarterly reports' deduplicated base (26,695 unique IDs at 2026-T3); each record matches its detail chunk and exact source investment.
- Totals match for all regions, sectors and companies; accent-insensitive search and URL serialization pass.
- Antofagasta → Energía → table → project panel → region comparison → shared link → profile: 11 projects and US$ 7,161.5 million throughout.
- Project links restore the open panel. Escape closes it and returns focus. The mobile filter sheet supports keyboard focus.
- Static routes respond under /oep-web-v3/; v2 routes remain available under /oep-web-v2/.
- Production export includes 545 pages. v2 was independently rebuilt and all 599 source/data files were verified against its original snapshot.

## Publishing

The source repository is `alfredosvaldo/oep-web-v3`; GitHub Pages serves the `gh-pages` branch at https://oep-chile.com/. Keep `public/CNAME` in every export so deployments preserve the custom domain.

Data: `scripts/build-data.mjs` reads the monthly base `../BBDD SEA /SEIA/Mensuales/SEIA_sin_duplicados_latest.xlsx` and its R control values `SEIA_latest_controles.json`, both written by `run_mensual.sh` (same method as the quarterly reports; run on the 1st of each month by launchd). The cut-off labels (`lib/corte.generated.json`) are generated from the data; `periodo` is the last complete quarter. The quarterly reports (`public/data/informes/`, PDFs) are added by hand each quarter and are not regenerated. To check that a quarter's base still reproduces its published data: `OEP_MENSUAL=<folder with that quarter's base and controls> node scripts/build-data.mjs`. Publish with `bash scripts/deploy-gh-pages.sh`.

The background video was created with Gemini and provided by the project owner, who authorized its public release. The hero uses a tighter crop to keep the corner watermark outside the visible frame. Its silent derivative and poster are in `public/media/`. No employment estimates are derived from the SEIA data.

## Comparison access demo

Comparison lives at `/privado/comparacion/` and is removed from public navigation, contextual links and the sitemap. The old `/comparar/` route is no longer exported. The new page requests `noindex, nofollow`.

Example credentials: user `demo`, password `OEPdemo2026`. The session lasts for the current browser tab, survives reloads, and can be closed with “Cerrar sesión”. Shared URLs preserve comparison parameters and require the example login in a new session.

This is a **client-side demonstration, not real access control**. GitHub Pages, its JavaScript, source repository and SEIA data remain public. Do not use this gate for confidential content or real passwords. Production private access requires server-side authentication and authorization. The split access layout draws on the existing Permiscopio pilot, using OEP branding.
