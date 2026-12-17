# Tide & Timber Sea Kayak Tours

Built and maintained by [gtkrshnaaa](https://github.com/gtkrshnaaa).

Design stock sea kayak touring site with guided expeditions, live trip booking, packing guide, coastal route notes, and field journal.

The product requirements live in [docs/prd.md](docs/prd.md). The site renders directly from `file://` with no build step and ships with an unprivileged nginx container and Playwright coverage.

## Design Direction

Coastal editorial with deep pine, salt paper, muted terracotta, Lora serif display, and Inter body text. A refined, photography-first coastal tours system with hairline borders, soft ambient shadows, generous whitespace, and understated 8px controls. Clean cards and calm typography replace the field-guide poster treatment, and illustration slots are framed neutrally so real photography can drop straight in.

## Features

- Expedition list with live text search and difficulty filters plus empty-state reset.
- Six trip detail pages with route timeline, included kit, and a booking form that calculates party totals and extras.
- Booking confirmation with reference saved in localStorage for the trip.
- Interactive packing checklist persisted locally with progress bar and reset.
- Bespoke coastal SVG route map, tide windows table, and long-form field notes.
- Six Three.js coastal scene renders used across hero, trip cards, and journal.

- Bespoke Three.js scene renders captured through headless Chromium and optimized to 720px PNGs.
- Accessibility: skip link, keyboard focus states, live status regions, and automated axe checks.

## Pages

| Route | Purpose |
| --- | --- |
| `index.html` | Home with condition strip, hero, featured expeditions, coast map, guides, field notes, and booking CTA |
| `pages/trips.html` | Expedition catalogue with search, difficulty filters, and result count |
| `pages/trips/<slug>.html` | Six trip detail pages with itinerary, kit list, and booking form |
| `pages/routes.html` | Coastal route map, route notes, and tide windows |
| `pages/prepare.html` | Packing checklist, what to expect, and safety notes |
| `pages/field-notes.html` | Field notes index |
| `pages/field-notes/<slug>.html` | Three long-form field notes linked to trips |

## Local Preview

Open `index.html` directly in a browser, or serve over HTTP:

```bash
python3 -m http.server 4341 --bind 127.0.0.1
```

## Container Deployment

```bash
./scripts/sh/deploy.sh
```

Published on `http://127.0.0.1:4341` by default. Override with `HOST_PORT=4441 ./scripts/sh/deploy.sh`. Other commands: `./scripts/sh/redeploy.sh` and `./scripts/sh/teardown.sh`.

## Automated Tests

```bash
npm ci --ignore-scripts --no-audit --no-fund
npx playwright install chromium
npx playwright test --config tests/playwright.config.js
```

## Three.js Visual Renders

```bash
npm run render:visuals
```

The renderer is at `scripts/tools/render-visuals.js` with scene builders in `scripts/tools/renderer.js`. Visual metadata lives in `src/data/visuals.data.js`.

## Architecture

```text
w0032-tide-and-timber/
├── index.html
├── pages/
├── assets/images/visuals/
├── src/
│   ├── styles/site.css
│   ├── data/visuals.data.js
│   └── main.js
├── scripts/sh/, scripts/tools/
├── docker/
├── tests/
├── docs/prd.md
├── tasks/
├── package.json, package-lock.json
├── LICENSE
└── README.md
```
