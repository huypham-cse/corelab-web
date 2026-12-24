# Project status

Last verified on 22 December 2026, against source commit `c2df4a1` and this preparation branch. Update this page whenever a status changes.

- **Implemented:** works in the current code
- **Disabled:** built, but switched off
- **Planned:** not built or not connected
- **Unverified:** exists, but nobody has proved that it works in production

## Features

| Feature                                                    | Status               | Notes                                                                                    |
| ---------------------------------------------------------- | -------------------- | ---------------------------------------------------------------------------------------- |
| Homepage, navigation, three themes, UI library             | Implemented          |                                                                                          |
| Newton lesson with rule-based feedback, CSV and reset      | Implemented          | Runs are not saved after reload                                                          |
| Pendulum and projectile simulations                        | Implemented          | Illustrative; do not meet the lesson standard yet                                        |
| Problem solving from a typed prompt                        | Planned              | The prompt is only stored and displayed                                                  |
| Registration, sign-in, recovery, profile, history, contact | Implemented          | See the redirect problem below                                                           |
| Registration and recovery emails on the live site          | **Not working**      | The email links lead to a local address                                                  |
| Newton AI hint                                             | Disabled, unverified | Function is deployed; it rejects the live site's origin because its settings are missing |
| Donation checkout, VietQR, Casso webhook                   | Disabled, unverified | Functions are deployed; the live checkout says that the channel is not ready             |
| Fund total                                                 | Implemented          | Reads 0 ₫ from 0 donations                                                               |
| Google Sheets ledger                                       | Planned              |                                                                                          |

## Needs the owner

1. **Fix live email links.** Supabase does not accept the two published Auth addresses. It replaced both with `http://127.0.0.1:5173/`, so registration and recovery links from the live site do not open CoreLab. Add the two `huypham-cse.github.io` addresses from the [Supabase section](DEVELOPMENT.md#supabase), set the Site URL to `https://huypham-cse.github.io/corelab-web/`, and test with a real inbox.
2. **Restore GitHub Actions.** No CI job has started, because GitHub reports a billing lock on the account.
3. **Review two pieces of sample content.** The UI library's card example says that 100 kits have been handed out, and the Virtual Lab shows new visitors five identical "Đề bài 1" history entries. Both read as real.

## Known gaps

| Gap                                                                                         | Effect                                                                                   |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Four of the seven sliders in `simulation.html` do nothing                                   | They are disabled, but take up space                                                     |
| Simulation sliders show 0–100, not physical units                                           | Students must read the units in the explanation text                                     |
| A duplicate username at registration returns a server error                                 | The visitor may see an untranslated message. Not tested live                             |
| A saved non-default theme is applied after the script loads                                 | Possible brief flash of the default colors                                               |
| Every page loads the Supabase client, about 66 KB compressed including CoreLab's own code   | Loading it only where needed must not break email links that return to the homepage      |
| Three step URLs show the same checkout from step 1                                          | The UI library labels them as separate steps                                             |
| Account preview pages shift when their banner and sample rows appear                        | Layout shift reaches 0.12 on `history.html?preview=1`                                    |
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

**Browser: Chromium, production build served below `/corelab-web/`**

- All 20 pages at 320, 390, 768, 1024, 1440 and 1920 px: no sideways scroll, missing files or script errors.
- Phone and desktop journeys against simulated Supabase responses: failed and successful sign-in, return to the requested page, profile, history, contact, lab prompt, sign-out, registration, recovery, and checkout in both open and closed states.
- axe reported no violations on any page at 390 and 1440 px. Before this work it reported three types: small targets, a table keyboard users could not scroll, and unnamed color swatches.
- Newton prediction, two runs, feedback, CSV and reset, with and without reduced motion.

| Measurement                             | Before | After        |
| --------------------------------------- | ------ | ------------ |
| Homepage download                       | 2.0 MB | 0.5 MB       |
| Sign-in page download                   | 4.3 MB | 0.6 MB       |
| UI library download                     | 5.0 MB | 0.6 MB       |
| Homepage layout shift at 1024 px        | 0.147  | 0.000        |
| Focus-ring contrast on the contact form | 1.97:1 | At least 3:1 |

**Not verified**

- Real registration and recovery emails, and any signed-in session against the live project
- Real Casso events, bank transfers, QR scans and Sheets delivery
- Real AI responses
- The database migration history and Edge Function versions in the Supabase dashboard
- Safari, Firefox, physical phones and tablets, and screen readers
