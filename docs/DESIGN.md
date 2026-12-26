# Design direction

The site looks like the CoreLab handbook, third edition, and the 3D model of the finished kit. Those two files, supplied by the owner on 24 December 2026, are the primary visual reference. `themes.html` shows the resulting system in use; the values are in `src/styles/main.css`.

## The idea

**Stand the box up and it becomes the measuring board.** The underside of the kit carries the centimetre grid that four experiments hang on. The homepage builds up to that moment, and the Virtual Lab continues from it with the same board, parts, tables and worksheet numbers.

Two objects from the kit do the interface work. The ruler is every slider, the step rail and the page progress. The black thread needle, _kim chỉ_, is every pointer.

## What was taken from the sources

| Element                            | Source                            | Use                                                                        |
| ---------------------------------- | --------------------------------- | -------------------------------------------------------------------------- |
| Navy `#0b2c7d`, ink `#14284b`      | Cover band, headings              | Headings, main buttons, mission section                                    |
| Orange `#e8751a`                   | Section bars and step numbers     | Same, and nothing else                                                     |
| Red `#c8380f`                      | Start line, reading line          | Reading lines and measured values                                          |
| Yellow `#ffc845`                   | Label on the cover                | Support button only                                                        |
| Kraft `#d8b283`                    | Box material                      | Box and ruler edges, never behind text                                     |
| Cream, pale green, pale blue       | Question, theory and figure boxes | The same three meanings in the lab                                         |
| Montserrat 300 and 800             | Handbook text                     | All text. Weight contrast replaces colour effects                          |
| Header line and navy footer rule   | Every handbook page               | Site header and footer                                                     |
| Tables 1 to 6, six lid icons       | Pages 4 to 9, lid                 | Worksheets, design-system page                                             |
| Corrugated edge, navy front, label | Front face of the box             | Site footer; the logo sits on its white label                              |
| Centimetre grid, on sky and navy   | Underside of the box              | Page heads, contact, sign-in, donation, fund board, mission                |
| Box, cart, cap wheels, nuts, bands | 3D model                          | Rebuilt in `src/kit/`, same dimensions, printed faces taken from the model |

Montserrat has no Greek letters, arrows or subscript digits. Greek comes from a 9 KB Manrope subset, subscripts are real `<sub>` markup, and arrows are not used. `tests/pages.test.js` checks this.

## Challenges to the brief, and the decisions

| Concern                                                                                               | Decision                                                                                                                                                        |
| ----------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A premium look can make a cardboard kit seem expensive or out of reach                                | Corrugated edges, bottle caps and rubber bands stay visible. No glossy studio lighting                                                                          |
| Long scroll scenes trap people who came to do something                                               | Both main actions are on the first screen. Scrolling is never intercepted, and a ruler jumps to any part                                                        |
| 3D excludes cheap phones and some users                                                               | The page is complete without it. Stills replace 3D without WebGL, with data saving on, on devices reporting 2 GB of memory or less, and on phones held sideways |
| Three colour themes dilute one identity                                                               | Themes were removed. `themes.html` is now the design system                                                                                                     |
| The pendulum, projectile and typed-prompt screens are not in the handbook, and the prompt did nothing | Removed. `simulation.html` now holds the six handbook experiments                                                                                               |
| A lab that fills in answers teaches nothing                                                           | Students predict first, read the scale themselves, and compute one row before the rest is filled in                                                             |
| A live fund display invites invented numbers                                                          | It shows only the reconciled total. Today that is 0 ₫, with a sentence that says so                                                                             |

## Motion

Every movement copies something the kit does, or answers an action. Nothing loops except the light around the link to the origin story.

| Movement                                                  | When                                    | Where                                 |
| --------------------------------------------------------- | --------------------------------------- | ------------------------------------- |
| Buttons rise and go down like a key                       | Hover, press                            | `.button`, `.presets`                 |
| The loaded band swings on its pin and settles             | Fund board opens, or a donation arrives | `.hook-art`                           |
| The live board, the ruler and the needle stretch together | Nut clicked                             | `kit/reading.js`, `features/home.js`  |
| A hung nut drops onto its hook                            | Click                                   | `.hang`                               |
| Lid icons are drawn line by line                          | First time in view                      | `.lid-row`                            |
| A specimen slip is scanned, checked and stamped           | Scroll; by itself on phones             | `.slip`, `features/fund.js`           |
| Drawn boxes round the pointer turn into real ones         | Pointer; one pass when first in view    | `[data-lamp]`, `features/home.js`     |
| A sent message folds into an envelope and flies off       | Message saved                           | `.letter`, `ui/letter.js`             |
| One orange line slides along the menu                     | Hover, focus, navigation                | `.nav-line`, `ui/menu.js`             |
| Experiment cards rise in turn                             | First time in view                      | `.lab-index`                          |
| Two carts roll, bump and can be pulled                    | First time in view, drag, button        | `kit/carts.js`                        |
| The opening box turns under the pointer and coasts        | Drag, arrow keys, button                | `kit/origin.js`                       |
| The red line shows that it can be moved                   | First time in view                      | `[data-wipe]`                         |
| Card needle stands at the share of runs measured          | Worksheet kept in this browser          | `features/lab-index.js`               |
| New step slides in; dialog, toast and menu open           | Action                                  | `lab.js`, `main.css`                  |
| Pages dissolve into each other under a fixed header       | Navigation                              | `@view-transition` in `components.js` |

