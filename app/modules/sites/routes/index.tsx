import { Link, useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { ConnectionsTable } from "../components/connections-table";
import { SitesModuleLayout } from "../components/sites-layout";
import { sitesData } from "../data/fixtures";

export const meta = () => [{ title: "Sites — Hub" }];

export async function loader() {
  const snapshot = await sitesData.getSnapshot();
  return {
    sites: snapshot.sites.map((site) => ({
      ...site,
      connectionCount: snapshot.connections.filter((connection) => connection.siteBindings.some((binding) => binding.siteId === site.id)).length,
      appCount: snapshot.appInstalls.filter((install) => install.siteId === site.id).length,
    })),
    companyConnections: snapshot.connections.filter((connection) => connection.siteBindings.length === 0),
  };
}

export default function SitesIndex() {
  const { sites, companyConnections } = useLoaderData<typeof loader>();
  return (
    <SitesModuleLayout>
      <section className="page">
        <PageHeader
          eyebrow="Brand and region registry"
          title="Sites"
          description="Each site maps its domains to the backend Brand → Region hierarchy and owns its site-bound connections."
          actions={<Link className="button" to="/sites/connect">Add connection</Link>}
        />
        <section className="panel table-wrap">
          <table className="data-table">
            <thead><tr><th>Site</th><th>Brand / region</th><th>Status</th><th>Connections</th><th>Apps</th></tr></thead>
            <tbody>
              {sites.map((site) => (
                <tr key={site.id}>
                  <td><Link className="table-primary" to={`/sites/${site.id}`}>{site.name}</Link><span className="table-secondary">{site.domains.join(" · ")}</span></td>
                  <td>{site.brandName}<span className="table-secondary">{site.regionName} · {site.brandId} / {site.regionId}</span></td>
                  <td><StatusBadge status={site.status} /></td>
                  <td>{site.connectionCount}</td>
                  <td>{site.appCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="page" aria-labelledby="company-wide-heading">
          <div className="page__heading">
            <p className="eyebrow">No site bindings</p>
            <h2 id="company-wide-heading">Company-wide</h2>
            <p className="page__subtitle">Connections available to company workflows rather than one site.</p>
          </div>
          <ConnectionsTable connections={companyConnections} />
        </section>
      </section>
    </SitesModuleLayout>
  );
}
