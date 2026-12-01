# folio 2026

Saitec's folio. Live: https://saitec.github.io/github-run/folio-2026/

Forked from https://github.com/brunosimon/folio-2025 (MIT, (c) 2025 Bruno Simon).

## What changed

- The world is Sai's journey now: 3D letters, career road, projects, lab, socials and credits.
- Content lives in `sources/data/` (`career.js`, `projects.js`, `lab.js`, `social.js`).
- `node scripts/saitec-cards.mjs` paints the career labels and the What / How / Why cards.
- `node scripts/saitec-letters.mjs <areas.glb> <areas-compressed.glb>` rebuilds the letters and the career road from Bruno's original models.
- An HTML preloader shows a flickering floor while the 3D world loads.
- `.env.example` holds working values. Copy it to `.env` before building, or the intro hangs.
- Analytics removed. Uncompressed `.wav` music and the Blender `resources/` folder are left out for size.

## Run

```bash
cp .env.example .env
npm install --force
npm run dev
npm run build
```

The world, car, physics and music are Bruno Simon's work. Keep his license.
