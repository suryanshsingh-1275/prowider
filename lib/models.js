import mongoose from 'mongoose';
const { Schema, model, models } = mongoose;
const ref = (r) => ({ type: Schema.Types.ObjectId, ref: r, required: true });
const make = (name, def, idx) => {
  if (models[name]) return models[name];
  const s = new Schema(def, { timestamps: true });
  if (idx) s.index(idx, { unique: true });
  return model(name, s);
};

export const Service = make('Service', { _id: Number, name: String, mandatory: [Number], pool: [Number], cursor: { type: Number, default: 0 } });
export const Provider = make('Provider', {
  _id: Number, name: String, services: [Number],
  quota: { type: Number, default: 10 }, used: { type: Number, default: 0 }, month: String,
  active: { type: Boolean, default: true }, subscribed: { type: Boolean, default: false },
});
export const Lead = make('Lead', {
  name: String, mobile: String, city: String, service: Number, description: String,
  status: { type: String, default: 'pending' }, reason: String,
}, { mobile: 1, service: 1 });
export const Assignment = make('Assignment', {
  lead: ref('Lead'), provider: { type: Number, ref: 'Provider' },
  notify: { type: String, default: 'pending' }, error: String, attempts: { type: Number, default: 0 },
}, { lead: 1, provider: 1 });
export const Payment = make('Payment', { provider: Number, status: { type: String, default: 'pending' } });
export const PaymentEvent = make('PaymentEvent', { eventId: String, payment: String, type: { type: String }, result: String }, { eventId: 1 });
export const Setting = make('Setting', { _id: String, value: Number });