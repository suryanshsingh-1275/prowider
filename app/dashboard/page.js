'use client';
import { useEffect, useState } from 'react';

export default function Dashboard() {
  const [q, setQ] = useState('');
  const [service, setService] = useState('');
  const [pages, setPages] = useState({});
  const [providers, setProviders] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stop = false, timer;
    async function load() {
      try {
        const params = new URLSearchParams({ q, service });
        for (const [id, p] of Object.entries(pages)) params.set(`p${id}`, p);
        const res = await fetch(`/api/dashboard?${params}`, { cache: 'no-store' });
        if (!res.ok) throw new Error();
        const data = await res.json();
        if (!stop) { setProviders(data.providers); setError(''); }
      } catch { if (!stop) setError('Could not refresh. Retrying…'); }
      if (!stop) timer = setTimeout(load, 3000); // real-time updates by polling
    }
    load();
    return () => { stop = true; clearTimeout(timer); };
  }, [q, service, pages]);

  return (
    <>
      <h1>Provider dashboard</h1>
      <div className="row">
        <input placeholder="Search leads" value={q} onChange={(e) => { setQ(e.target.value); setPages({}); }} />
        <select value={service} onChange={(e) => { setService(e.target.value); setPages({}); }}>
          <option value="">All services</option>
          {[1, 2, 3].map((n) => <option key={n} value={n}>Service {n}</option>)}
        </select>
      </div>
      <p role="status">{error || (!providers && 'Loading…')}</p>
      <div className="grid">
        {providers?.map((p) => (
          <section key={p.id}>
            <h2>{p.name}{!p.active && ' (inactive)'}</h2>
            <p>Services: {p.services.join(', ')}<br />Monthly quota: {p.quota}, remaining: <b>{p.remaining}</b><br />
              Total leads received: <b>{p.total}</b>{p.subscribed && <><br />Subscription active</>}</p>
            <ul>
              {p.leads.map((l) => (
                <li key={l._id}>
                  <b>{l.name}</b>, {l.mobile}, {l.city}<br />
                  Service {l.service}: {l.description}<br />
                  <small>{new Date(l.createdAt).toLocaleString()} (email {l.notify})</small>
                </li>
              ))}
              {!p.leads.length && <li>No leads to show.</li>}
            </ul>
            <div className="row">
              <button disabled={p.page <= 1} onClick={() => setPages({ ...pages, [p.id]: p.page - 1 })}>Previous</button>
              <span>{p.page} of {p.pages}</span>
              <button disabled={p.page >= p.pages} onClick={() => setPages({ ...pages, [p.id]: p.page + 1 })}>Next</button>
            </div>
          </section>
        ))}
      </div>
    </>
  );
}