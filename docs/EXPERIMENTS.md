# The six experiments

The Virtual Lab follows the handbook: same parts, same order, same tables. This page records the physics behind it. Code is in `src/lab/models.js`; content is in `src/lab/lessons.js`. The [experiment specification](EXPERIMENT-TEMPLATE.md) still applies to every lesson.

## Values shared by all models

| Quantity                       | Value                 | Basis                                 |
| ------------------------------ | --------------------- | ------------------------------------- |
| Nut M8                         | 4 g                   | Handbook: ten nuts weigh 39.5 g       |
| g                              | 9.8 m/s²              | Textbook                              |
| Cart                           | 40 g                  | **Assumed.** Students weigh their own |
| Hook, bent from a paper clip   | 0.1 nut               | **Assumed**                           |
| Round bands of lesson 2        | 6.0 cm pulled flat    | **Assumed**, about 0.5 mm per nut     |
| Spread between two releases    | ± 6.5 % acceleration  | **Assumed**, never gains energy       |
| Rolling resistance             | 0.008                 | **Assumed**                           |
| Energy held by spinning wheels | 8 % of the empty cart | **Assumed**                           |

The ruler of lesson 1 tilts less than a real one would: the angle shows which side is heavier and by how much, not true degrees. The rod in the kit is 15 cm long; other radii exist only on the web.

Weigh and measure a real kit, then replace the assumed values. Each lesson tells the student which ones its model uses.

## Models

| Lesson               | Model                                                                                            | Expected result                                                                   |
| -------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------- |
| 1. Torque            | n₁·d₁ = n₂·d₂ on a 20 cm ruler, hooks within 9.5 cm, hook weight added to both sides             | 2 nuts at 3 cm balance 1 nut at about 5.7 cm; 3 nuts at 3 cm balance at about 8.5 |
| 2. Adding forces     | Two calibrated round bands and 8 nuts; the knot is solved numerically                            | The parallelogram gives 8 nuts before reading error                               |
| 3. Mechanical energy | Constant acceleration on a 28.5 cm board, h measured between marks 24 and 9                      | About 13 % less kinetic energy than g·h; extra nuts change the speed by under 3 % |
| 4. Collisions        | Momentum conserved at contact; restitution 0 (velcro) or 0.92 (band)                             | Soft: half the speed. Elastic: cart 1 almost stops                                |
| 5. Centripetal force | r = 10 to 20 cm, slowed by rolling resistance; without the rod the cart leaves along the tangent | F grows with v² ÷ r                                                               |
| 6. Hooke's law       | 7.6 cm at 2 nuts, about 1 mm more per nut                                                        | A nearly straight line, k about 39 N/m                                            |

## How a lesson works

Seven steps: learn, predict, build, run, measure, analyse, conclude. Students may move freely between them.

- **Measuring is real work.** The student moves a reading line onto the needle, or marks frames of a 240 frame-per-second video. A wrong reading is refused with a hint about which way it is off. The value stored is what the student read, so rounding error is real.
- **Calculated columns stay blank** until the student works out one row.
- **A conclusion needs data.** Step 7 offers its answers only after enough runs are on the sheet, and the right answer is not always in the same place.
- **Textbook questions** open to a short explained answer. The answers were checked against published solutions, not by a teacher.
- Worksheets stay in the browser under `corelab-phieu-<lesson id>`. CSV files have fixed column names with units and a source column that says the data are simulated.
- A signed-in student can save a text summary to `lab_sessions`.

## Add or change a lesson

1. Add the model to `models.js` with range checks, and tests with hand-calculated values to `tests/lab.test.js`.
2. Add the lesson to `lessons.js`, its drawing to `diagrams.js` and its rig to `src/kit/rigs.js`.
3. Add it to `experiments` in `src/templates/components.js`, add a still to `images.mjs`, then run `npm run assets:render`.
4. Have a physics teacher review it. **None of the six has been reviewed yet.**
