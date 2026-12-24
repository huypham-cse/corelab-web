# The origin story

`story.html`, "Chạm vào khoa học", explains why CoreLab exists before the homepage explains what the kit is. It opens by itself on a first visit to the site root. The homepage links to it with "Theo dõi hành trình CoreLab".

## What the page does

One idea runs through it: a real measuring board answers a question that a page of print cannot. The page starts as print and ends as the box.

| Chapter      | Id           | What happens                                                                                                      |
| ------------ | ------------ | ----------------------------------------------------------------------------------------------------------------- |
| 0 Opening    | `#mo-dau`    | The Hooke drawing from the handbook lifts off the page and becomes the 3D board. Touching the nuts pulls the band |
| 1 Conditions | `#dieu-kien` | 100 squares, 38.73 of them filled, the five figures of the report on one axis, scope and source                   |
| 2 Class      | `#tiet-hoc`  | Three reports of shortage, then two about people who built their own equipment                                    |
| 3 Question   | `#cau-hoi`   | A blueprint of a school lab turns into the CoreLab box in the same view, then close-ups                           |
| 4 Hope       | `#uoc-mo`    | The mission: what exists, what is aimed at, what is not done                                                      |
| 5 Start      | `#bat-dau`   | The box closes in the first frame of the homepage                                                                 |

The first published version also had a table of the six experiments, a Hooke trial and a chapter from screen to table. The owner had them removed on 25 December 2026; the Virtual Lab and the homepage cover the same ground.

The plumb line on the right, from handbook page 2, is the progress bar and the chapter menu. Phones get a ruler at the bottom instead.

## First visit

`src/lib/intro.js` holds the rules. The script it exports runs in the `<head>` of `index.html` before anything is painted.

- Only the bare site root redirects, with `location.replace`, so Back never returns to a redirect. `index.html`, every other page, addresses with a hash, and Supabase email links do not.
- Skipping, reaching the last chapter or following any link to another CoreLab page writes `corelab_story_completed_v1` to `localStorage`. After that the root shows the homepage.
- When storage cannot be written, the root shows the homepage and the button remains the way in. Redirecting would repeat on every visit.
- Without JavaScript the root is the homepage and the story is a complete static page.

Raise the version in `INTRO_KEY` to show a new story to everyone once more.

## Code

`src/templates/origin.mjs` (page), `origin-sources.mjs` (evidence), `src/styles/origin.css` (loaded by this page only), `src/features/origin.js` (scroll, opening touch, counters), `src/kit/origin.js` (3D scenes), `src/kit/room.js` (the lab blueprint). One canvas stays behind the page, and each scene is framed into a slot of the layout.

Without WebGL, or on a screen under 480 px tall, the page uses drawings and stills. With reduced motion, scenes change without travel and the figures do not count up.

`corelab-lab-screen.png`, a capture of the `moment-luc` lesson, is no longer used. It stays because public asset URLs are kept.

## Evidence

All links were opened on 24 December 2026.

| Source                                                                    | Date        | Used for                                                 |
| ------------------------------------------------------------------------- | ----------- | -------------------------------------------------------- |
| Ministry of Education and Training, 2024–2025 report, page 33, section 7b | 22 Aug 2025 | 38.73% for upper secondary, other levels, 50.63% average |
| Giáo dục Việt Nam                                                         | 17 Nov 2022 | Lessons without equipment                                |
| VOV                                                                       | 14 Feb 2024 | 54.3% nationwide, a different reporting period           |
| Người Lao Động                                                            | 2 Oct 2024  | Teachers coping with shortages                           |
| Giáo dục & Thời đại                                                       | 25 Mar 2024 | Pupils who built four experiment sets                    |
| Dân trí                                                                   | 31 Jan 2025 | A teacher who has built equipment for over 20 years      |
| TNU Journal of Science and Technology 229(01/S), pp. 47–55                | 2024        | A study of a self-made concurrent-forces set             |

Limits to respect when editing:

- The figures cover **minimum teaching equipment in all subjects**, not physics equipment, and not the share of pupils without a lab.
- **50.63% is doubtful as a 2024–2025 figure.** The press quoted the same number in August 2024 for the 2023–2024 year, with other values for each level. The page shows it as a secondary bar, says so and links to that article. Do not use it as a headline or to show a trend.
- The articles describe the wider situation. None of them is about CoreLab, and the page says so.
- Headlines are quoted word for word; summaries are ours.
- VOV reports 58.9% for upper secondary in an earlier period. Its screenshot shows that figure, so the summary says that it cannot be compared with 38.73%.

## Image rights

The clippings are screenshots of the five article pages, taken on 25 December 2026 at the owner's request. They show the masthead, headline, date and opening lines, link to the article and name the publisher. Advertising, share buttons and sidebars are hidden and the page says so. The author portrait on Dân trí, which did not load, is hidden too. Nothing else is altered.

**No publisher has given permission.** Remove a screenshot if its publisher objects. Keep article photographs out: they belong to other people, and the one in Giáo dục & Thời đại shows recognisable students.

To replace one, capture the page about 1360 px wide at double density, crop it to the article, save it as `public/assets/press-<id>.png`, set its size in `images.mjs` and run `npm run assets:optimize`.

No photograph of a finished kit exists in the project, so every picture of it is the 3D model. Never present it as a photo.

## Review of the first version, 24 December 2026

Self-assessed by the implementer against rendered pages, not by users or a teacher.

| View              | Main problems found and fixed                                                             | Still open                                         |
| ----------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------- |
| Creative director | Handbook, room and box were separate pictures; they now change into each other            | A photo of the real kit would strengthen chapter 5 |
| Documentary       | 50.63% presented as new; carts described as self-assembled; press shown without responses | Figures need updating with each yearly report      |
| UX                | Overlaps at 320 px, unclear touch target, chapter jumps landing mid-animation             | The story is 17 to 25 screens long                 |
| Motion and 3D     | Close-up hid the bands; canvas lost its lower edge behind the header                      | Not measured on a real graphics card               |
| Physics           | Start value, pointer height and result all come from the lab's Hooke model                | Kit constants are assumed; a teacher should review |
| Engineering       | Per-page CSS, shared 3D check, first-visit rules covered by tests                         | Not run in Safari or Firefox                       |
