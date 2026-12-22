import { handleWebhook } from '../../../../lib/payments';

// Accepts payment.success and payment.failed events, signed with x-signature
export async function POST(req) {
  const r = await handleWebhook(await req.text(), req.headers.get('x-signature'));
  return Response.json(r.body, { status: r.status });
}