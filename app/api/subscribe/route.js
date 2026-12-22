import { isAdmin } from '../../../lib/auth';
import { subscribe } from '../../../lib/payments';

export async function POST(req) {
  if (!isAdmin(req)) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const { providerId } = await req.json();
    const p = await subscribe(Number(providerId));
    return Response.json({ paymentId: p._id, status: p.status }, { status: 201 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}