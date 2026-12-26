# CoreLab

CoreLab is a cardboard physics kit and a virtual lab for Vietnamese high-school students. The kit holds six Grade 10 mechanics experiments. The virtual lab has the same six: a student predicts, builds, measures and explains the result with their own readings. Donations are meant to fund kits for classes.

**Live site:** https://huypham-cse.github.io/corelab-web/ (interface in Vietnamese)

The site is static HTML, Tailwind CSS 4 and vanilla JavaScript, with three.js for the kit, built with Vite and published on GitHub Pages. Supabase provides accounts, private user data and server functions.

## Quick start

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:5173/. The committed `.env` contains only public browser settings. The Supabase key in it is filled in by `node scripts/setup-donations.mjs`. Open pages through Vite; `file://` and Live Server do not process the CSS and modules.

## What works today

| Area                                                                           | Status                                                 |
| ------------------------------------------------------------------------------ | ------------------------------------------------------ |
| Homepage, origin story, six handbook experiments, Newton lesson, design system | Implemented                                            |
| Accounts, profile, lab history, contact form                                   | Implemented. Live emails need a test with a real inbox |
| AI hints in the Newton lesson                                                  | Built, disabled                                        |
| Donations through VietQR and SePay                                             | Built, disabled                                        |
| Private Google Sheets ledger                                                   | Planned                                                |

[Project status](docs/STATUS.md) has the evidence and known gaps.

## Repository layout

```text
src/
  main.js        Entry point for every page
  templates/     Page content and shared HTML. Edit here
  ui/            Shared interface behavior: menu, forms, toast, dialogs
  features/      One module per product area: account, auth, donations, fund, homepage, origin story
  kit/           The kit in 3D: parts, experiments, scroll story
  lab/           Virtual Lab: physics, lessons, workspace
  lib/           Supabase client, Auth rules, DOM and storage helpers
  styles/        CSS: shared, homepage, lab, other pages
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
| [Design direction](docs/DESIGN.md)                      | Source of the identity, storyboard, decisions, review scores          |
| [The origin story](docs/ORIGIN-STORY.md)                | Storyboard, first-visit rules, sources and image rights               |
| [The six experiments](docs/EXPERIMENTS.md)              | Physics models, assumptions, how a lesson works                       |
| [Experiment specification](docs/EXPERIMENT-TEMPLATE.md) | Designing, building and reviewing a physics lesson                    |
| [Donation runbook](docs/DONATIONS.md)                   | Bank account, VietQR, SePay, reconciliation, Sheets                   |
| [Status](docs/STATUS.md)                                | What is implemented, disabled, planned or unverified                  |
| [Roadmap](docs/ROADMAP.md)                              | The next three workstreams                                            |
| [Figma mapping](design/IMPLEMENTATION.md)               | Which design frame became which page                                  |
