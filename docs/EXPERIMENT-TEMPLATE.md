# Experiment specification

Every CoreLab lesson follows this standard. The Newton lesson is the reference implementation. The Vietnamese summary for teachers is the `experiment-standard.html` page; update both when the standard changes.

## How a lesson is built

| Part              | Newton example                          | Rule                                                                                               |
| ----------------- | --------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Model             | `measure()` in `src/features/newton.js` | A pure function: validates input, returns unrounded SI values, never touches the page              |
| Feedback          | `compareRuns()`                         | A pure function of recorded runs. Draws a causal conclusion only when exactly one variable changed |
| Page              | `src/templates/newton.mjs`              | Predict → test → record → compare → explain → apply                                                |
| Controller        | `initNewton()`                          | Connects controls, table, animation, CSV and reset                                                 |
| Styles            | `src/styles/newton.css`                 | One file per lesson; shared cards come from `story.css`                                            |
| Tests             | `tests/newton.test.js`                  | Hand-calculated values, boundaries and every feedback branch                                       |
| AI hint, optional | `supabase/functions/newton-coach/`      | Added after the lesson works without it                                                            |

**The AI is never the physics.** It receives only checked inputs, the server recomputes the results, and its text cannot change a measurement. The rule-based feedback must be complete without it.

The six handbook experiments follow the same flow; their models and assumptions are in [the six experiments](EXPERIMENTS.md). They still need a teacher's review.

## Reference values: Newton's second law

Ideal cart starting from rest, constant net force, no friction. `a = F/m`, and `s = ½at²` after 2 s, so `s = 2a`. Force is 0–12 N and mass 1–6 kg, both in whole steps. Defaults are 4 N and 2 kg.

| Force | Mass | Acceleration | Distance after 2 s |
| ----- | ---- | ------------ | ------------------ |
| 4 N   | 2 kg | 2 m/s²       | 4 m                |
| 4 N   | 4 kg | 1 m/s²       | 2 m                |
| 8 N   | 2 kg | 4 m/s²       | 8 m                |
| 0 N   | Any  | 0 m/s²       | 0 m                |

The animation lasts 2 s and the track represents 24 m. A lesson holds up to 30 runs. CSV columns are `run,force_N,mass_kg,acceleration_m_s2,distance_m`.

## Specification form

Copy this for each new lesson. If a field does not apply, say why.

```text
IDENTITY
  ID / slug / version:
  Vietnamese title / grade / topic / duration:
  Prior knowledge:
  Author / physics reviewer / teacher / UX reviewer:

LEARNING
  Goals (observable verbs) and how each is demonstrated:
  Opening question and prediction choices:
  Common misconceptions:

MODEL
  Equations and sources:
  Assumptions and where the model stops being valid:
  Initial conditions / sign convention:

VARIABLES  (name, symbol, SI unit, default, min, max, step, error message)
  Independent:
  Controlled:
  Dependent (displayed precision):

EXPECTED OUTPUTS  (at least 3 calculated by hand: default, boundary, zero if meaningful)
  Inputs -> outputs, rounding tolerance:

FLOW
  Steps, and how the student knows each is complete:
  States: initial, running, result, error, table full, after reset:

DATA
  Table columns and units / run limit / chart axes:
  CSV column names / what is saved, where, and for how long:
  Label that values are simulated:

TEACHING FEEDBACK
  Condition -> Vietnamese message:
  Case where more than one variable changed:
  AI (if any): data sent, limits, fallback, how accuracy is judged:

REAL-WORLD COMPARISON
  Equipment / classroom steps / safety stop conditions:
  Sources of error / conclusion students submit:

ASSESSMENT
  Rubric, 0-2 each: reasoned prediction, control of variables, use of data,
  explanation with the model, sources of error

EVIDENCE
  Tests and results / browsers and devices / date / approvals:
```

## Review criteria

A lesson stays **in review** until every item has evidence.

**Physics**

- [ ] The reviewer confirmed the equations, assumptions, units and at least three hand calculations
- [ ] Screen and CSV values agree with the model within the stated rounding
- [ ] Animation speed and simulated time are clearly distinguished

**Teaching**

- [ ] A teacher confirmed that it suits the grade and that the rubric is usable
- [ ] Feedback is correct when each variable changes alone, when both change, and when neither does
- [ ] Classroom steps have been safety-checked

**Behavior**

- [ ] No prediction, empty table, full table, repeated runs and reset during animation all work
- [ ] Sliders work with arrow keys, and results are announced to screen readers
- [ ] Passes the [interface checklist](UI-UX.md#checklist-for-interface-changes)

**AI, when used**

- [ ] Sends no name, email or profile data
- [ ] Slow, offline, signed-out and over-limit cases fall back to the built-in hint
- [ ] Accuracy was evaluated on a fixed set of runs, separately from the physics tests

Repeat the relevant reviews when the model, steps or AI input change.

## Turning on the Newton AI hint

**Status: built and disabled.** It uses the OpenAI Responses API and has not been verified with a real response.

1. Set `OPENAI_API_KEY`, `OPENAI_MODEL` and `CORELAB_SITE_ORIGINS` in Edge Function Secrets.
2. Complete the AI review items above.
3. Build with `VITE_NEWTON_AI=true` and [publish](DEVELOPMENT.md#publish-to-github-pages).
4. Test signed in and signed out on the live site.
