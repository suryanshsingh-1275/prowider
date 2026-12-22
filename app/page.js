const rules = [
  ['Service 1', 'Provider 1', 'Two of providers 2, 3, 4'],
  ['Service 2', 'Provider 5', 'Two of providers 6, 7, 8'],
  ['Service 3', 'Providers 1 and 4', 'One of providers 2, 3, 5, 6, 7, 8'],
];

export default function Home() {
  return (
    <>
      <div className="hero">
        <h1>Send an enquiry, reach three providers</h1>
        <p>Tell us what you need. We pass it to three service providers automatically.</p>
        <div className="row">
          <a className="btn" href="/request-service">Request a service</a>
          <a className="btn alt" href="/dashboard">View dashboard</a>
        </div>
      </div>
      <h2>Who receives your enquiry</h2>
      <div className="grid">
        {rules.map(([service, fixed, rotating]) => (
          <section key={service}>
            <h3>{service}</h3>
            <p><b>Always:</b> {fixed}</p>
            <p><b>In rotation:</b> {rotating}</p>
          </section>
        ))}
      </div>
    </>
  );
}