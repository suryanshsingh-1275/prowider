import { Assignment, Setting } from './models';

// Simulated email. Swap the body of send() for a real mail provider.
async function send(a) {
  const fail = await Setting.findById('failEmails');
  if (fail?.value) throw new Error('Simulated email failure');
  console.log(`Email sent to provider ${a.provider} for lead ${a.lead}`);
}

export async function notify(filter) {
  const list = await Assignment.find({ ...filter, notify: { $ne: 'sent' } });
  let sent = 0, failed = 0;
  for (const a of list) {
    try {
      await send(a);
      await Assignment.updateOne({ _id: a._id }, { notify: 'sent', error: null, $inc: { attempts: 1 } });
      sent++;
    } catch (e) {
      await Assignment.updateOne({ _id: a._id }, { notify: 'failed', error: e.message, $inc: { attempts: 1 } });
      failed++;
    }
  }
  return { sent, failed };
}