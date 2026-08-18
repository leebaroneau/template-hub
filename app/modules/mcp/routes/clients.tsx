import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { formatDateTime } from "~/lib/format";
import { mcpData } from "../data/fixtures";

export const meta = () => [{ title: "MCP clients — Hub" }];

export async function loader() {
  return mcpData.getSnapshot();
}

export default function McpClients() {
  const { clients } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="API-client actors"
        title="Clients"
        description="Services, agents and workers authenticate to MCP with their own API keys and scopes."
      />
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Client</th><th>Type</th><th>Owner</th><th>Scopes</th><th>Keys</th></tr></thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id}>
                <td><span className="table-primary">{client.name}</span><span className="table-secondary">{client.id}</span></td>
                <td><StatusBadge status={client.type} /></td>
                <td>{client.owner}</td>
                <td><span className="inline-list">{client.scopes.map((scope) => <span className="scope-chip" key={scope}>{scope}</span>)}</span></td>
                <td>{client.keys.map((key) => <span className="stack" key={key.id}><span><StatusBadge status={key.status} /> {key.label}</span><span className="table-secondary">{key.preview} · {formatDateTime(key.lastUsedAt)}</span></span>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
