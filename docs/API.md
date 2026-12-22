# API

| Method | Path | Auth | Body / query |
|---|---|---|---|
| POST | /api/leads | public | `{name, mobile, city, service, description}`; 201, 400, 409 (duplicate) |
| GET | /api/dashboard | public | `q`, `service`, `p1`..`p8` (page per provider) |
| POST | /api/subscribe | `x-admin-key` | `{providerId}` returns `paymentId` |
| POST | /api/webhook/payment-success | `x-signature` | `{eventId, paymentId, type}`; type is `payment.success` or `payment.failed` |
| POST | /api/tools | `x-admin-key` | `{action, providerId, service}` |
| GET | /api/health | public | database check |

`x-signature` is the hex HMAC-SHA256 of the raw body using `WEBHOOK_SECRET`.