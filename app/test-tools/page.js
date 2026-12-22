'use client';
import { useState } from 'react';

const groups = {
  'Leads': { generate1: 'Generate 1 lead', generate10: 'Generate 10 at once', generate20: 'Generate 20 at once' },
  'Payments': { success: 'Successful payment', failed: 'Failed payment', duplicate: 'Duplicate webhook', invalid: 'Invalid signature', events: 'Payment history' },
  'Status and recovery': { quotas: 'View quotas', pending: 'View pending leads', retryAllocations: 'Retry allocations', failures: 'View failed emails', retryNotifications: 'Retry emails' },
  'Simulate problems': { toggleActive: 'Toggle provider active', toggleEmailFailure: 'Toggle email failure' },
};

const names = { provider: 'Provider', remaining: 'Slots left', active: 'Active', name: 'Customer', mobile: 'Mobile', service: 'Service', reason: 'Reason', error: 'Error', attempts: 'Attempts', type: 'Event', result: 'Result', createdAt: 'Time', call: 'Call', status: 'Status', outcome: 'Outcome', requested: 'Requested', allocated: 'Allocated', pending: 'Pending', errors: 'Errors', stillPending: 'Still pending', sent: 'Sent', failed: 'Failed', emailsFail: 'Email failure on' };
const hidden = ['_id', '__v', 'updatedAt', 'payment', 'eventId', 'lead'];

const show = (k, v) => {
  if (typeof v === 'boolean') return v ? 'Yes' : 'No';
  if (Array.isArray(v)) return v.length ? v.join(', ') : 'None';
  return k === 'createdAt' ? new Date(v).toLocaleString() : String(v ?? '');
};

function Result({ data }) {
  if (!data) return <p className="notice">Results appear here.</p>;
  if (data.error) return <p className="notice bad">{data.error}</p>;
  let r = data.result;
  if (['success', 'failed', 'duplicate', 'invalid'].includes(data.action))
    r = r.map((c, i) => ({ call: i + 1, status: c.status, outcome: c.body.error || c.body.message || c.body.result }));

  if (!Array.isArray(r)) return (
    <div className="stats">
      {Object.entries(r).map(([k, v]) => <div className="card" key={k}><b>{show(k, v)}</b>{names[k] || k}</div>)}
    </div>
  );
  if (!r.length) return <p className="notice">Nothing to show.</p>;
  const cols = Object.keys(r[0]).filter((k) => !hidden.includes(k));
  return (
    <div className="card table">
      <table>
        <thead><tr>{cols.map((c) => <th key={c}>{names[c] || c}</th>)}</tr></thead>
        <tbody>{r.map((row, i) => <tr key={i}>{cols.map((c) => <td key={c}>{show(c, row[c])}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

export default function TestTools() {
  const [key, setKey] = useState('');
  const [providerId, setProvider] = useState(1);
  const [service, setService] = useState('');
  const [out, setOut] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true); setOut(null);
    try {
      const res = await fetch('/api/tools', { method: 'POST', headers: { 'x-admin-key': key }, body: JSON.stringify({ action, providerId, service }) });
      setOut(await res.json());
    } catch (e) { setOut({ error: e.message }); }
    setBusy(false);
  }

  return (
    <>
      <h1>Test tools</h1>
      <p className="lead">Enter the admin key, then run any action.</p>
      <div className="row toolbar">
        <input type="password" placeholder="Admin key" value={key} onChange={(e) => setKey(e.target.value)} />
        <select value={providerId} onChange={(e) => setProvider(e.target.value)}>
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>Provider {n}</option>)}
        </select>
        <select value={service} onChange={(e) => setService(e.target.value)}>
          <option value="">Random service</option>
          {[1, 2, 3].map((n) => <option key={n} value={n}>Service {n}</option>)}
        </select>
      </div>
      <div className="grid">
        {Object.entries(groups).map(([title, actions]) => (
          <div className="card" key={title}>
            <h3>{title}</h3>
            <div className="row">
              {Object.entries(actions).map(([a, label]) => <button className="ghost" key={a} disabled={busy} onClick={() => run(a)}>{label}</button>)}
            </div>
          </div>
        ))}
      </div>
      <h2 style={{ marginTop: 24 }}>Result</h2>
      <div aria-live="polite">{busy ? <p className="notice">Working…</p> : <Result data={out} />}</div>
    </>
  );
}