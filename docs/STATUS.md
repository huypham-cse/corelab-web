# Project status

The redesign was published on 24 December 2026, and the feedback round with the new donation checkout on 25 December 2026. Auth, anonymous access and the fund total were last checked on 24 December 2026; other live services on 22 December 2026. Update this page whenever a status changes.

- **Implemented:** works in the current code
- **Disabled:** built, but switched off
- **Planned:** not built or not connected
- **Unverified:** exists, but nobody has proved that it works in production

## Features

| Feature                                                    | Status               | Notes                                                                                                                             |
| ---------------------------------------------------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Homepage story, fund board, design system                  | Implemented          | Live since 24 December 2026                                                                                                       |
| Origin story and first-visit opening                       | Implemented          | Live since 24 December 2026. See [the origin story](ORIGIN-STORY.md)                                                              |
| Six handbook experiments                                   | Implemented          | Need a [physics review](EXPERIMENTS.md); some kit values are assumed                                                              |
| Newton lesson with rule-based feedback, CSV and reset      | Implemented          | Runs are not saved after reload                                                                                                   |
| Registration, sign-in, recovery, profile, history, contact | Implemented          | Email confirmation is off for now                                                                                                 |
| Registration and recovery emails on the live site          | Unverified           | Limited to organization members until custom SMTP is set up                                                                       |
| Newton AI hint                                             | Disabled, unverified | Function is deployed; it rejects the live site's origin because its settings are missing                                          |
| Donation checkout, VietQR                                  | Unverified           | Shows a trial code until `scripts/setup-donations.mjs` has run once. No real transfer has been made                               |
| Casso webhook                                              | Disabled, unverified | Not connected. Transfers are confirmed by hand until then                                                                         |
| Fund total                                                 | Implemented          | Reads 0 ₫ from 0 donations                                                                                                        |
| Link previews                                              | Implemented          | One picture for the whole site, `assets/web/share.jpg`, and a sentence for each page, both in `components.js`. Not tested in Zalo |
| Email on the contact page                                  | Implemented          | The fanpage stays hidden until `channels` in `src/templates/contact.mjs` has one                                                  |
| Google Sheets ledger                                       | Planned              |                                                                                                                                   |

## Needs the owner

1. **Connect an email service.** Then turn email confirmation back on and test with a real inbox. Follow [sending Auth email](DEVELOPMENT.md#sending-auth-email).
2. **GitHub Actions stays off for now.** GitHub reports a billing lock on the account, and on 24 December 2026 the owner chose to leave it. Every pull request shows a failed `verify` check, so run the checks locally.
3. **Give the fanpage address** for the contact page.
4. **Send the new label artwork.** The box faces in `public/assets/kit/` carry the new contents list, set in the old design.
5. **Confirm the kit values** marked as assumed in [the six experiments](EXPERIMENTS.md#values-shared-by-all-models).

## Known gaps

| Gap                                                                                         | Effect                                                                                   |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Every page loads the Supabase client, about 80 KB compressed including CoreLab's own code   | Loading it only where needed must not break email links that return to the homepage      |
| Three older step URLs show the same checkout from step 1                                    | Kept for old links                                                                       |
| The browser cannot tell an unconfigured donation service from a network failure             | It shows the trial code and says that the donation was not saved                         |
| Password reset signs the user out after saving, and reports any sign-out error as a failure | If the connection drops in between, the password has changed but the form shows an error |
| Webhook mismatches are not logged                                                           | Found only by [daily reconciliation](DONATIONS.md#daily-reconciliation)                  |

## Verification record

**Source and deployment**

- Before this work, a clean build was byte-identical to `codex/pages`. All 20 live pages matched that build, and all 56 assets returned HTTP 200. The redesign replaced that build on 24 December 2026.
- After publishing, all 20 live pages loaded at 390 and 1440 px without missing site files, script errors or sideways scroll. The donation function refused the connection, as expected while it is not configured. The 3D homepage and one experiment ran on the live site.
- The handoff mentions a root `CLAUDE.md`. It had never been committed; this branch adds one.

**Live Supabase, without creating data or sending email**

- `npm run test:live` passes: Auth settings, rejected sign-in, and denied anonymous reads.
- Anonymous access to donation records, limits and the confirmation function is denied.
- The webhook rejects an unsigned request with 401.

**Browser: Chromium, 24 December 2026, redesign branch**

- 20 pages at 320, 390, 768, 1024, 1440 and 1920 px: no sideways scroll and no script errors.
- All six experiments from prediction to conclusion on a desktop screen, and three of them again at 390 px, including reload.
- Donation checkout against simulated responses: closed, unreachable, invalid input, transfer and confirmed.
- axe reported no violations at 390 and 1440 px.
- Homepage and lab without WebGL, with reduced motion and on a landscape phone. Homepage and menu by keyboard.

**Browser: Chromium, 24 December 2026, origin story branch, production build below `/corelab-web/`**

- First visit, skip, return after closing the browser, homepage button, last button, Back and Forward, five direct links and blocked storage behave as described in [the origin story](ORIGIN-STORY.md#first-visit).
- 21 pages at 390 and 1440 px: no sideways scroll, script errors or missing files. Origin story also at 320, 820, 1280 and 1920 px, on a landscape phone, without WebGL and with reduced motion.
- axe reported no violations in the story and homepage at 390 and 1440 px.
- Origin story: 0.25 MB before the 3D scene, 1.0 MB in total, layout shift 0.005.

Redesign measurements:

| Production build, 390 px, 1.6 Mbit/s | Download | Largest paint | Layout shift |
| ------------------------------------ | -------- | ------------- | ------------ |
| Homepage, including 3D               | 1.2 MB   | 2.5 s         | 0.000        |
| Hooke lesson, including 3D           | 0.7 MB   | 1.7 s         | 0.045        |
| Fund                                 | 0.25 MB  | 0.6 s         | 0.060        |

**Browser: Chromium, 25 December 2026, feedback round, production build**

- 22 pages at 320, 390, 768, 1024, 1440 and 1920 px: no sideways scroll and no script errors. axe reports one older issue, `label-content-name-mismatch`, on the lab steps and the colour swatches.
- Origin story: scrolling to the blueprint and back three times leaves the opening box complete.
- `404.html` at a nested address below `/corelab-web/`: pictures, styles and both links work.
- Printed worksheets on A4: each table stays on one page.

**Not verified**

- Real registration and recovery emails, and any signed-in session against the live project
- Real Casso events, bank transfers, QR scans and Sheets delivery
- Real AI responses
- The database migration history and Edge Function versions in the Supabase dashboard
- Safari, Firefox, physical phones and tablets, and screen readers
- 3D frame rate on real graphics hardware; the test browser draws in software
