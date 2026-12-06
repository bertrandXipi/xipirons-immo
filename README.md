# xipirons-immo

Source of [immo.xipirons.fr](https://immo.xipirons.fr/), the French-language landing page for Xipirons Immobilier: a service that builds interactive 3D web pages for selling building plots, small subdivisions (3 to 30 lots) and house-and-plot packages, based on the French cadastral map, IGN terrain data and local zoning rules (PLU/PLUi).

This repository holds the marketing site only. The 3D studio it presents is a separate project; the page embeds the live demonstrator ([terrain-saint-sornin.xipirons.fr](https://terrain-saint-sornin.xipirons.fr/)) in a modal iframe that is loaded only when the visitor opens it.

## What the page contains

- Hero, problem statement and demo section with screenshots of the 3D studio
- Comparison table against consumer 3D tools, desktop planning software and developer-grade platforms
- Three priced offers (per-plot showcase, subdivision pack, builder catalogue subscription) and an optional AI qualification agent
- Case study of the Saint-Sornin plot, with AI-generated renders labelled under Article 50 of the EU AI Act
- Method, FAQ and contact section (WhatsApp link, copy-to-clipboard email button)
- `schema.org` structured data (JSON-LD) in `index.html`, plus `llms.txt`, `robots.txt` and `sitemap.xml` for search engines and LLM crawlers
- Legal notice (`mentions-legales.html`) and privacy page (`confidentialite.html`)

## Stack

Plain static HTML, CSS and JavaScript, no build step and no dependencies.

- `index.html`: the full page
- `styles.css`: styles
- `app.js`: vanilla JS, about 370 lines
  - animated topographic contour lines drawn in SVG (paused off-screen and when `prefers-reduced-motion` is set)
  - compact sticky header, accessible mobile menu, active-section highlighting via `IntersectionObserver`
  - progressive reveal of sections on scroll
  - demo modal that mounts the iframe on first open
  - one-click email copy with a toast message
- Self-hosted variable fonts: Mona Sans and JetBrains Mono (`assets/fonts/`)

Deployed with GitHub Pages (`CNAME` points to `immo.xipirons.fr`, `.nojekyll` disables Jekyll).

## Running locally

Any static file server works, for example:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## Data and licences

The page itself loads no external data at runtime. The data it describes, used by the 3D demonstrator, comes from French public sources:

- Cadastral parcels: Plan cadastral informatisé (DGFiP / Etalab), Licence Ouverte
- Orthophotos, elevation and neighbouring buildings: IGN Géoplateforme (BD ORTHO, RGE ALTI, BD TOPO), Licence Ouverte
- Zoning rules: the applicable PLU/PLUi

Fonts are distributed under the SIL Open Font License 1.1 (licence files in `assets/fonts/`). The photorealistic house renders in `assets/img/` are AI-generated illustrations and are labelled as such on the page.

No licence is declared for the site's own code and copy; all rights reserved by the author.
