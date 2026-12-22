const steps = [
  ['1. Send your enquiry', 'Fill in your name, number, city and the service you need.'],
  ['2. We match providers', 'Three eligible providers are picked using fixed and rotating rules.'],
  ['3. They see it live', 'The lead appears on their dashboard within seconds.'],
];

export default function Home() {
  return (
    <>
      <div className="hero">
        <h1>One enquiry, three service providers</h1>
        <p>Tell us what you need and we send it to the right providers automatically.</p>
        <div className="row">
          <a className="btn" href="/request-service">Request a service</a>
          <a className="btn ghost" href="/dashboard">View dashboard</a>
        </div>
      </div>
      <div className="grid">
        {steps.map(([title, text]) => (
          <div className="card" key={title}><h3>{title}</h3><p>{text}</p></div>
        ))}
      </div>
    </>
  );
}