`src/ui/effects.js` starts the entrances. It hides an element only while that element is below the window, and does nothing with reduced motion.

The laboratory of the origin story is drawn with hidden lines removed, so a table covers what is behind it. In the giving and fund pictures a line drawing is something still wanted and a solid object is something that exists. The fund board turns one drawn nut solid for each reconciled donation, up to ten.

## Homepage storyboard

The box is the only subject from first to last. One warm light from the upper left, one cool fill.

| Part | Purpose                             | Camera and object                     | Headline                                  | Transition                                | Interaction                             |
| ---- | ----------------------------------- | ------------------------------------- | ----------------------------------------- | ----------------------------------------- | --------------------------------------- |
| 0    | Say what it is in five seconds      | Closed box, right, three-quarter view | Phòng thí nghiệm nằm trong một chiếc hộp. | Lid opens                                 | Two buttons                             |
| 1    | Show that it is a course, not a toy | Higher view into the box              | Mở nắp là thấy sổ tay.                    | Handbook slides to the front              | Scroll                                  |
| 2    | Show that every part is ordinary    | Nearly from above, box moves left     | Toàn những thứ quen tay.                  | Handbook returns, layers rise             | Labels                                  |
| 3    | Show how it packs                   | Lower, exploded into three layers     | Ba lớp, xếp vừa một hộp cao 5 cm.         | Contents leave, lid closes, box stands up | Labels                                  |
| 4    | The idea of the page                | Level with the printed board          | Dựng hộp lên là có bảng đo.               | A pin lands on point C                    | Dimensions                              |
| 5    | Six reasons to use it               | One view per experiment               | Một hộp, sáu thí nghiệm.                  | Parts of one experiment replace the last  | Choose or scroll; each opens its lesson |

After the story, a full-width ruler lets the visitor hang nuts and read the needle, a drag line turns the handbook drawing into the 3D scene, and the mission and fund follow.

On upright screens the box takes the space that each chapter's text leaves free. With reduced motion the scene jumps between finished poses. Text hides briefly between chapters where the box would cross it.

## Review record, 24 December 2026

Six passes over the rendered site in Chromium, at 320 to 1920 px.

| Pass               | Found and fixed                                                                                                                                                            |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Creative director  | Box covered the headline; the handbook-to-3D comparison hid the load behind its own line                                                                                   |
| UX                 | Phones stayed at the bottom of the page after a step change; the ruler and its controls did not fit one screen; an unreachable donation service left the page almost empty |
| 3D art director    | Cardboard too orange; tongue of the lid passed through the front wall; labels overlapped                                                                                   |
| Physics educator   | Force equilibrium failed for some pin positions; repeated runs were miscounted; chart axes had awkward values                                                              |
| First-time visitor | Correct answers were not shown as correct; landscape phones got an unreadable scene                                                                                        |
| Final polish       | Hidden table text caused sideways scroll in the lab; small touch targets on tablets                                                                                        |

### Scores

Self-assessment by the implementer, out of 10. Four areas stay below the target of 9. Raising them needs evidence from real phones, a physics teacher and live giving.

| Dimension                               | Score | Reason                                                                                                                     |
| --------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------- |
| Faithfulness to the handbook and 3D kit | 9.5   | Printed faces, dimensions, tables and figures come from the sources                                                        |
| Originality and identity                | 9     | One idea carries the whole site                                                                                            |
| Typography                              | 9     | Checked for clipped marks and missing glyphs                                                                               |
| Art direction                           | 9     |                                                                                                                            |
| 3D presentation                         | 9     |                                                                                                                            |
| Scroll storytelling                     | 9     |                                                                                                                            |
| User experience                         | 9     | All six lessons completed from start to finish by script                                                                   |
| Mobile                                  | 8.5   | Checked in emulation only, not on a real phone                                                                             |
| Scientific correctness                  | 8.5   | Models are tested, but no physics teacher has reviewed the lessons                                                         |
| Accessibility                           | 9     | No axe violations at 390 and 1440 px; no screen-reader test                                                                |
| Performance                             | 8     | 1.2 MB with 3D on the homepage; frame rate on a cheap phone is unknown                                                     |
| Donation usability and transparency     | 8.5   | Tested with simulated responses; live giving is off. HUST Giving could not be inspected, so it was not used as a reference |
