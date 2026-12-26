# Donation runbook

**Status: ready, not deployed.** On 25 December 2026 the owner gave the receiving account and asked for the real code to be turned on. It starts working after [set up](#set-up) has run once; until then the checkout shows a trial QR code that cannot move money. The SePay connection and a real payment are unverified.

This repository is public. Never put an account number, account holder, SePay key, donor record or statement in Git, an issue or this file.

## How it works

```text
Donor: name and email -> amount and message -> corelab-donate saves a waiting donation with its transfer note
                                        |
                              VietQR with account, amount and transfer note
                                        |
Donor transfers from their bank -> receiving account -> SePay
                                                         '-> sepay-webhook -> Supabase: receipt marked paid
Checkout asks for the receipt status every 12 seconds. The fund page shows the verified total.
```

- **Supabase decides** receipt status and the public total. The transaction list in **SePay** is the ledger for checking it. A Google Sheet is planned, not built.
- The **transfer note** is `NAME-hhmmssddmmyyyy-MESSAGE` in Vietnam time, without accents, at most 50 characters (the VietQR limit). It is built in `corelab-donate/note.mjs`. The message is cut to fit; the full message stays in `donation_intents.message`. No two donations share a second.
- A donation is paid only when the signature, account number, exact amount, and name and time from the note all match one waiting donation, and the SePay transaction id is new. Dashes, spaces, case, text added by the bank and a cut message do not matter. "Check transaction" in the checkout only reads the status.
- Repeated events are safe: a paid receipt cannot be paid again, and a transaction id cannot be used twice.
- **SePay is optional.** Without it the QR code moves money, the checkout says that the donation is waiting, and someone [confirms each transfer by hand](#confirm-by-hand).
- The QR code is drawn in the browser. No image service sees the account, amount or note. The bank statement and SePay do see the donor's name in the note.

## Behavior operators must know

- **Unmatched transfers are acknowledged but not recorded.** A wrong amount or an altered name or time in the note changes nothing on the site. The reason is in Supabase → Edge Functions → `sepay-webhook` → Logs, without donor data. A refused call (401) logs a short mark of the key: if it equals the mark that the set-up script prints, the key saved in SePay is a different one. SePay counts a skipped event as delivered and does not send it again, so daily reconciliation is required.
- **Turning donations off keeps status checks.** The checkout goes back to the trial code, and new donations are still saved as waiting. They never count toward the total unless money arrives.
- **Receipts do not expire.** A late transfer with the right note and amount still counts.
- **There is no refund or correction screen.** Decide with the owner how to record one before launch.
- **"Anonymous" is stored but not shown anywhere.** The site publishes no donor names at all.

## Settings

Set these in Supabase → Edge Functions → Secrets.

| Secret                      | Value                                                                                        |
| --------------------------- | -------------------------------------------------------------------------------------------- |
| `CORELAB_SITE_ORIGINS`      | Allowed origins, comma-separated, without paths. Production: `https://huypham-cse.github.io` |
| `CORELAB_DONATIONS_ENABLED` | `false` until launch approval                                                                |
| `CORELAB_BANK_BIN`          | Six-digit VietQR bank identifier                                                             |
| `CORELAB_BANK_ACCOUNT`      | Receiving account number, or the virtual account made in SePay                               |
| `CORELAB_BANK_NAME`         | Name shown to donors as the recipient                                                        |
| `SEPAY_WEBHOOK_KEY`         | Secret Key of the SePay webhook, with HMAC-SHA256                                            |

The checkout shows the trial code unless the switch is `true` and the three bank values are present and well formed.

## Set up

The owner performs every bank and SePay sign-in, consent and transfer.

1. **Account.** Confirm the receiving account, its legal holder and written permission to use it for this fund. SePay [lists the banks](https://developer.sepay.vn/vi/sepay-webhooks/tai-khoan-ngan-hang), checked on 25 December 2026. A personal account at MB, ACB, Sacombank, TPBank or VietinBank works with its own number. BIDV, MSB, OCB and KienlongBank need a virtual account made in SePay: put that number in `CORELAB_BANK_ACCOUNT`. Vietbank is not supported.
2. **Webhook.** In SePay choose Tích hợp → Webhooks → Thêm webhook:
   - URL `https://qmcjdkrmwzlkrydpifbl.supabase.co/functions/v1/sepay-webhook`
   - event **Tiền vào**, content type `application/json`, automatic retry on
   - no payment-code filter, because the transfer note has no fixed prefix
   - security **HMAC-SHA256**. Copy the Secret Key at once; SePay shows it only one time
3. **Database, functions and settings.** Copy the settings above into `supabase/.env.donations`, which Git ignores, then run `node scripts/setup-donations.mjs` and sign in to Supabase when the browser opens. It creates the missing tables, deploys both functions, saves the settings, writes the public key to `.env` and checks the answers, with an empty signed event to prove that the server has the right key. Run it again after every change. Every address that shows the checkout must be in `CORELAB_SITE_ORIGINS`, including `http://127.0.0.1:5173` for a local copy.
4. **Check.** **Gửi thử** must succeed; its sample changes no donation. Then make one small real transfer.

SePay's test mode can send a made-up transfer with the same account number, amount and note. It then **confirms a real waiting donation without money**. Use it only before launch, and delete the test row in Table Editor → `donation_intents` (`casso_id` starts with `sepay:`) afterwards.

SePay retries 7 times within 5 hours. Its deliveries can be sent again from its log. It sends no webhook for its registered "QR tĩnh NAPAS" product; the site's code is an ordinary VietQR transfer, which is a different kind. This is read from the documentation, not tried with a real payment.

Ids from SePay are saved in `donation_intents.casso_id` with the prefix `sepay:`. The column and the parameter `p_casso_id` keep the name of an earlier service because their migrations are applied.

### Remove the earlier Casso connection

A project set up before 26 December 2026 can still run the old `casso-webhook` function, which the set-up script does not touch. After SePay works, turn its webhook off in Casso and remove it:

```sh
npx supabase@3.8.0 functions delete casso-webhook --project-ref qmcjdkrmwzlkrydpifbl
npx supabase@3.8.0 secrets unset CASSO_WEBHOOK_KEY CASSO_WEBHOOK_KEY_OLD CORELAB_BANK_ACCOUNT_MAIN --project-ref qmcjdkrmwzlkrydpifbl
```

## Verify before launch

Record the date, person and result of each check outside this repository.

- [ ] A signed test event succeeds, and an event with a wrong key is rejected with 401
- [ ] In a rolled-back SQL transaction: exact match, wrong amount, repeated event and reused transaction id behave as described
- [ ] The QR opens in at least two banking apps with the correct holder, amount and note, with the dashes accepted
- [ ] With the owner's approval, a controlled window with donations enabled and one small real transfer by the owner:
  - [ ] the receipt changes to paid without manual action
  - [ ] the public total rises once by that amount
  - [ ] replaying the event in SePay changes nothing
- [ ] A transfer with an altered description is found through daily reconciliation
- [ ] The site states how donations are used, how to ask for a correction and whom to contact
- [ ] A named person owns daily reconciliation, with a backup

A real test transfer counts toward the public total. Agree beforehand whether it stays as a genuine donation.

## Launch and stop

**Launch.** After the owner approves, set `CORELAB_DONATIONS_ENABLED=true`, open the live checkout, and watch the first real donations arrive. No site rebuild is needed.

**Stop.** Set it to `false`. The checkout then shows the trial code. Keep the webhook running so that transfers already sent are reconciled.

## Confirm by hand

Without SePay, or for a transfer it could not match, someone who has seen the money on the bank statement can confirm it in Supabase → SQL Editor. Use the bank's transaction id so the same money cannot count twice:

```sql
select public.confirm_corelab_transfer('NOTE FROM THE STATEMENT', 100000, 'bank-transaction-id');
```

It returns `true` when one waiting donation matched. The fund page shows the new total within 15 seconds. All donations are in Table Editor → `donation_intents`; `paid_at` is empty while a donation waits.

## Daily reconciliation

1. Confirm in SePay that the bank account and webhook are active, with no failed deliveries.
2. Match SePay transactions to paid receipts by transaction id, note and amount.
3. Investigate every incoming transaction with no paid receipt. Contact the donor or bank before correcting anything.
4. Compare the total of matched transactions with the total on the fund page.
5. Record exceptions and decisions in a private place. Do not mark receipts paid by hand without a second person's review.

## References

- [SePay: authentication](https://developer.sepay.vn/vi/sepay-webhooks/xac-thuc) and [payload](https://developer.sepay.vn/vi/sepay-webhooks/tich-hop-webhook) (Vietnamese)
- Code: `supabase/functions/corelab-donate/`, `supabase/functions/sepay-webhook/`, `src/features/live-donations.js`, `src/lib/vietqr.js`, and the donation migrations
