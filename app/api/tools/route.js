import crypto from 'crypto';
import { db } from '../../../lib/db';
import { Provider, Lead, Assignment, PaymentEvent, Setting } from '../../../lib/models';
import { createLead, retryPending, usedNow } from '../../../lib/allocate';
import { notify } from '../../../lib/notify';
import { isAdmin, sign } from '../../../lib/auth';
import { handleWebhook, subscribe } from '../../../lib/payments';

const testLead = (service) => createLead({
  name: 'Test Customer', city: 'Mumbai', description: 'Generated test lead',
  mobile: '9' + String(crypto.randomInt(1e9)).padStart(9, '0'),
  service: service || crypto.randomInt(1, 4),
});

async function webhook(providerId, type, { bad, times = 1 } = {}) {
  const p = await subscribe(providerId);
  const raw = JSON.stringify({ eventId: crypto.randomUUID(), paymentId: String(p._id), type });
  const calls = [];
  for (let i = 0; i < times; i++) calls.push(await handleWebhook(raw, bad ? 'wrong' : sign(raw)));
  return calls;
}

export async function POST(req) {
  if (!isAdmin(req)) return Response.json({ error: 'Wrong admin key' }, { status: 401 });
  try {
    await db();
    const { action, providerId = 1, service } = await req.json();
    const id = Number(providerId);
    const actions = {
      generate1: () => batch(1), generate10: () => batch(10), generate20: () => batch(20),
      success: () => webhook(id, 'payment.success'),
      failed: () => webhook(id, 'payment.failed'),
      duplicate: () => webhook(id, 'payment.success', { times: 3 }),
      invalid: () => webhook(id, 'payment.success', { bad: true }),
      quotas: async () => (await Provider.find().sort({ _id: 1 })).map((p) => ({ provider: p._id, remaining: Math.max(0, p.quota - usedNow(p)), active: p.active })),
      pending: () => Lead.find({ status: 'pending' }).select('name mobile service reason').lean(),
      retryAllocations: retryPending,
      retryNotifications: () => notify({}),
      failures: () => Assignment.find({ notify: 'failed' }).select('lead provider error attempts').lean(),
      toggleActive: async () => {
        const p = await Provider.findById(id);
        p.active = !p.active;
        await p.save();
        return { provider: id, active: p.active };
      },
      toggleEmailFailure: async () => {
        const s = await Setting.findById('failEmails');
        s.value = s.value ? 0 : 1;
        await s.save();
        return { emailsFail: !!s.value };
      },
      events: () => PaymentEvent.find().sort({ createdAt: -1 }).limit(20).lean(),
    };
    async function batch(n) {
      const r = await Promise.allSettled(Array.from({ length: n }, () => testLead(Number(service))));
      const count = (s) => r.filter((x) => x.value?.status === s).length;
      return { requested: n, allocated: count('allocated'), pending: count('pending'), errors: r.filter((x) => x.reason).map((x) => x.reason.message) };
    }
    if (!Object.hasOwn(actions, action)) return Response.json({ error: 'Unknown action' }, { status: 400 });
    return Response.json({ action, result: await actions[action]() });
  } catch (e) {
    console.error(e);
    return Response.json({ error: e.message }, { status: 500 });
  }
}