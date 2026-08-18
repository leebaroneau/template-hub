import { useLoaderData } from "react-router";
import { hubData } from "~/data/fixtures";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { formatDateTime } from "~/lib/format";

export const meta = () => [{ title: "Agents — Hub" }];

export async function loader() {
  return { clients: await hubData.listMachineClients() };
}

export default function Agents() {
  const loaderData = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Machine access"
        title="Agents"
        description="Every agent, service and worker has its own caller identity. Runtime family describes how it runs, not who it is."
        actions={<button type="button">Issue key</button>}
      />
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Client</th><th>Kind</th><th>Runtime</th><th>Owner</th><th>Scopes</th><th>Keys</th></tr></thead>
          <tbody>
            {loaderData.clients.map((client) => (
              <tr key={client.id}>
                <td><span className="table-primary">{client.name}</span><span className="table-secondary">{client.id}</span></td>
                <td><StatusBadge status={client.kind} /></td>
                <td>{client.runtimeFamily}</td>
                <td>{client.owner}</td>
                <td><span className="inline-list">{client.scopes.map((scope) => <span className="scope-chip" key={scope}>{scope}</span>)}</span></td>
                <td>
                  {client.keys.map((key) => (
                    <span className="stack" key={key.id}>
                      <span><StatusBadge status={key.status} /> {key.label}</span>
                      <span className="table-secondary">{key.preview} · {formatDateTime(key.lastUsedAt)}</span>
                    </span>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="notice">“Claude” and “Codex” are runtime families. The unique client name and key identify the caller.</p>
    </section>
  );
}
