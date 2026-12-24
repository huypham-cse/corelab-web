# CoreLab

CoreLab is a virtual physics lab for Vietnamese high-school students. A student predicts an outcome, changes one variable, watches the simulation and explains the result with their own measurements. The longer-term goal is to fund physical kits so that classes can repeat the experiments with real equipment.

**Live site:** https://huypham-cse.github.io/corelab-web/ (interface in Vietnamese)

The site is static HTML, Tailwind CSS 4 and vanilla JavaScript, built with Vite and published on GitHub Pages. Supabase provides accounts, private user data and server functions.

## Quick start

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173/. The committed `.env` contains only public browser settings, so no configuration is needed. Open pages through Vite; `file://` and Live Server do not process the CSS and modules.

## What works today

| Area                                                                     | Status                                                              |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------- |
| Homepage, UI library, Newton lesson, pendulum and projectile simulations | Implemented                                                         |
| Accounts, profile, lab history, contact form                             | Implemented. Email links from the live site need a Supabase setting |
| AI hints in the Newton lesson                                            | Built, disabled                                                     |
| Donations through VietQR and Casso                                       | Built, disabled                                                     |
| Private Google Sheets ledger                                             | Planned                                                             |

[Project status](docs/STATUS.md) has the evidence and known gaps.

## Repository layout

```text
src/
  main.js        Entry point for every page
  templates/     Page content and shared HTML. Edit here
  ui/            Shared interface behavior: menu, forms, toast, themes, motion
  features/      One module per product area: account, auth, donations, labs
  lib/           Supabase client, Auth rules, DOM and storage helpers
  styles/        CSS, loaded in the order set by main.js
web/             Generated HTML, committed. Do not edit
public/assets/   Original images; web/ inside it holds the optimized copies pages load
scripts/         Page generation, image tools, build and live checks
supabase/        Database migrations and Edge Functions
tests/           Node unit tests
docs/            Guides listed below
design/          Figma exports and the original page mapping
```

## Documentation

| Read this                                               | For                                                                   |
| ------------------------------------------------------- | --------------------------------------------------------------------- |
| [Architecture](docs/ARCHITECTURE.md)                    | How pages, features and the backend fit together                      |
| [Development and publishing](docs/DEVELOPMENT.md)       | Commands, environment variables, testing, GitHub Pages                |
| [UI and UX](docs/UI-UX.md)                              | Design baseline, responsive and accessibility rules, change checklist |
| [Experiment specification](docs/EXPERIMENT-TEMPLATE.md) | Designing, building and reviewing a physics lesson                    |
| [Donation runbook](docs/DONATIONS.md)                   | Bank account, VietQR, Casso, reconciliation, Sheets                   |
| [Status](docs/STATUS.md)                                | What is implemented, disabled, planned or unverified                  |
| [Roadmap](docs/ROADMAP.md)                              | The next three workstreams                                            |
| [Figma mapping](design/IMPLEMENTATION.md)               | Which design frame became which page                                  |
