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
      if (!stop) timer = setTimeout(load, 3000);
    }
    load();
    return () => { stop = true; clearTimeout(timer); };
  }, [q, service, pages]);

  const sum = (key) => providers?.reduce((total, p) => total + p[key], 0) ?? 0;

  return (
    <>
      <h1>Provider dashboard</h1>
      <p className="lead">Updates every 3 seconds.</p>
      <div className="stats">
        <div className="card"><b>{sum('total')}</b>Assignments so far</div>
        <div className="card"><b>{sum('remaining')}</b>Open quota slots</div>
        <div className="card"><b>{providers?.filter((p) => p.active).length ?? 0}</b>Active providers</div>
      </div>
      <div className="row toolbar">
        <input placeholder="Search name, mobile, city or description" value={q} onChange={(e) => { setQ(e.target.value); setPages({}); }} />
        <select value={service} onChange={(e) => { setService(e.target.value); setPages({}); }}>
          <option value="">All services</option>
          {[1, 2, 3].map((n) => <option key={n} value={n}>Service {n}</option>)}
        </select>
      </div>
      {(error || !providers) && <p className="notice">{error || 'Loading…'}</p>}
      <div className="grid">
        {providers?.map((p) => (
          <div className="card" key={p.id}>
            <div className="row between">
              <h2>{p.name}</h2>
              <span className={p.active ? 'tag' : 'tag bad'}>{p.active ? (p.subscribed ? 'Subscribed' : 'Active') : 'Inactive'}</span>
            </div>
            <small>Services {p.services.join(' and ')}</small>
            <meter min="0" max={p.quota} value={p.remaining} />
            <div>{p.remaining} of {p.quota} remaining, {p.total} received in total</div>
            <ul>
              {p.leads.map((l) => (
                <li key={l._id}>
                  <div className="row between"><b>{l.name}</b><span className="tag">Service {l.service}</span></div>
                  {l.mobile}, {l.city}<br />{l.description}<br />
                  <small>{new Date(l.createdAt).toLocaleString()}, email {l.notify}</small>
                </li>
              ))}
              {!p.leads.length && <li><small>No leads yet. Submit an enquiry to see it here.</small></li>}
            </ul>
            <div className="row between">
              <button className="ghost" disabled={p.page <= 1} onClick={() => setPages({ ...pages, [p.id]: p.page - 1 })}>Previous</button>
              <small>Page {p.page} of {p.pages}</small>
              <button className="ghost" disabled={p.page >= p.pages} onClick={() => setPages({ ...pages, [p.id]: p.page + 1 })}>Next</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}