# Client follow-up

The Operations Customers/Today views show the outstanding work and eligible manual emails for each real, live, paid Growth workspace. New paid orders are enrolled automatically. Existing orders appear on first read. Previews and simulations are excluded from the real-client board.

Each workspace follows its purchase date in Europe/Paris, starting at J0. Changing **Client day** moves only the follow-up anchor, never fulfillment dates, payment, client access or publication state. Pausing freezes the follow-up day; resuming preserves that day. Completed tasks and manual email records survive a day change.

**Open email** opens the staff member's email application with the recipient and subject, not an automatic message. Staff writes the actual content. J5 includes the actual publication URL and requires J5 work marked done after checking the link. **I sent this email** is a staff declaration with timestamp and actor, not provider delivery evidence. Never mark an email sent unless it was actually sent.

Conditional emails: J2 indispensable reply missing; J10 result/deadline changed; J12 problem to announce. J17 requires all tracked promised publications live, all placements verified with URLs, and the staff member's final text/name/link verification. Subsequent changes invalidate the verification snapshot. J21 work and commercial email are blocked until the closure email is recorded. Outstanding earlier steps stay visible instead of disappearing at midnight.

## WhatsApp blocker

The connection request was declined. There is no WhatsApp send function or recurring reminder job, and no WhatsApp message has been sent. The 17:00 Paris preference is shown as the intended time, not an active delivery promise. The board can be copied manually with **Copy daily reminder**. Connecting WhatsApp Business and approving a Meta template are required before implementing automated owner reminders; Meta may charge for template messages.

No AI or repeated scheduling is used for this follow-up. The shared database resolves days on demand. Do not reuse customer automated emails for J21 marketing.

## Validation

Tests: `bun test src/lib` and `deno test --allow-read --allow-env --allow-net=registry.npmjs.org scripts/medium-import.test.ts` (the Deno test is not compatible with the Bun runner).

Signed-in browser checks exercised day change, pause/resume, refresh persistence, manual work completion, invalid day rejection, proof prerequisites and anonymous access denial using only an existing simulation order. Real client board was read without changing live order schedules or payment data. No real email or WhatsApp message was sent.