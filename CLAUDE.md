# Working on CoreLab

CoreLab is a Vietnamese virtual physics lab: static multi-page HTML, Tailwind CSS 4, vanilla JavaScript and Vite, with Supabase behind it. Start with [README.md](README.md), then read the guide for the area you are changing. [docs/STATUS.md](docs/STATUS.md) says what is live, disabled and unverified; check it against the code before relying on it.

## Rules

- Website text is Vietnamese. Documentation and code comments are English.
- Edit `src/templates/`, then run `npm run generate`. Never edit `web/` by hand. Commit both.
- Keep the 20 page URLs, `public/assets/` URLs, `VITE_*` names, Edge Function names and applied migrations unchanged. Add a new migration for a schema change.
- Links and assets must work below `/corelab-web/`. Use `./` paths and run `npm run test:dist` after a build.
- Keep the navy-and-white identity and logo. Use stylized 2D or 3D illustration, not photorealistic people.
- Show an empty or unavailable state when real data is missing. Never invent donors, totals or impact numbers.
- Keep service keys, bank details, passwords and one-time codes out of Git, docs and browser code. This repository is public.
- Live donations and the AI tutor are off. Turn either on only when the owner asks, following its guide.

## Before finishing a change

```sh
npm run generate && npm test && npm run build && npm run test:dist
```

Then review the diff, including `web/`, and use the checklist in [docs/UI-UX.md](docs/UI-UX.md#checklist-for-interface-changes) for interface work. `npm run test:live` needs network access to Supabase.

## Branches

`codex/corelab-web` is the default source branch. `codex/pages` holds only the compiled site. Pushing source does not publish it; see [publishing](docs/DEVELOPMENT.md#publish-to-github-pages).
