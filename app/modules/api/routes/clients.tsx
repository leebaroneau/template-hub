import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { formatDateTime } from "~/lib/format";
import { KeyActions } from "../components/key-actions";
import { apiData } from "../data/fixtures";

export const meta = () => [{ title: "API clients — Hub" }];

export async function loader() {
  return apiData.getSnapshot();
}

export default function ApiClients() {
  const { clients } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="HTTP API access"
        title="Clients & keys"
        description="Every service, agent and worker has a unique client identity and independently managed keys."
        actions={<button type="button">Issue client key</button>}
      />
      <p className="notice">Preview only. Issue, rotate and revoke controls are stubs; key secrets are never stored or shown here.</p>
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Client</th><th>Type / owner</th><th>Status</th><th>Keys</th><th>Actions</th></tr></thead>
          <tbody>
            {clients.map((client) => client.keys.map((key, index) => (
              <tr key={key.id}>
                <td>
                  {index === 0 ? <><span className="table-primary">{client.name}</span><span className="table-secondary">{client.id}</span></> : null}
                </td>
                <td>{index === 0 ? <>{client.type}<span className="table-secondary">{client.owner}</span></> : null}</td>
                <td>{index === 0 ? <StatusBadge status={client.status} /> : null}</td>
                <td>
                  <span className="table-primary">{key.label} · {key.preview}</span>
                  <span className="table-secondary">Created {formatDateTime(key.createdAt)} · rotated {formatDateTime(key.rotatedAt)} · used {formatDateTime(key.lastUsedAt)}</span>
                  <StatusBadge status={key.status} />
                </td>
                <td><KeyActions canRevoke={key.status === "active"} /></td>
              </tr>
            )))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
