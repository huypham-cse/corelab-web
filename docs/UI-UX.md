# UI and UX

## Baseline

- **Identity.** Navy and white, the CoreLab logo, Montserrat for headings and controls, Be Vietnam Pro for body text. The homepage adds warm accents and tells a story from question to virtual test to physical kit.
- **Themes.** CoreLab Original (`original`) is the default. Ocean Lab (`midnight`) and Paper & Copper (`warm`) change the color tokens. The choice is stored in the browser.
- **Imagery.** Stylized 2D or 3D illustration. No photorealistic people.
- **Language.** Vietnamese for everything a visitor can see or hear, including `alt` text and `aria-label`.
- **Honest data.** Show a clear empty or unavailable state instead of sample figures. Sample content belongs only in `?preview=1` pages, with their banner, and in the UI library.

`themes.html` shows the colors, type and components in use.

## CSS order

`src/main.js` loads the files in this order. Later rules override earlier ones, so changing the order changes the design.

1. `story.css`: homepage, and the `.project-*` and `.story-*` styles that content pages share
2. `newton.css` and `donate.css`: one page each
3. Font files
4. `main.css`: Tailwind, color tokens, base elements, original layout
5. `refinements.css`: type scale, full-width layout, hover and motion
6. `responsive.css`: phone, tablet and touch rules

## Responsive behavior

| Width        | Layout                                                |
| ------------ | ----------------------------------------------------- |
| 320–599 px   | One column                                            |
| 600–767 px   | Two-column library, compact account navigation        |
| 768–1100 px  | Collapsed menu; simulation controls beside the canvas |
| From 1101 px | Desktop menu and layout                               |

- No page scrolls sideways from 320 px up. Wide tables scroll inside `.table-scroll`, which needs `tabindex="0"`, `role="region"` and a label so that keyboard users can scroll it.
- Up to 1100 px, main controls are at least 44 px high and inputs use 16 px text, which stops iOS from zooming. On desktop, no target is smaller than 24 px.
- On short landscape screens the header scrolls away and the Auth artwork is hidden.

## Accessibility

- Target WCAG 2.2 AA.
- Every control has a visible or screen-reader label. Status messages use `role="status"` or `aria-live`.
- Focus is always visible. The ring color is `--focus-ring`: blue by default, white on navy and slate surfaces. Set it on any new dark surface.
- The menu closes with Escape and returns focus to its button. The policy dialog returns focus to the link that opened it.
- With `prefers-reduced-motion`, animations and smooth scrolling are off, and every result is still shown.

## Loading

- Template images come from `public/assets/web/` through `img()`, which prints their dimensions to reserve space.
- `main.css` defines fallback fonts scaled to match the web fonts, so text does not reflow when they arrive. Recalculate them if the fonts change.
- Budgets: 160 KB per optimized image, 700 KB per page on first load, and layout shift below 0.1.

## Checklist for interface changes

- [ ] Checked at 320, 390, 768, 1024, 1440 and 1920 px with no page-level sideways scroll
- [ ] Completed the task with the keyboard alone, with focus visible throughout
- [ ] Checked all three themes, including text and focus-ring contrast
- [ ] Checked with reduced motion on
- [ ] Checked empty, loading, error and success states
- [ ] Long names, emails and numbers wrap
- [ ] New text is in Vietnamese and claims nothing that has not been verified
- [ ] Ran an automated accessibility check such as axe on each changed page
- [ ] Page weight and layout shift are within budget
- [ ] `npm test`, `npm run build` and `npm run test:dist` pass, and `web/` is committed
- [ ] For a release, tried it on a real iPhone or iPad and a real Android phone
