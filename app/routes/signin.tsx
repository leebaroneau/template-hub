export const meta = () => [{ title: "Sign in — Hub" }];

export default function SignIn() {
  return (
    <main className="signin-page">
      <section className="signin-card">
        <p className="eyebrow">Haverford Hub</p>
        <h1>Sign in</h1>
        <p className="page__subtitle">Use your Haverford account to access apps, MCP, API clients and sites.</p>
        <button type="button" disabled title="Authentication is not wired in this fixture preview">
          Continue with Microsoft
        </button>
        <p className="card__meta">Static preview — authentication is not active yet.</p>
      </section>
    </main>
  );
}
