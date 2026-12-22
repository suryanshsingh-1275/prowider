'use client';
import { useState } from 'react';

export default function RequestService() {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true); setMsg('');
    try {
      const res = await fetch('/api/leads', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const data = await res.json();
      if (res.ok) {
        form.reset();
        setMsg(data.status === 'allocated' ? 'Enquiry sent to 3 providers.' : 'Enquiry saved. Providers will be assigned soon.');
      } else setMsg(data.error);
    } catch { setMsg('Network error. Please try again.'); }
    setBusy(false);
  }

  return (
    <>
      <h1>Request a service</h1>
      <form onSubmit={submit}>
        <input name="name" placeholder="Customer name" required maxLength={100} />
        <input name="mobile" placeholder="10 digit mobile number" required pattern="[0-9]{10}" inputMode="numeric" />
        <input name="city" placeholder="City" required maxLength={100} />
        <select name="service" required defaultValue="">
          <option value="" disabled>Service type</option>
          {[1, 2, 3].map((n) => <option key={n} value={n}>Service {n}</option>)}
        </select>
        <textarea name="description" placeholder="Describe your requirement" required rows={4} maxLength={1000} />
        <button disabled={busy}>{busy ? 'Sending…' : 'Submit enquiry'}</button>
        <p role="status">{msg}</p>
      </form>
    </>
  );
}