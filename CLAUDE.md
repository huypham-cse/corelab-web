# Working on CoreLab

CoreLab is a cardboard physics kit and a Vietnamese virtual lab. The site is static multi-page HTML, CSS, vanilla JavaScript, three.js and Vite, with Supabase behind it. Start with [README.md](README.md), then read the guide for the area you are changing. [docs/STATUS.md](docs/STATUS.md) says what is live, disabled and unverified; check it against the code before relying on it.

## Rules

- Website text is Vietnamese. Documentation and code comments are English.
- Edit `src/templates/`, then run `npm run generate`. Never edit `web/` by hand. Commit both.
- Keep the 21 page URLs and `404.html`, `public/assets/` URLs, `VITE_*` names, Edge Function names and applied migrations unchanged. Add a new migration for a schema change.
- Links and assets must work below `/corelab-web/`. Use `./` paths and run `npm run test:dist` after a build.
- The handbook and 3D kit are the visual identity; read [docs/DESIGN.md](docs/DESIGN.md) before changing the look. Keep the logo. No photorealistic people.
- Figures and articles in `story.html` come from `src/templates/origin-sources.mjs`; read [docs/ORIGIN-STORY.md](docs/ORIGIN-STORY.md) before changing them.
- Physics lives in `src/lab/models.js`. Change it together with its tests and [docs/EXPERIMENTS.md](docs/EXPERIMENTS.md).
- After changing `src/kit/`, run `npm run assets:render` so the stills match.
- Show an empty or unavailable state when real data is missing. Never invent donors, totals or impact numbers.
- Keep service keys, bank details, passwords and one-time codes out of Git, docs and browser code. This repository is public.
- The owner asked for live donations on 25 December 2026; follow [docs/DONATIONS.md](docs/DONATIONS.md). The AI tutor is off. Turn it on only when the owner asks.

## Before finishing a change

```sh
npm run generate && npm test && npm run build && npm run test:dist
```

Then review the diff, including `web/`, and use the checklist in [docs/UI-UX.md](docs/UI-UX.md#checklist-for-interface-changes) for interface work. `npm run test:live` needs network access to Supabase.

## Branches

`codex/corelab-web` is the default source branch. `codex/pages` holds only the compiled site. Pushing source does not publish it; see [publishing](docs/DEVELOPMENT.md#publish-to-github-pages).
