'use client';
import { useState } from 'react';

const groups = {
  'Leads': { generate1: 'Generate 1 lead', generate10: 'Generate 10 at once', generate20: 'Generate 20 at once' },
  'Payments': { success: 'Successful payment', failed: 'Failed payment', duplicate: 'Duplicate webhook', invalid: 'Invalid signature', events: 'Payment history' },
  'Status and recovery': { quotas: 'View quotas', pending: 'View pending leads', retryAllocations: 'Retry allocations', failures: 'View failed emails', retryNotifications: 'Retry emails' },
  'Simulate problems': { toggleActive: 'Toggle provider active', toggleEmailFailure: 'Toggle email failure' },
};

export default function TestTools() {
  const [key, setKey] = useState('');
  const [providerId, setProvider] = useState(1);
  const [service, setService] = useState('');
  const [out, setOut] = useState('Results appear here.');
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true); setOut('Working…');
    try {
      const res = await fetch('/api/tools', { method: 'POST', headers: { 'x-admin-key': key }, body: JSON.stringify({ action, providerId, service }) });
      setOut(JSON.stringify(await res.json(), null, 2));
    } catch (e) { setOut(e.message); }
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
      <pre aria-live="polite">{out}</pre>
    </>
  );
}