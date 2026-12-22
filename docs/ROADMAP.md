# Roadmap

Three workstreams, in recommended order. Each should be its own set of pull requests. Resolve the [owner actions](STATUS.md#needs-the-owner) first: students cannot finish registering on the live site until the Auth addresses are fixed.

## 1. UI and UX

Keep the navy-and-white identity, logo and recognizable controls. Use stylized 2D or 3D imagery.

1. Replace sample content that looks real with honest empty states.
2. Rework the simulation page: remove the four unused sliders, show values in SI units, and make the canvas the focus on phones.
3. Make the Virtual Lab a catalog of lessons with grade, topic and duration, and make clear that a typed prompt is only a note.
4. Extend the homepage's illustration style to the Virtual Lab, fund and sign-in pages.
5. Merge the layered desktop, refinement and responsive CSS one page at a time, comparing screenshots.
6. Test on real iOS and Android devices and with a screen reader.

**Done when** the [interface checklist](UI-UX.md#checklist-for-interface-changes) passes on every changed page, and a student can find and start a lesson on a phone without help.

## 2. Physics experiments

1. Have a physics teacher review the Newton lesson against the [specification](EXPERIMENT-TEMPLATE.md) and record approval.
2. Upgrade the pendulum to the full lesson standard. The model exists; it needs prediction, recorded runs, units, export, feedback and a stated small-angle limit.
3. Extract shared lesson code (run table, CSV, reset, animation) once two lessons use it.
4. Upgrade projectile motion, then choose the next topic with teachers.
5. **Separately**, evaluate AI tutoring: build a fixed set of runs with expected guidance, have a teacher score the replies for accuracy and tone, and test limits and failures. Enable it only if it does better than the built-in feedback.

**Done when** each lesson has every review item signed off and works fully with AI turned off.

## 3. Live donations

Follow the [donation runbook](DONATIONS.md). Resume only when the owner asks.

1. Decide on the account and its legal holder, fund-use wording, refund process and the person responsible for reconciliation.
2. Add logging for signed but unmatched transfers, without donor details, so that problems are visible before the daily check.
3. Let existing receipts show their status after new donations are switched off.
4. Connect Casso, secrets and the private Sheet with donations disabled, then pass the signed-event and database tests.
5. Make one small real transfer with the owner's approval, and trace it through the receipt, public total and Sheet.
6. Launch on the owner's approval, with daily reconciliation from the first day.

**Done when** every item in [verify before launch](DONATIONS.md#verify-before-launch) has a dated result.
