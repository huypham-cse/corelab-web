# Architecture

## Overview

```text
src/templates/*.mjs --npm run generate--> web/*.html --vite build--> dist/ --> codex/pages --> GitHub Pages
                                              |
                                         src/main.js (behavior and CSS on every page)
                                              |
                      Supabase: Auth, tables with row-level security, Edge Functions
```

Each page is a complete HTML document. There is no client-side router or framework. `src/main.js` runs on all 20 pages and starts every module; a module returns early when its markup is absent.

## Where each feature lives

| Feature                           | Pages                                                                     | Template            | Browser code                                     | Backend                                        |
| --------------------------------- | ------------------------------------------------------------------------- | ------------------- | ------------------------------------------------ | ---------------------------------------------- |
| Homepage story                    | `index`                                                                   | `story.mjs`         | `features/story.js`                              | None                                           |
| Navigation, footer, policy dialog | All                                                                       | `components.js`     | `ui/menu.js`, `ui/policy-dialog.js`              | None                                           |
| UI library and themes             | `themes`                                                                  | `theme-library.mjs` | `ui/theme-library.js`                            | None                                           |
| Lab entry and free simulations    | `virtual-lab`, `simulation`                                               | `virtual-lab.mjs`   | `features/virtual-lab.js`, `features/physics.js` | `lab_sessions`                                 |
| Newton lesson                     | `newton`                                                                  | `newton.mjs`        | `features/newton.js`                             | `newton-coach` (disabled)                      |
| Experiment standard               | `experiment-standard`                                                     | `newton.mjs`        | None                                             | None                                           |
| Sign-in and recovery              | `register`, `login`, `forgot-password`, `reset-password`, `auth-callback` | `auth.mjs`          | `features/auth.js`, `lib/auth-core.js`           | Supabase Auth                                  |
| Profile, history, donations       | `account`, `history`, `transactions`                                      | `account.mjs`       | `features/account.js`                            | `profiles`, `lab_sessions`, `donation_intents` |
| Contact                           | `contact`                                                                 | `contact.mjs`       | `features/contact.js`                            | `contact_messages`                             |
| Fund total                        | `fund`                                                                    | `story.mjs`         | `features/live-donations.js`                     | `corelab_fund_total()`                         |
| Checkout                          | `donate` and three older step URLs                                        | `donate.mjs`        | `features/live-donations.js`                     | `corelab-donate`, `casso-webhook`              |

`src/templates/pages.mjs` is the registry of public file names. Shared code follows two rules: `lib/` holds helpers and services, and `ui/` holds interface behavior that belongs to no single feature.

## Main journeys

**Free simulation.** The prompt on `virtual-lab.html` is saved in session storage and, for a signed-in student, in `lab_sessions`. `simulation.html` shows the prompt beside a pendulum or projectile model. Nothing interprets the prompt or solves the problem.

**Newton lesson.** Predict, run, record, compare, export. All calculations happen in the browser. Runs are lost on reload. See the [experiment specification](EXPERIMENT-TEMPLATE.md).

**Accounts.** Auth uses the PKCE flow, so an email link must open in the browser that requested it. Account pages redirect signed-out visitors to `login.html?next=…`; `safeNext()` allows only known pages. A database trigger creates the profile at registration. Adding `?preview=1` to an account page shows its layout with sample data and no queries.

**Donations.** The checkout asks `corelab-donate` whether giving is enabled and stays closed when it is not. See the [donation runbook](DONATIONS.md).

## Data and authorization

| Object                                               | Who can access it                                                                   |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `profiles`                                           | Owner reads, and updates name and username                                          |
| `lab_sessions`                                       | Owner reads, creates and deletes                                                    |
| `contact_messages`                                   | Owner sends and reads their own; staff read them in the Supabase dashboard          |
| `donation_intents`                                   | Signed-in donor reads id, code, amount and dates of their own. Edge Functions write |
| `corelab_edge_limits`                                | Edge Functions only                                                                 |
| `corelab_fund_total()`                               | Everyone; returns the verified total and count only                                 |
| `confirm_corelab_donation()`, `take_corelab_quota()` | Edge Functions only                                                                 |

Row-level security and column grants enforce this in the database. Hiding something in the browser is not access control.

All three Edge Functions set `verify_jwt = false` in `supabase/config.toml` because they check callers themselves: `casso-webhook` by signature, `newton-coach` by user token and origin, `corelab-donate` by origin, with sign-in optional. An origin check limits browsers, not scripts, so quotas and validation still matter.

| Function         | Daily limit                  |
| ---------------- | ---------------------------- |
| `newton-coach`   | 15 per account, 250 in total |
| `corelab-donate` | 1,000 new receipts in total  |

## Browser storage

| Key                                        | Storage | Content                        |
| ------------------------------------------ | ------- | ------------------------------ |
| `corelab-theme`                            | Local   | Selected theme                 |
| `corelab-problem`, `corelab-local-history` | Session | Lab prompts                    |
| `corelab-receipt`                          | Session | Current donation receipt id    |
| Supabase session                           | Local   | Managed by the Supabase client |
