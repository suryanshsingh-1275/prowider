# Prowider

Lead generation and automatic distribution. Next.js (App Router), MongoDB (Mongoose).

Pages: `/request-service`, `/dashboard`, `/test-tools`. Docs: [API](docs/API.md), [design, concurrency and webhook security](docs/DESIGN.md).

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. `npm run dev`, then open http://localhost:3000

Services and providers are created automatically on the first request.

## Database
Create a free MongoDB Atlas cluster, add a database user, and allow network access from `0.0.0.0/0` (Render's free plan has no fixed IP). Use its connection string as `MONGODB_URI`.