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