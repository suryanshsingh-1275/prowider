import { db } from './db';
import { Payment, PaymentEvent, Provider } from './models';
import { sign, safeEqual } from './auth';
import { monthKey } from './allocate';

export async function handleWebhook(raw, signature) {
  if (!process.env.WEBHOOK_SECRET || !safeEqual(signature || '', sign(raw)))
    return { status: 401, body: { error: 'Invalid signature' } };
  let event;
  try { event = JSON.parse(raw); } catch { return { status: 400, body: { error: 'Invalid JSON' } }; }
  const { eventId, paymentId, type } = event || {};
  if (typeof eventId !== 'string' || !/^[a-f0-9]{24}$/.test(paymentId) || !['payment.success', 'payment.failed'].includes(type))
    return { status: 400, body: { error: 'Invalid event' } };

  const conn = await db();
  let result;
  try {
    await conn.transaction(async (session) => {
      const success = type === 'payment.success';
      // Only a pending payment can change, so quota resets at most once
      const payment = await Payment.findOneAndUpdate(
        { _id: paymentId, status: 'pending' }, { status: success ? 'success' : 'failed' }, { session, new: true });
      if (payment && success)
        await Provider.updateOne({ _id: payment.provider }, { subscribed: true, used: 0, month: monthKey() }, { session });
      result = payment ? payment.status : 'ignored';
      await PaymentEvent.create([{ eventId, payment: paymentId, type, result }], { session });
    });
  } catch (e) {
    if (e.code === 11000) return { status: 200, body: { duplicate: true, message: 'Event already processed' } };
    throw e;
  }
  return { status: 200, body: { result } };
}

export async function subscribe(providerId) {
  await db();
  if (!(await Provider.exists({ _id: providerId }))) throw new Error('Unknown provider');
  return Payment.create({ provider: providerId });
}