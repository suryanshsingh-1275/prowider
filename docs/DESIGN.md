# Design

## Database
- services: mandatory providers, rotation pool, persistent cursor
- providers: services, quota, used, month, active, subscribed
- leads: unique index (mobile, service); status `allocated` or `pending` with a reason
- assignments: unique index (lead, provider); email status and attempts
- payments, paymentevents (unique eventId), settings