import { Link, useLoaderData } from "react-router";
import { hubData } from "~/data/fixtures";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";

export const meta = () => [{ title: "Sites — Hub" }];

export async function loader() {
  const [sites, connections, installs] = await Promise.all([
    hubData.listSites(),
    hubData.listConnections(),
    hubData.listAppInstalls(),
  ]);

  return {
    sites: sites.map((site) => ({
      ...site,
      connectionCount: connections.filter((connection) =>
        connection.siteBindings.some((binding) => binding.siteId === site.id),
      ).length,
      appCount: installs.filter((install) => install.siteId === site.id).length,
    })),
  };
}

export default function SitesIndex() {
  const { sites } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Storefronts and properties"
        title="Sites"
        description="Sites are where connections live. Each site maps to the existing Brand and Region records."
      />
      <div className="panel table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Site</th>
              <th>Brand / region</th>
              <th>Status</th>
              <th>Connections</th>
              <th>Apps</th>
            </tr>
          </thead>
          <tbody>
            {sites.map((site) => (
              <tr key={site.id}>
                <td>
                  <Link className="table-primary" to={`/sites/${site.id}`}>{site.name}</Link>
                  <span className="table-secondary">{site.domains.join(" · ")}</span>
                </td>
                <td>
                  {site.brandName}
                  <span className="table-secondary">{site.regionName} · {site.brandId} / {site.regionId}</span>
                </td>
                <td><StatusBadge status={site.status} /></td>
                <td>{site.connectionCount}</td>
                <td>{site.appCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
