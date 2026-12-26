# Development and publishing

## Commands

Run everything from the repository root with Node.js 24.

| Command                   | Purpose                                                                                             |
| ------------------------- | --------------------------------------------------------------------------------------------------- |
| `npm run dev`             | Generate pages and start Vite at http://127.0.0.1:5173/                                             |
| `npm run generate`        | Rebuild `web/` from the templates                                                                   |
| `npm test`                | Unit tests, internal links, generated-HTML drift, image budgets                                     |
| `npm run build`           | Generate pages and write the production site to `dist/`                                             |
| `npm run test:dist`       | Check that every reference in `dist/` works below `/corelab-web/`                                   |
| `npm run preview`         | Serve `dist/` locally                                                                               |
| `npm run test:live`       | Check live Auth settings and that anonymous reads are denied. Creates no account and sends no email |
| `npm run assets:optimize` | Rebuild `public/assets/web/` from the original images                                               |
| `npm run assets:render`   | Re-render the stills of the 3D kit. Needs Playwright; see `scripts/render-kit.mjs`                  |
| `npm run design:extract`  | Re-extract the original images and `design/manifest.json` from the Figma SVGs                       |
| `npm run format`          | Format the code with Prettier                                                                       |

## Change a page

1. Edit the page's file in `src/templates/`. The [feature table](ARCHITECTURE.md#where-each-feature-lives) names it.
2. Run `npm run generate` and reload. Vite updates CSS and JavaScript itself, but not templates.
3. Commit the template and the generated file together. `npm test` fails when they differ.

To add a page, add it to `src/templates/pages.mjs`. Vite finds new HTML files itself. Update the expected page count in `tests/application.test.js` and `scripts/check-dist.mjs`, and add the page to the library in `design-system.mjs`.

## Add an image

1. Put the original in `public/assets/`.
2. Add an entry to `src/templates/images.mjs` with its output width and original size.
3. Run `npm run assets:optimize`, then use `img('name', 'Vietnamese alt text')` in the template.

Entries marked `render` are stills of the 3D kit. Run `npm run assets:render` after changing `src/kit/`, with a name to render only one.

Each optimized copy must stay at or below 160 KB. Keep the originals: they are the source for the copies, and their URLs are public.

## Environment variables

Browser settings live in the root `.env*` files. Vite embeds every `VITE_` value in the public JavaScript at build time, so rebuild after a change.

| Variable                                             | Purpose                                                                                                              |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Public Supabase connection. Written by `scripts/setup-donations.mjs`                                                 |
| `VITE_SITE_URL`                                      | Optional site directory for email links. When empty, the current page's directory is used, which is correct on Pages |
| `VITE_NEWTON_AI`                                     | `true` shows the AI hint button. Unset in this repository                                                            |

| File                                          | In Git | Use                  |
| --------------------------------------------- | ------ | -------------------- |
| `.env`, `.env.development`, `.env.production` | Yes    | Shared public values |
| `.env.example`                                | Yes    | Reference            |
| `.env.local`                                  | No     | Your own overrides   |

Server settings are Supabase Edge Function Secrets. [`supabase/.env.example`](../supabase/.env.example) lists the names. Never put a service-role key, SePay key, OpenAI key, SMTP password or bank account in a `VITE_` variable or in Git.

## Supabase

The site moved to the project `qmcjdkrmwzlkrydpifbl` on 25 December 2026. `node scripts/setup-donations.mjs` sets it up from empty: tables, the two donation functions, their settings, the sign-in addresses below and the public key in `.env`. Nothing was copied from the old project, `tmpxlcfgoxirvrjwakxh`, which the published site uses until this version is published. Do not edit or rename an applied migration.

To use another project, change `project` in the script, the address in `.env.example` and the webhook address in [the donation runbook](DONATIONS.md).

Auth redirect URLs are full page addresses. Both pages of every address that hosts the site are listed in `supabase/config.toml`, which the script pushes:

```text
http://127.0.0.1:5173/auth-callback.html
http://127.0.0.1:5173/reset-password.html
http://localhost:5173/auth-callback.html
http://localhost:5173/reset-password.html
https://huypham-cse.github.io/corelab-web/auth-callback.html
https://huypham-cse.github.io/corelab-web/reset-password.html
```

Registration and recovery from the live site still need a test with a real inbox.

`CORELAB_SITE_ORIGINS` is a different setting. It takes origins only, such as `https://huypham-cse.github.io`, with no path or trailing slash.

### Sending Auth email

Supabase's built-in mail service [delivers only to members of the project's organization](https://supabase.com/docs/guides/auth/auth-smtp), and only two messages an hour. For this reason the owner turned off email confirmation in the old project on 24 December 2026: a new account could sign in at once, and nobody had proved that they own its address. The new project starts with confirmation on, so students cannot finish registration until the owner turns it off there or connects an email service. Password recovery emails do not reach students either way.

Before inviting students:

1. Set up a custom SMTP provider under Authentication → Emails → SMTP Settings. Its password belongs in Supabase only.
2. Turn on "Confirm email" again under Authentication → Sign In / Providers.
3. Register and reset a password with a real inbox outside the organization.

## Publish to GitHub Pages

Pages serves the root of the `codex/pages` branch. Merging source changes does not publish them.

1. On an up-to-date, clean source branch, run:

   ```sh
   npm ci && npm test && npm run build && npm run test:dist
   git fetch origin codex/pages
   git worktree add -B codex/pages ../corelab-pages origin/codex/pages
   ```

2. Replace the published files and review what changed:

   ```sh
   cd ../corelab-pages
   git rm -rq .
   cp -R ../corelab-web/dist/. .
   touch .nojekyll
   git add -A
   git status --short
   ```

   Only HTML files, `assets/` and `.nojekyll` belong on this branch. Stop if you see source, `.env` or configuration files.

3. Publish and clean up, naming the source commit:

   ```sh
   git commit -m "Publish CoreLab from <source commit>"
   git push origin codex/pages
   cd ../corelab-web && git worktree remove ../corelab-pages
   ```

4. Wait for the "pages build and deployment" run, then open the live homepage, `newton.html`, `login.html` and `donate.html`. Check the browser console and network panel for missing files.

To roll back, revert the publishing commit on `codex/pages` and push.

## Continuous integration

`.github/workflows/ci.yml` runs the tests, build and `test:dist`. As of 22 December 2026 no run has started: GitHub reports that the account is locked because of a billing issue. Branch-based Pages publishing still works. The owner chose on 24 December 2026 to leave the lock in place, so run the checks locally.

Behind an HTTP proxy, run live checks with `NODE_USE_ENV_PROXY=1`.

## Troubleshooting

| Symptom                           | Cause and fix                                                       |
| --------------------------------- | ------------------------------------------------------------------- |
| Page has no styling               | It was opened without Vite. Use `npm run dev` or `npm run preview`  |
| Template edit does not appear     | Run `npm run generate` and reload                                   |
| Port 5173 is busy                 | Stop the other server. Email links work only from allowlisted ports |
| Email link reports no session     | It opened in a different browser, or expired. Request a new one     |
| Account page opens the login page | The visitor is signed out. This is expected                         |
| No confirmation email             | Check spam, then the send limits and SMTP settings in Supabase      |
