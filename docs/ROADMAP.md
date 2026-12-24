# Roadmap

Three workstreams, in recommended order. Each should be its own set of pull requests. Resolve the [owner actions](STATUS.md#needs-the-owner) first: students cannot finish registering on the live site until the Auth addresses are fixed.

## 1. After the redesign

The interface was rebuilt around the handbook in December 2026; see [design direction](DESIGN.md).

1. Test on a real low-cost Android phone, an iPhone and with a screen reader. Measure the frame rate of the homepage story and one lesson.
2. Replace drawn views with real photos of the kit in use, once the project has its own and has permission to publish them.
3. Watch five students do one lesson without help, and fix where they stop.

**Done when** a student can find and finish a lesson on a phone without help.

## 2. Physics experiments

1. Weigh and measure a real kit, and replace the [assumed values](EXPERIMENTS.md#values-shared-by-all-models).
2. Have a physics teacher review the six experiments and the Newton lesson against the [specification](EXPERIMENT-TEMPLATE.md), and record approval.
3. Compare one class's measurements on real kits with the virtual lab.
4. **Separately**, evaluate AI tutoring: build a fixed set of runs with expected guidance, have a teacher score the replies for accuracy and tone, and test limits and failures. Enable it only if it does better than the built-in feedback.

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
