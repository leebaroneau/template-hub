import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { apiData } from "../data/fixtures";

export const meta = () => [{ title: "API permissions — Hub" }];

export async function loader() {
  return apiData.getSnapshot();
}

export default function ApiPermissions() {
  const { clients, scopeGrants } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="gatewayApiScopes"
        title="API permissions"
        description="Every current gateway API scope is shown against every client."
      />
      <div className="panel table-wrap">
        <table className="data-table permission-matrix">
          <thead><tr><th>Scope</th>{clients.map((client) => <th key={client.id}>{client.name}</th>)}</tr></thead>
          <tbody>
            {scopeGrants.map((grant) => (
              <tr key={grant.scope}>
                <td><span className="table-primary code-label">{grant.scope}</span></td>
                {clients.map((client) => (
                  <td key={client.id} aria-label={`${client.name}: ${grant.clientIds.includes(client.id) ? "granted" : "not granted"}`}>
                    <span className={grant.clientIds.includes(client.id) ? "matrix-grant" : "matrix-empty"} aria-hidden="true">
                      {grant.clientIds.includes(client.id) ? "Granted" : "—"}
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
