# Architecture

## Overview

```text
src/templates/*.mjs --npm run generate--> web/*.html --vite build--> dist/ --> codex/pages --> GitHub Pages
                                              |
                                         src/main.js (behavior and CSS on every page)
                                              |
                      Supabase: Auth, tables with row-level security, Edge Functions
```

Each page is a complete HTML document. There is no client-side router or framework. `src/main.js` runs on all 21 pages and on `404.html`, which GitHub Pages shows for an unknown address, and starts the modules; a module returns early when its markup is absent. What only some pages need is loaded there: the 3D code, the lab, the checkout, the account pages, and the Supabase client, which every feature reaches through `backend()` in `lib/supabase.js`.

## Where each feature lives

| Feature                           | Pages                                                                     | Template                           | Browser code                                          | Backend                                        |
| --------------------------------- | ------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------- | ---------------------------------------------- |
| Homepage story                    | `index`                                                                   | `story.mjs`                        | `features/home.js`, `kit/story.js`                    | None                                           |
| Origin story                      | `story`                                                                   | `origin.mjs`, `origin-sources.mjs` | `features/origin.js`, `kit/origin.js`, `lib/intro.js` | None                                           |
| Navigation, footer, policy dialog | All                                                                       | `components.js`                    | `ui/menu.js`, `ui/policy-dialog.js`                   | None                                           |
| Design system                     | `themes`                                                                  | `design-system.mjs`                | `ui/design-system.js`                                 | None                                           |
| Virtual Lab index                 | `virtual-lab`                                                             | `virtual-lab.mjs`                  | `features/lab-index.js`                               | None                                           |
| Six experiments                   | `simulation?bai=<id>`                                                     | `virtual-lab.mjs`                  | `lab/lab.js` and the rest of `lab/`, `kit/`           | `lab_sessions`                                 |
| Newton lesson                     | `newton`                                                                  | `newton.mjs`                       | `features/newton.js`                                  | `newton-coach` (disabled)                      |
| Experiment standard               | `experiment-standard`                                                     | `newton.mjs`                       | None                                                  | None                                           |
| Sign-in and recovery              | `register`, `login`, `forgot-password`, `reset-password`, `auth-callback` | `auth.mjs`                         | `features/auth.js`, `lib/auth-core.js`                | Supabase Auth                                  |
| Profile, history, donations       | `account`, `history`, `transactions`                                      | `account.mjs`                      | `features/account.js`                                 | `profiles`, `lab_sessions`, `donation_intents` |
| Contact                           | `contact`                                                                 | `contact.mjs`                      | `features/contact.js`, `ui/letter.js`                 | `contact_messages`                             |
| Fund board                        | `fund`, homepage                                                          | `fund.mjs`, `story.mjs`            | `features/fund.js`                                    | `corelab_fund_total()`                         |
| Checkout                          | `donate` and three older step URLs                                        | `donate.mjs`                       | `features/live-donations.js`                          | `corelab-donate`, `sepay-webhook`              |

`src/templates/pages.mjs` is the registry of public file names. Shared code follows two rules: `lib/` holds helpers and services, and `ui/` holds interface behavior that belongs to no single feature.

## The 3D kit

| File                           | Holds                                                                                                    |
| ------------------------------ | -------------------------------------------------------------------------------------------------------- |
| `kit/parts.js`                 | Every part of the kit, in centimetres, and the box with its opening, layers and standing pose            |
| `kit/rigs.js`                  | The six experiments built from those parts. Each takes a state object and has named camera views         |
| `kit/stage.js`                 | Renderer, light, labels and camera framing. Draws only when asked, and shadows only when something moved |
| `kit/story.js`                 | Homepage scroll sequence                                                                                 |
| `kit/origin.js`, `kit/room.js` | Scenes of the origin story, and its drawing of a school lab                                              |
| `kit/stills.js`                | Poses for the still images, rendered by `npm run assets:render`                                          |
| `kit/reading.js`               | The live measuring board beside the homepage ruler                                                       |
| `kit/carts.js`                 | The two carts of the mission band                                                                        |
| `lab/models.js`                | Physics, with no drawing code                                                                            |
| `lab/lessons.js`               | Content, controls, tables and checks of each lesson                                                      |
| `lab/lab.js`, `lab/scene.js`   | Workspace, and its 3D view                                                                               |

The homepage, origin story, lab and stills use the same parts, so a change to the kit is made once.

## Main journeys

**First visit.** The site root opens `story.html` once; every named page opens directly. See [the origin story](ORIGIN-STORY.md#first-visit).

**Experiments.** `simulation.html` reads `?bai=` and opens one of six lessons; `#buoc-4` opens a step. The page works as soon as `lab.js` runs, with a handbook drawing. The 3D scene replaces it when ready, and never does if WebGL is missing. See [the six experiments](EXPERIMENTS.md).

**Newton lesson.** Predict, run, record, compare, export. All calculations happen in the browser. Runs are lost on reload. See the [experiment specification](EXPERIMENT-TEMPLATE.md).

**Accounts.** Auth uses the PKCE flow, so an email link must open in the browser that requested it. Account pages redirect signed-out visitors to `login.html?next=…`; `safeNext()` allows only known pages. A database trigger creates the profile at registration. Adding `?preview=1` to an account page shows its layout with sample data and no queries.

**Donations.** The checkout asks `corelab-donate` whether giving is enabled. When it is not, donors get a trial QR code that holds no account, and the donation waits unpaid. See the [donation runbook](DONATIONS.md).

## Data and authorization

| Object                                               | Who can access it                                                                   |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `profiles`                                           | Owner reads, and updates name and username                                          |
| `lab_sessions`                                       | Owner reads, creates and deletes                                                    |
| `contact_messages`                                   | Owner sends and reads their own; staff read them in the Supabase dashboard          |
| `donation_intents`                                   | Signed-in donor reads id, code, amount and dates of their own. Edge Functions write |
| `corelab_edge_limits`                                | Edge Functions only                                                                 |
| `corelab_fund_total()`                               | Everyone; returns the verified total and count only                                 |
| `confirm_corelab_transfer()`, `take_corelab_quota()` | Edge Functions only                                                                 |

Row-level security and column grants enforce this in the database. Hiding something in the browser is not access control.

All Edge Functions set `verify_jwt = false` in `supabase/config.toml` because they check callers themselves: `sepay-webhook` by signature, `newton-coach` by user token and origin, `corelab-donate` by origin, with sign-in optional. An origin check limits browsers, not scripts, so quotas and validation still matter.

| Function         | Daily limit                  |
| ---------------- | ---------------------------- |
| `newton-coach`   | 15 per account, 250 in total |
| `corelab-donate` | 1,000 new receipts in total  |

## Browser storage

| Key                         | Storage | Content                        |
| --------------------------- | ------- | ------------------------------ |
| `corelab-phieu-<lesson id>` | Local   | Prediction, runs, notes        |
| `corelab-receipt`           | Session | Current donation receipt id    |
| Supabase session            | Local   | Managed by the Supabase client |
