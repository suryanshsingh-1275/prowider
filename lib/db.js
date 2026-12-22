import mongoose from 'mongoose';
import { Service, Provider, Lead, Assignment, Payment, PaymentEvent, Setting } from './models';

async function setup() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not set');
  await mongoose.connect(process.env.MONGODB_URI);
  // Create collections and unique indexes before any transaction runs
  for (const M of [Service, Provider, Lead, Assignment, Payment, PaymentEvent, Setting]) await M.init();

  const rules = [[1, [1], [2, 3, 4]], [2, [5], [6, 7, 8]], [3, [1, 4], [2, 3, 5, 6, 7, 8]]];
  const upsert = (M, _id, data) => M.updateOne({ _id }, { $setOnInsert: data }, { upsert: true });
  for (const [id, mandatory, pool] of rules) await upsert(Service, id, { name: `Service ${id}`, mandatory, pool });
  for (let i = 1; i <= 8; i++) await upsert(Provider, i, { name: `Provider ${i}`, services: [i <= 4 ? 1 : 2, 3] });
  await upsert(Setting, 'lock', { value: 0 });
  await upsert(Setting, 'failEmails', { value: 0 });
}

export async function db() {
  global.ready ||= setup().catch((e) => { global.ready = null; throw e; });
  await global.ready;
  return mongoose.connection;
}