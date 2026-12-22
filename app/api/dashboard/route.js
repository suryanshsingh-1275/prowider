import { db } from '../../../lib/db';
import { Provider, Assignment } from '../../../lib/models';
import { usedNow } from '../../../lib/allocate';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  await db();
  const sp = new URL(req.url).searchParams;
  const service = Number(sp.get('service')) || null;
  const q = (sp.get('q') || '').slice(0, 50).toLowerCase();

  const [list, all] = await Promise.all([
    Provider.find(service ? { services: service } : {}).sort({ _id: 1 }).lean(),
    Assignment.find().sort({ createdAt: -1, _id: -1 }).populate('lead').lean(),
  ]);

  const matches = (l) => l && (!service || l.service === service)
    && (!q || ['name', 'mobile', 'city', 'description'].some((k) => l[k].toLowerCase().includes(q)));

  const providers = list.map((p) => {
    const mine = all.filter((a) => a.provider === p._id);
    const found = mine.filter((a) => matches(a.lead));
    const pages = Math.max(1, Math.ceil(found.length / 5));
    const page = Math.min(pages, Math.max(1, Number(sp.get(`p${p._id}`)) || 1));
    return {
      id: p._id, name: p.name, services: p.services, quota: p.quota, total: mine.length, page, pages,
      remaining: Math.max(0, p.quota - usedNow(p)), active: p.active, subscribed: p.subscribed,
      leads: found.slice((page - 1) * 5, page * 5).map((a) => ({ ...a.lead, notify: a.notify })),
    };
  });
  return Response.json({ providers });
}