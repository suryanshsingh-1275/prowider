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