import { Link, useLoaderData } from "react-router";
import { hubData } from "~/data/fixtures";
import { connectionScope, transportLabel } from "~/data/hub-data";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { formatDateTime, systemName } from "~/lib/format";

export const meta = () => [{ title: "Connections — Hub" }];

export async function loader() {
  const [connections, sites] = await Promise.all([
    hubData.listConnections(),
    hubData.listSites(),
  ]);
  const siteNames = new Map(sites.map((site) => [site.id, site.name]));
  return {
    connections: connections.map((connection) => ({
      ...connection,
      scope: connectionScope(connection),
      boundSiteNames: connection.siteBindings.map((binding) => siteNames.get(binding.siteId) ?? binding.siteId),
      transportName: transportLabel(connection.transport),
    })),
  };
}

export default function ConnectionsIndex() {
  const loaderData = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Estate registry"
        title="Connections"
        description="Accounts stay company-owned; each row connects one account to a resource and zero or more sites."
        actions={<Link className="button" to="/connections/connect">Connect a system</Link>}
      />
      <div className="panel table-wrap">
        <table className="data-table">
          <thead>
            <tr><th>Connection</th><th>Scope</th><th>Bound sites</th><th>Transport</th><th>Status</th><th>Last used</th></tr>
          </thead>
          <tbody>
            {loaderData.connections.map((connection) => (
              <tr key={connection.id}>
                <td>
                  <Link className="table-primary" to={`/connections/${connection.id}`}>{connection.name}</Link>
                  <span className="table-secondary">{systemName(connection.system)}</span>
                </td>
                <td><StatusBadge status={connection.scope} label={`${connection.scope} scope`} /></td>
                <td>{connection.boundSiteNames.length > 0 ? connection.boundSiteNames.join(" · ") : "All company workflows"}</td>
                <td><span className="scope-chip">{connection.transportName}</span></td>
                <td><StatusBadge status={connection.status} /></td>
                <td>{formatDateTime(connection.lastUsedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
