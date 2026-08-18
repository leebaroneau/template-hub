import { Link, useLoaderData, useOutletContext } from "react-router";
import type { Site } from "~/data/hub-data";
import { hubData } from "~/data/fixtures";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { formatDateTime, systemName } from "~/lib/format";

export const meta = () => [{ title: "Site connections — Hub" }];

export async function loader({ params }: { params: { siteId?: string } }) {
  const siteId = params.siteId ?? "";
  const connections = await hubData.listConnections();
  return {
    connections: connections.filter((connection) =>
      connection.siteBindings.some((binding) => binding.siteId === siteId),
    ),
  };
}

export default function SiteConnections() {
  const loaderData = useLoaderData<typeof loader>();
  const { site } = useOutletContext<{ site: Site }>();
  return (
    <section className="page">
      <PageHeader
        eyebrow={site.name}
        title="Connections"
        description="Credentials and vendor resources explicitly bound to this site."
        actions={<Link className="button" to={`/connections/connect?site=${site.id}`}>Add connection</Link>}
      />
      {loaderData.connections.length === 0 ? (
        <div className="empty-state">
          <h2>No site connections</h2>
          <p>This is an empty site fixture. Company-scoped systems remain in the estate registry.</p>
          <Link className="button" to={`/connections/connect?site=${site.id}`}>Add connection</Link>
        </div>
      ) : (
        <div className="panel table-wrap">
          <table className="data-table">
            <thead><tr><th>Connection</th><th>System</th><th>Status</th><th>Last used</th></tr></thead>
            <tbody>
              {loaderData.connections.map((connection) => (
                <tr key={connection.id}>
                  <td><Link className="table-primary" to={`/connections/${connection.id}`}>{connection.name}</Link></td>
                  <td>{systemName(connection.system)}</td>
                  <td><StatusBadge status={connection.status} /></td>
                  <td>{formatDateTime(connection.lastUsedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
