# UI and UX

## Baseline

- **Identity.** The handbook and the 3D kit. [Design direction](DESIGN.md) lists the colors, type, storyboard and decisions. There is one theme.
- **Imagery.** The kit itself, drawn in 3D or as handbook line figures. No photorealistic people and no stock photos.
- **Language.** Vietnamese for everything a visitor can see or hear, including `alt` text, `aria-label` and validation messages.
- **Honest data.** Show a clear empty or unavailable state instead of sample figures. Sample content belongs only in `?preview=1` pages, with their banner.

`themes.html` shows the colors, type and components in use.

## CSS files

| File         | Holds                                                  |
| ------------ | ------------------------------------------------------ |
| `main.css`   | Tokens, base elements, buttons, fields, header, footer |
| `home.css`   | Homepage, stage labels                                 |
| `origin.css` | Origin story, loaded by `story.html` only              |
| `lab.css`    | Virtual Lab index and workspace, print styles          |
| `pages.css`  | Fund, donation, contact, account, sign-in, other pages |

Each file keeps its own responsive rules at the end. Only the Tailwind reset is used; there are no utility classes in the templates.

## Responsive behavior

| Width             | Layout                                                                               |
| ----------------- | ------------------------------------------------------------------------------------ |
| 320–899 px        | One column. In the lab, the scene stays at the top while instructions scroll         |
| From 900 px       | Side-by-side layouts                                                                 |
| Up to 1020 px     | Collapsed menu                                                                       |
| Under 480 px tall | Header scrolls away; the homepage and origin stories become normal pages with stills |

- No page scrolls sideways from 320 px up. Wide tables scroll inside `.table-scroll`, which needs `tabindex="0"`, `role="region"` and a label so that keyboard users can scroll it.
- On phones and tablets, controls are at least 44 px high and inputs use 16 px text, which stops iOS from zooming.
- `h1` and `h2` line height must stay at 1.1 or more, or stacked Vietnamese marks touch the line above.

## Accessibility

- Target WCAG 2.2 AA.
- Every control has a visible or screen-reader label. Status messages use `role="status"` or `aria-live`.
- Focus is always visible. The ring color is `--focus-ring`: blue by default, white on navy and slate surfaces. Set it on any new dark surface.
- The menu closes with Escape and returns focus to its button. The policy dialog returns focus to the link that opened it.
- With `prefers-reduced-motion`, animations and smooth scrolling are off, and every result is still shown.

## Loading

- Template images come from `public/assets/web/` through `img()`, which prints their dimensions to reserve space.
- `main.css` defines fallback fonts scaled to match Montserrat, so text does not reflow when it arrives. Recalculate them if the fonts change.
- three.js loads only on the homepage, in the origin story and in a lesson, after the page is usable. The scene draws a frame only when something changes.
- Budgets: 160 KB per image, 700 KB per page before the 3D scene, 1.3 MB with it, and layout shift below 0.1.

## Checklist for interface changes

- [ ] Checked at 320, 390, 768, 1024, 1440 and 1920 px with no page-level sideways scroll
- [ ] Completed the task with the keyboard alone, with focus visible throughout
- [ ] Checked text and focus-ring contrast
- [ ] Checked with WebGL turned off if the change touches the homepage, the origin story or a lesson
- [ ] Checked with reduced motion on
- [ ] Checked empty, loading, error and success states
- [ ] Long names, emails and numbers wrap
- [ ] New text is in Vietnamese and claims nothing that has not been verified
- [ ] Ran an automated accessibility check such as axe on each changed page
- [ ] Page weight and layout shift are within budget
- [ ] `npm test`, `npm run build` and `npm run test:dist` pass, and `web/` is committed
- [ ] For a release, tried it on a real iPhone or iPad and a real Android phone
