import { db } from './db';
import { Service, Provider, Lead, Assignment, Setting } from './models';
import { notify } from './notify';

export const monthKey = () => new Date().toISOString().slice(0, 7); // UTC month
export const usedNow = (p) => (p.month === monthKey() ? p.used : 0);

// Runs inside a transaction: either 3 assignments are written or none
async function assign(lead, session) {
  const service = await Service.findById(lead.service).session(session);
  const providers = await Provider.find().session(session);
  const byId = new Map(providers.map((p) => [p._id, p]));
  const ok = (id) => byId.get(id).active && usedNow(byId.get(id)) < byId.get(id).quota;
  const pend = async (reason) => { lead.status = 'pending'; lead.reason = reason; await lead.save({ session }); };

  const blocked = service.mandatory.filter((id) => !ok(id));
  if (blocked.length) return pend(`Mandatory provider(s) ${blocked.join(', ')} inactive or out of quota`);

  const need = 3 - service.mandatory.length;
  const picked = [];
  const n = service.pool.length;
  let next = service.cursor;
  for (let i = 0; i < n && picked.length < need; i++) {
    const at = (service.cursor + i) % n;
    if (ok(service.pool[at])) { picked.push(service.pool[at]); next = (at + 1) % n; }
  }
  if (picked.length < need) return pend('Not enough eligible providers in the rotation pool');

  const month = monthKey();
  for (const id of [...service.mandatory, ...picked]) {
    await Provider.updateOne({ _id: id }, { month, used: usedNow(byId.get(id)) + 1 }, { session });
    await Assignment.create([{ lead: lead._id, provider: id }], { session });
  }
  await Service.updateOne({ _id: service._id }, { cursor: next }, { session });
  lead.status = 'allocated';
  lead.reason = null;
  await lead.save({ session });
}

// Local queue cuts write conflicts; the DB transaction is the real guarantee
let queue = Promise.resolve();
async function locked(work) {
  const conn = await db();
  const run = queue.then(() => conn.transaction(async (session) => {
    // Every allocation writes this document, so concurrent instances serialise
    await Setting.updateOne({ _id: 'lock' }, { $inc: { value: 1 } }, { session });
    return work(session);
  }));
  queue = run.catch(() => {});
  return run;
}

export async function createLead(data) {
  let id;
  await locked(async (session) => {
    const [lead] = await Lead.create([data], { session });
    id = lead._id;
    await assign(lead, session);
  });
  await notify({ lead: id }).catch(console.error); // never loses the saved lead
  return Lead.findById(id).lean();
}

export async function retryPending() {
  await db();
  const pending = await Lead.find({ status: 'pending' }).sort({ createdAt: 1 }).select('_id');
  let allocated = 0;
  for (const { _id } of pending) {
    let done = false;
    await locked(async (session) => {
      done = false;
      const lead = await Lead.findOne({ _id, status: 'pending' }).session(session);
      if (!lead) return;
      await assign(lead, session);
      done = lead.status === 'allocated';
    });
    if (done) { allocated++; await notify({ lead: _id }); }
  }
  return { allocated, stillPending: pending.length - allocated };
}