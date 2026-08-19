import { Link, useSearchParams } from "react-router";
import { PageHeader } from "~/components/page-header";

const connectors = ["Shopify", "Google Search Console", "Meta Ads", "Klaviyo", "Outlook", "Pipedrive"];

export const meta = () => [{ title: "Add connection — Hub" }];

export default function ConnectSite() {
  const [searchParams] = useSearchParams();
  const siteId = searchParams.get("site");
  return (
    <section className="page">
      <PageHeader
        eyebrow="Stub wizard"
        title="Add connection"
        description={siteId ? `The new connection will start with site ${siteId} selected.` : "Choose a site, or leave site bindings empty for a company-wide connection."}
        actions={<Link className="button button--secondary" to={siteId ? `/sites/${siteId}/connections` : "/sites"}>Cancel</Link>}
      />
      <p className="notice">Preview only. This wizard does not start OAuth, call a vendor or save data.</p>
      <ol className="wizard">
        <li className="card wizard__step"><span className="wizard__number">1</span><h2>Choose connector</h2><p className="card__description">{connectors.join(", ")}.</p></li>
        <li className="card wizard__step"><span className="wizard__number">2</span><h2>Authorise account</h2><p className="card__description">Use OAuth or the connector's configured credential mode.</p></li>
        <li className="card wizard__step"><span className="wizard__number">3</span><h2>Set site bindings</h2><p className="card__description">Bind one or more sites, or leave empty for Company-wide.</p></li>
      </ol>
      <button type="button" disabled>Continue</button>
    </section>
  );
}
