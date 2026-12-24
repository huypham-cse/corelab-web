# Donation runbook

**Status: built and disabled.** The database schema and functions are deployed, and the live checkout is closed. The receiving account is unconfirmed, and the Casso connection, Google Sheet and a real end-to-end payment are unverified. Do not enable donations without the owner's explicit approval.

This repository is public. Never put an account number, account holder, Casso key, donor record or statement in Git, an issue or this file.

## How it works

```text
Donor: amount -> name and email -> corelab-donate creates a receipt (CL + 16 characters)
                                        |
                              VietQR with account, amount and receipt code
                                        |
Donor transfers from their bank -> receiving account -> Casso
                                                         |-> casso-webhook -> Supabase: receipt marked paid
                                                         '-> Google Sheet: private ledger
Checkout asks for the receipt status every 12 seconds. The fund page shows the verified total.
```

- **Supabase decides** receipt status and the public total. The **Sheet** is a private bank ledger for checking it. The Sheet never updates the website.
- A receipt is paid only when the signature, account number, bank, single receipt code and exact amount all match, and the Casso transaction id is new. "Check transaction" in the checkout only reads the status.
- Repeated events are safe: a paid receipt cannot be paid again, and a Casso id cannot be used twice.
- The QR image comes from `img.vietqr.io`, which therefore sees the receiving account, amount and receipt code. It receives no donor name or email from the page.

## Behavior operators must know

- **Unmatched transfers are acknowledged but not recorded.** A wrong amount, missing code or altered description changes nothing on the site and leaves no log. Only the Sheet or bank statement reveals it, so daily reconciliation is required.
- **Turning donations off also stops status checks.** Donors with an open checkout can no longer see their status, but Casso events are still reconciled. Before a planned stop, allow time for open receipts to settle.
- **Receipts do not expire.** A late transfer with the right code and amount still counts.
- **There is no refund or correction screen.** Decide with the owner how to record one before launch.
- **"Anonymous" is stored but not shown anywhere.** The site publishes no donor names at all.

## Settings

Set these in Supabase → Edge Functions → Secrets.

| Secret                            | Value                                                                                        |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| `CORELAB_SITE_ORIGINS`            | Allowed origins, comma-separated, without paths. Production: `https://huypham-cse.github.io` |
| `CORELAB_DONATIONS_ENABLED`       | `false` until launch approval                                                                |
| `CORELAB_BANK_BIN`                | Six-digit VietQR bank identifier                                                             |
| `CORELAB_BANK_ACCOUNT`            | Receiving account number, digits only                                                        |
| `CORELAB_BANK_NAME`               | Name shown to donors as the recipient                                                        |
| `CORELAB_CASSO_BANK_ABBREVIATION` | The exact `bankAbbreviation` Casso sends for this account                                    |
| `CASSO_WEBHOOK_KEY`               | Security key of the Casso Webhook V2 integration                                             |

The checkout stays closed unless the switch is `true` and every bank and Casso value is present and well formed.

## Set up

The owner performs every bank, Casso and Google sign-in, consent and transfer.

1. **Account.** Confirm the receiving account, its legal holder and written permission to use it for this fund.
2. **Database and functions.** Confirm that the migrations are applied and all three functions are deployed.
3. **Casso webhook.** Connect only the approved account. Create a **Webhook V2** integration pointing to:

   ```text
   https://tmpxlcfgoxirvrjwakxh.supabase.co/functions/v1/casso-webhook
   ```

   Generate its security key.

4. **Secrets.** Enter all the settings above with donations still `false`. The webhook rejects everything with 401 until its key, account and bank abbreviation are set.
5. **Test call.** Use Casso's "Gọi thử" button. Expect success. Sample transactions use a different account, so the total must not change.
6. **Sheet.** Follow Casso's guide to copy its Google Sheet template, deploy the Apps Script and paste its URL into the Casso integration. Select the same bank account. Treat the Apps Script URL as a secret. Share the file only with the people who reconcile the fund. Delete the test row.

Casso waits 5 seconds for a 200 response. It retries a failure up to 17 times over 24 hours, then pauses the webhook. Events held while paused must be replayed by hand, and after 7 days the webhook is disabled and they cannot be. Check the webhook's state in Casso every day.

## Verify before launch

Record the date, person and result of each check outside this repository.

- [ ] A signed test event succeeds, and an event with a wrong key is rejected with 401
- [ ] In a rolled-back SQL transaction: exact match, wrong amount, repeated event and reused transaction id behave as described
- [ ] The QR opens in at least two banking apps with the correct holder, amount and code
- [ ] With the owner's approval, a controlled window with donations enabled and one small real transfer by the owner:
  - [ ] the receipt changes to paid without manual action
  - [ ] the public total rises once by that amount
  - [ ] the same transaction id and amount appear in the Sheet
  - [ ] replaying the event in Casso changes nothing
- [ ] A transfer with an altered description is found through daily reconciliation
- [ ] The site states how donations are used, how to ask for a correction and whom to contact
- [ ] A named person owns daily reconciliation, with a backup

A real test transfer counts toward the public total. Agree beforehand whether it stays as a genuine donation.

## Launch and stop

**Launch.** After the owner approves, set `CORELAB_DONATIONS_ENABLED=true`, open the live checkout, and watch the first real donations through to the Sheet. No site rebuild is needed.

**Stop.** Set it to `false`. The checkout then says that the fund is not accepting transfers. Keep the webhook running so that transfers already sent are reconciled.

## Daily reconciliation

1. Confirm in Casso that the webhook is active, with no failed or held events.
2. Match Sheet rows to paid receipts by Casso transaction id, receipt code and amount.
3. Investigate every incoming row with no paid receipt. Contact the donor or bank before correcting anything.
4. Compare the total of matched rows with the total on the fund page.
5. Record exceptions and decisions in a private tab. Do not edit Casso's rows or mark receipts paid by hand without a second person's review.

## References

- [Casso: set up a webhook](https://flow.casso.vn/docs/v3/webhook/thiet-lap-webhook-thu-cong/) and [test incoming transactions](https://flow.casso.vn/docs/v3/webhook/gia-lap-giao-dich-den/) (Vietnamese)
- [Casso: connect Google Sheets](https://casso.vn/huong-dan-tich-hop-google-sheet-vao-casso/) (Vietnamese)
- Code: `supabase/functions/corelab-donate/`, `supabase/functions/casso-webhook/`, `src/features/live-donations.js`, and the donation migration
