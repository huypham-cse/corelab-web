# Donation runbook

**Status: ready, not deployed.** On 25 December 2026 the owner gave the receiving account and asked for the real code to be turned on. It starts working after [set up](#set-up) has run once; until then the checkout shows a trial QR code that cannot move money. The Casso connection, Google Sheet and a real payment are unverified.

This repository is public. Never put an account number, account holder, Casso key, donor record or statement in Git, an issue or this file.

## How it works

```text
Donor: name and email -> amount and message -> corelab-donate saves a waiting donation with its transfer note
                                        |
                              VietQR with account, amount and transfer note
                                        |
Donor transfers from their bank -> receiving account -> Casso
                                                         |-> casso-webhook -> Supabase: receipt marked paid
                                                         '-> Google Sheet: private ledger
Checkout asks for the receipt status every 12 seconds. The fund page shows the verified total.
```

- **Supabase decides** receipt status and the public total. The **Sheet** is a private bank ledger for checking it. The Sheet never updates the website.
- The **transfer note** is `NAME-hhmmssddmmyyyy-MESSAGE` in Vietnam time, without accents, at most 50 characters (the VietQR limit). It is built in `corelab-donate/note.mjs`. The message is cut to fit; the full message stays in `donation_intents.message`. No two donations share a second.
- A donation is paid only when the signature, account number, bank, exact amount, and name and time from the note all match one waiting donation, and the Casso transaction id is new. Dashes, spaces, case, text added by the bank and a cut message do not matter. "Check transaction" in the checkout only reads the status.
- Repeated events are safe: a paid receipt cannot be paid again, and a Casso id cannot be used twice.
- **Casso is optional.** Without it the QR code moves money, the checkout says that the donation is waiting, and someone [confirms each transfer by hand](#confirm-by-hand).
- The QR code is drawn in the browser. No image service sees the account, amount or note. The bank statement and Casso do see the donor's name in the note.

## Behavior operators must know

- **Unmatched transfers are acknowledged but not recorded.** A wrong amount or an altered name or time in the note changes nothing on the site and leaves no log. Only the Sheet or bank statement reveals it, so daily reconciliation is required.
- **Turning donations off keeps status checks.** The checkout goes back to the trial code, and new donations are still saved as waiting. They never count toward the total unless money arrives.
- **Receipts do not expire.** A late transfer with the right note and amount still counts.
- **There is no refund or correction screen.** Decide with the owner how to record one before launch.
- **"Anonymous" is stored but not shown anywhere.** The site publishes no donor names at all.

## Settings

Set these in Supabase → Edge Functions → Secrets.

| Secret                            | Value                                                                                        |
| --------------------------------- | -------------------------------------------------------------------------------------------- |
| `CORELAB_SITE_ORIGINS`            | Allowed origins, comma-separated, without paths. Production: `https://huypham-cse.github.io` |
| `CORELAB_DONATIONS_ENABLED`       | `false` until launch approval                                                                |
| `CORELAB_BANK_BIN`                | Six-digit VietQR bank identifier                                                             |
| `CORELAB_BANK_ACCOUNT`            | Receiving account number, or the virtual account once Casso is connected                     |
| `CORELAB_BANK_NAME`               | Name shown to donors as the recipient                                                        |
| `CORELAB_CASSO_BANK_ABBREVIATION` | Only with Casso: the exact `bankAbbreviation` it sends for this account                      |
| `CASSO_WEBHOOK_KEY`               | Only with Casso: security key of its Webhook V2 integration                                  |

The checkout shows the trial code unless the switch is `true` and the three bank values are present and well formed.

**BIDV personal accounts need a virtual account for Casso.** Casso [records only transfers into the virtual account](https://flow.casso.vn/huong-dan/huong-dan-ket-noi-dich-vu-stk-ao-vitural-account-bidv-ca-nhan/), never those into the main number, and SePay has the same limit. When Casso is connected, put the virtual account in `CORELAB_BANK_ACCOUNT`. The money still arrives in the main account. Donations already sent to the main number must be confirmed by hand.

## Set up

The owner performs every bank, Casso and Google sign-in, consent and transfer.

1. **Account.** Confirm the receiving account, its legal holder and written permission to use it for this fund.
2. **Database, functions and settings.** Copy the settings above into `supabase/.env.donations`, which Git ignores, then run `node scripts/setup-donations.mjs` and sign in to Supabase when the browser opens. It applies migration `20261225030000`, deploys both functions, saves the settings and checks the answer. It stops before changing anything if older migrations are listed as missing; then run only the new file in the SQL Editor.
3. **Casso webhook.** Connect only the approved account. Create a **Webhook V2** integration pointing to:

   ```text
   https://tmpxlcfgoxirvrjwakxh.supabase.co/functions/v1/casso-webhook
   ```

   Generate its security key.

   Webhook V2 is the name of the integration. It stays the recommended one in Casso Flow API V3, checked on 25 December 2026; only the API V2 documentation ends on 31 December 2026.

4. **Casso settings.** Add the Casso key, the abbreviation and the virtual account to `supabase/.env.donations` and run the script again. The webhook rejects everything with 401 until its key, account and bank abbreviation are set.
5. **Test call.** Use Casso's "Gọi thử" button. Expect success. Sample transactions use a different account, so the total must not change.
6. **Sheet.** Follow Casso's guide to copy its Google Sheet template, deploy the Apps Script and paste its URL into the Casso integration. Select the same bank account. Treat the Apps Script URL as a secret. Share the file only with the people who reconcile the fund. Delete the test row.

Casso waits 5 seconds for a 200 response. It retries a failure up to 17 times over 24 hours, then pauses the webhook. Events held while paused must be replayed by hand, and after 7 days the webhook is disabled and they cannot be. Check the webhook's state in Casso every day.

## Verify before launch

Record the date, person and result of each check outside this repository.

- [ ] A signed test event succeeds, and an event with a wrong key is rejected with 401
- [ ] In a rolled-back SQL transaction: exact match, wrong amount, repeated event and reused transaction id behave as described
- [ ] The QR opens in at least two banking apps with the correct holder, amount and note, with the dashes accepted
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

**Stop.** Set it to `false`. The checkout then shows the trial code. Keep the webhook running so that transfers already sent are reconciled.

## Confirm by hand

Without Casso, or for a transfer Casso could not match, someone who has seen the money on the bank statement can confirm it in Supabase → SQL Editor. Use the bank's transaction id so the same money cannot count twice:

```sql
select public.confirm_corelab_transfer('NOTE FROM THE STATEMENT', 100000, 'bank-transaction-id');
```

It returns `true` when one waiting donation matched. The fund page shows the new total within 15 seconds. All donations are in Table Editor → `donation_intents`; `paid_at` is empty while a donation waits.

## Daily reconciliation

1. Confirm in Casso that the webhook is active, with no failed or held events.
2. Match Sheet rows to paid receipts by Casso transaction id, note and amount.
3. Investigate every incoming row with no paid receipt. Contact the donor or bank before correcting anything.
4. Compare the total of matched rows with the total on the fund page.
5. Record exceptions and decisions in a private tab. Do not edit Casso's rows or mark receipts paid by hand without a second person's review.

## References

- [Casso: set up a webhook](https://flow.casso.vn/docs/v3/webhook/thiet-lap-webhook-thu-cong/) and [test incoming transactions](https://flow.casso.vn/docs/v3/webhook/gia-lap-giao-dich-den/) (Vietnamese)
- [Casso: connect Google Sheets](https://casso.vn/huong-dan-tich-hop-google-sheet-vao-casso/) (Vietnamese)
- Code: `supabase/functions/corelab-donate/`, `supabase/functions/casso-webhook/`, `src/features/live-donations.js`, `src/lib/vietqr.js`, and the donation migrations
