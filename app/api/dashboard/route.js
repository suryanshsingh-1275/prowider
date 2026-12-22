import { db } from '../../../lib/db';
import { Provider, Assignment, Lead } from '../../../lib/models';
import { usedNow } from '../../../lib/allocate';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  await db();
  const sp = new URL(req.url).searchParams;
  const q = (sp.get('q') || '').slice(0, 50).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = {};
  if (sp.get('service')) filter.service = Number(sp.get('service'));
  if (q) filter.$or = ['name', 'mobile', 'city', 'description'].map((k) => ({ [k]: new RegExp(q, 'i') }));
  const ids = filter.service || q ? (await Lead.find(filter).select('_id')).map((l) => l._id) : null;

  // Show only the providers who offer the selected service
  const who = filter.service ? { services: filter.service } : {};
  const providers = await Promise.all((await Provider.find(who).sort({ _id: 1 })).map(async (p) => {
    const match = { provider: p._id, ...(ids && { lead: { $in: ids } }) };
    const [total, matching] = await Promise.all([Assignment.countDocuments({ provider: p._id }), Assignment.countDocuments(match)]);
    const pages = Math.max(1, Math.ceil(matching / 5));
    const page = Math.min(pages, Math.max(1, Number(sp.get(`p${p._id}`)) || 1));
    const rows = await Assignment.find(match).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * 5).limit(5).populate('lead').lean();
    return {
      id: p._id, name: p.name, services: p.services, quota: p.quota, total, page, pages,
      remaining: Math.max(0, p.quota - usedNow(p)), active: p.active, subscribed: p.subscribed,
      leads: rows.map((a) => ({ ...a.lead, notify: a.notify })),
    };
  }));
  return Response.json({ providers });
}