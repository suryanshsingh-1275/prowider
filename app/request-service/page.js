'use client';
import { useState } from 'react';

export default function RequestService() {
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true); setMsg(null);
    try {
      const res = await fetch('/api/leads', { method: 'POST', body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      const data = await res.json();
      if (res.ok) {
        form.reset();
        setMsg({ text: data.status === 'allocated' ? 'Enquiry sent to 3 providers.' : 'Enquiry saved. Providers will be assigned soon.' });
      } else setMsg({ text: data.error, bad: true });
    } catch { setMsg({ text: 'Network error. Please try again.', bad: true }); }
    setBusy(false);
  }

  return (
    <div className="split">
      <div>
        <h1>Request a service</h1>
        <p className="lead">Your enquiry goes to three providers. You can send one enquiry per service from the same mobile number.</p>
      </div>
      <form className="card form" onSubmit={submit}>
        <label>Customer name<input name="name" required maxLength={100} /></label>
        <label>Mobile number<input name="mobile" required pattern="[0-9]{10}" inputMode="numeric" placeholder="10 digits" /></label>
        <label>City<input name="city" required maxLength={100} /></label>
        <label>Service type
          <select name="service" required defaultValue="">
            <option value="" disabled>Choose a service</option>
            {[1, 2, 3].map((n) => <option key={n} value={n}>Service {n}</option>)}
          </select>
        </label>
        <label>Requirement<textarea name="description" required rows={4} maxLength={1000} /></label>
        <button disabled={busy}>{busy ? 'Sending…' : 'Submit enquiry'}</button>
        {msg && <div role="status" className={msg.bad ? 'notice bad' : 'notice'}>{msg.text}</div>}
      </form>
    </div>
  );
}