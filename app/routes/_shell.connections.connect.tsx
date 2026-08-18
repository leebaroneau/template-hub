import { Link, useSearchParams } from "react-router";
import { PageHeader } from "~/components/page-header";

export const meta = () => [{ title: "Connect a system — Hub" }];

export default function ConnectSystem() {
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get("site");
  return (
    <section className="page">
      <PageHeader
        eyebrow="Stub wizard"
        title="Connect a system"
        description={siteId ? `The new connection will start with site ${siteId} selected.` : "Create a company-scoped connection or bind it to one or more sites."}
        actions={<Link className="button button--secondary" to="/connections">Cancel</Link>}
      />
      <p className="notice">Preview only. This wizard does not start OAuth, call a vendor or save data.</p>
      <ol className="wizard">
        <li className="card wizard__step"><span className="wizard__number">1</span><h2>Choose system</h2><p className="card__description">Pick Shopify, Google, Cin7, Klaviyo or Meta.</p></li>
        <li className="card wizard__step"><span className="wizard__number">2</span><h2>Select account and resource</h2><p className="card__description">The account remains owned at company level.</p></li>
        <li className="card wizard__step"><span className="wizard__number">3</span><h2>Set site bindings</h2><p className="card__description">Leave bindings empty for company scope.</p></li>
      </ol>
      <button type="button" disabled>Continue</button>
    </section>
  );
}
