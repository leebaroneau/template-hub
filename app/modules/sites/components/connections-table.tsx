import { StatusBadge } from "~/components/status-badge";
import { formatDateTime } from "~/lib/format";
import { connectionTransportLabel, type SiteConnection } from "../data/sites-data";

export function ConnectionsTable({ connections }: { connections: SiteConnection[] }) {
  return (
    <div className="panel table-wrap">
      <table className="data-table">
        <thead><tr><th>Connection</th><th>Connector</th><th>Backend</th><th>Transport</th><th>Status</th><th>Last used</th></tr></thead>
        <tbody>
          {connections.map((connection) => (
            <tr key={connection.id}>
              <td><span className="table-primary">{connection.displayName}</span><span className="table-secondary">{connection.brandId} / {connection.regionId}</span></td>
              <td>{connection.connectorName}<span className="table-secondary">{connection.connectorSlug}</span></td>
              <td><span className="scope-chip">{connection.backendType}</span></td>
              <td><span className="scope-chip">{connectionTransportLabel(connection.transport)}</span></td>
              <td><StatusBadge status={connection.status} /></td>
              <td>{formatDateTime(connection.lastUsedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
