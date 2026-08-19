import { Link, useLoaderData, useOutletContext } from "react-router";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { sitesData } from "../data/fixtures";
import type { Site } from "../data/sites-data";

export const meta = () => [{ title: "Site overview — Hub" }];

export async function loader({ params }: { params: { siteId?: string } }) {
  const snapshot = await sitesData.getSnapshot();
  const siteId = params.siteId ?? "";
  return {
    connections: snapshot.connections.filter((connection) => connection.siteBindings.some((binding) => binding.siteId === siteId)),
    installs: snapshot.appInstalls.filter((install) => install.siteId === siteId),
  };
}

export default function SiteOverview() {
  const { connections, installs } = useLoaderData<typeof loader>();
  const { site } = useOutletContext<{ site: Site }>();
  return (
    <section className="page">
      <PageHeader eyebrow="Site overview" title={site.name} description={site.domains.join(" · ")} />
      <div className="cards">
        <article className="card stack"><div className="card__header"><h2>Site status</h2><StatusBadge status={site.status} /></div><p className="card__description">{site.brandName} · {site.regionName}</p></article>
        <Link className="card card--link" to="connections"><h2>Connections</h2><p className="metric">{connections.length}</p><p className="card__meta">bound to this site</p></Link>
        <Link className="card card--link" to="apps"><h2>Apps</h2><p className="metric">{installs.length}</p><p className="card__meta">app-shopify modules</p></Link>
      </div>
      <section className="card stack">
        <h2>Backend mapping</h2>
        <dl className="definition-grid">
          <div><dt>Brand</dt><dd>{site.brandId}</dd></div>
          <div><dt>Region</dt><dd>{site.regionId}</dd></div>
          <div><dt>Domains</dt><dd>{site.domains.join(" · ")}</dd></div>
        </dl>
      </section>
    </section>
  );
}
