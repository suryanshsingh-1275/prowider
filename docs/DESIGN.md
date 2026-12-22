# Design

## Database
- services: mandatory providers, rotation pool, persistent cursor
- providers: services, quota, used, month, active, subscribed
- leads: unique index (mobile, service); status `allocated` or `pending` with a reason
- assignments: unique index (lead, provider); email status and attempts
- payments, paymentevents (unique eventId), settings

## Distribution and concurrency
Lead, three assignments, quota counters and rotation cursor are written in one MongoDB transaction, so nothing is partial. Each transaction first increments a shared lock document, so concurrent allocations conflict and are retried instead of reading stale quotas. A per-process queue reduces those conflicts. Unique indexes block duplicate leads and assignments.

Mandatory providers are checked first. If one is inactive or out of quota, or three eligible providers cannot be found, the lead is saved as pending with the reason. The rest are picked round-robin from the stored cursor, skipping ineligible providers.

Quota counts reset at the start of each UTC month.

## Webhook safety
The HMAC signature of the raw body is compared in constant time. The unique eventId is stored in the same transaction as the payment update, and only a pending payment can change, so a repeat call cannot reset quota again. Subscription state changes only through the webhook handler.

## Recovery
Emails are sent after commit. A failure is recorded on the assignment and can be retried without creating assignments. Sending is simulated. If the process stops before sending, the status stays `pending` and retry picks it up.