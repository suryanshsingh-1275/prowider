import crypto from 'crypto';

export function safeEqual(a = '', b = '') {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export const isAdmin = (req) => !!process.env.ADMIN_KEY && safeEqual(req.headers.get('x-admin-key') || '', process.env.ADMIN_KEY);
export const sign = (raw) => crypto.createHmac('sha256', process.env.WEBHOOK_SECRET).update(raw).digest('hex');