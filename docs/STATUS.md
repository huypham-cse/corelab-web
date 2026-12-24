# Project status

Site checked on 24 December 2026 on the redesign branch. Live services were last checked on 22 December 2026. Update this page whenever a status changes.

- **Implemented:** works in the current code
- **Disabled:** built, but switched off
- **Planned:** not built or not connected
- **Unverified:** exists, but nobody has proved that it works in production

## Features

| Feature                                                    | Status               | Notes                                                                                    |
| ---------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| Homepage story, fund board, design system                  | Implemented          | Not published yet                                                                        |
| Six handbook experiments                                   | Implemented          | Need a [physics review](EXPERIMENTS.md); some kit values are assumed                     |
| Newton lesson with rule-based feedback, CSV and reset      | Implemented          | Runs are not saved after reload                                                          |
| Registration, sign-in, recovery, profile, history, contact | Implemented          | See the redirect problem below                                                           |
| Registration and recovery emails on the live site          | **Not working**      | The email links lead to a local address                                                  |
| Newton AI hint                                             | Disabled, unverified | Function is deployed; it rejects the live site's origin because its settings are missing |
| Donation checkout, VietQR, Casso webhook                   | Disabled, unverified | Functions are deployed; the live checkout says that the channel is not ready             |
| Fund total                                                 | Implemented          | Reads 0 ₫ from 0 donations                                                               |
| Google Sheets ledger                                       | Planned              |                                                                                          |

## Needs the owner

1. **Fix live email links.** Supabase does not accept the two published Auth addresses. It replaced both with `http://127.0.0.1:5173/`, so registration and recovery links from the live site do not open CoreLab. Add the two `huypham-cse.github.io` addresses from the [Supabase section](DEVELOPMENT.md#supabase), set the Site URL to `https://huypham-cse.github.io/corelab-web/`, and test with a real inbox.
2. **Restore GitHub Actions.** No CI job has started, because GitHub reports a billing lock on the account.
3. **Confirm the kit values** marked as assumed in [the six experiments](EXPERIMENTS.md#values-shared-by-all-models).

## Known gaps

| Gap                                                                                         | Effect                                                                                   |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Every page loads the Supabase client, about 80 KB compressed including CoreLab's own code   | Loading it only where needed must not break email links that return to the homepage      |
| Three older step URLs show the same checkout from step 1                                    | Kept for old links                                                                       |
| The browser cannot tell an unconfigured donation service from a network failure             | The page says that the channel is not ready, and claims no cause                         |
| Password reset signs the user out after saving, and reports any sign-out error as a failure | If the connection drops in between, the password has changed but the form shows an error |
| Webhook mismatches are not logged                                                           | Found only by [daily reconciliation](DONATIONS.md#daily-reconciliation)                  |

## Verification record

**Source and deployment**

- Before this work, a clean build was byte-identical to `codex/pages`. All 20 live pages matched that build, and all 56 assets returned HTTP 200. The changes on this branch are not published.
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

| Production build, 390 px, 1.6 Mbit/s | Download | Largest paint | Layout shift |
| ------------------------------------ | -------- | ------------- | ------------ |
| Homepage, including 3D               | 1.2 MB   | 2.5 s         | 0.000        |
| Hooke lesson, including 3D           | 0.7 MB   | 1.7 s         | 0.045        |
| Fund                                 | 0.25 MB  | 0.6 s         | 0.060        |

**Not verified**

- Real registration and recovery emails, and any signed-in session against the live project
- Real Casso events, bank transfers, QR scans and Sheets delivery
- Real AI responses
- The database migration history and Edge Function versions in the Supabase dashboard
- Safari, Firefox, physical phones and tablets, and screen readers
- 3D frame rate on real graphics hardware; the test browser draws in software
