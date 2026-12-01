# folio 2026

Saitec's folio. Live: https://saitec.github.io/github-run/folio-2026/

Forked from https://github.com/brunosimon/folio-2025 (MIT, (c) 2025 Bruno Simon).

## What changed

- Name is Saitec everywhere, including the 3D letters (`scripts/saitec-letters.mjs` rebuilds them in `static/areas/*.glb`).
- `.env.example` now holds working values. Copy it to `.env` before building, or the intro hangs.
- Analytics tag removed. Social links point to Saitec.
- Uncompressed `.wav` music and the Blender `resources/` folder are left out for size.

## Run

```bash
cp .env.example .env
npm install --force
npm run dev
npm run build
```

Still Bruno's original content: projects, career and lab areas.
