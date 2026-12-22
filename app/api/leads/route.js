import { createLead } from '../../../lib/allocate';

export async function POST(req) {
  try {
    const b = (await req.json()) || {};
    const data = {};
    for (const k of ['name', 'mobile', 'city', 'description']) data[k] = String(b[k] ?? '').trim();
    data.service = Number(b.service);
    if (!data.name || !data.city || !data.description || !/^\d{10}$/.test(data.mobile) || ![1, 2, 3].includes(data.service)
      || data.name.length > 100 || data.city.length > 100 || data.description.length > 1000)
      return Response.json({ error: 'Fill all fields, with a 10 digit mobile number and a valid service.' }, { status: 400 });
    const lead = await createLead(data);
    return Response.json({ id: lead._id, status: lead.status }, { status: 201 });
  } catch (e) {
    if (e.code === 11000) return Response.json({ error: 'This mobile number already has an enquiry for this service.' }, { status: 409 });
    console.error(e);
    return Response.json({ error: 'Could not save the enquiry. Please try again.' }, { status: 500 });
  }
}