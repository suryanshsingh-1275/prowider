import { db } from '../../../lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  await db();
  return Response.json({ ok: true });
}