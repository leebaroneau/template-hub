import { Link, useLoaderData, useOutletContext } from "react-router";
import type { Site } from "~/data/hub-data";
import { hubData } from "~/data/fixtures";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";

export const meta = () => [{ title: "Site overview — Hub" }];

export async function loader({ params }: { params: { siteId?: string } }) {
  const siteId = params.siteId ?? "";
  const [connections, installs] = await Promise.all([
    hubData.listConnections(),
    hubData.listAppInstalls(siteId),
  ]);
  return {
    connections: connections.filter((connection) =>
      connection.siteBindings.some((binding) => binding.siteId === siteId),
    ),
    installs,
  };
}

export default function SiteOverview() {
  const loaderData = useLoaderData<typeof loader>();
  const { site } = useOutletContext<{ site: Site }>();

  return (
    <section className="page">
      <PageHeader
        eyebrow="Site overview"
        title={site.name}
        description={site.domains.join(" · ")}
      />
      <div className="cards">
        <article className="card">
          <div className="card__header"><h2>Site status</h2><StatusBadge status={site.status} /></div>
          <p className="card__description">{site.brandName} · {site.regionName}</p>
        </article>
        <Link className="card card--link" to="connections">
          <h2>Connections</h2>
          <p className="metric">{loaderData.connections.length}</p>
          <p className="card__meta">bound to this site</p>
        </Link>
        <Link className="card card--link" to="apps">
          <h2>Apps</h2>
          <p className="metric">{loaderData.installs.length}</p>
          <p className="card__meta">site modules</p>
        </Link>
      </div>
      <section className="card">
        <h2>Backend mapping</h2>
        <dl className="definition-grid">
          <div><dt>Brand</dt><dd>{site.brandId}</dd></div>
          <div><dt>Region</dt><dd>{site.regionId}</dd></div>
          <div><dt>Primary domain</dt><dd>{site.domains[0]}</dd></div>
        </dl>
      </section>
    </section>
  );
}
