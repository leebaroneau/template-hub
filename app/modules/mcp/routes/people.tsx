import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { formatDateTime } from "~/lib/format";
import { mcpData } from "../data/fixtures";

export const meta = () => [{ title: "MCP people — Hub" }];

export async function loader() {
  return mcpData.getSnapshot();
}

export default function McpPeople() {
  const { people } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Auth-gate actors"
        title="People"
        description="Individual users connect through auth-gate headers; their email is the MCP actor identity."
      />
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Email</th><th>Domain</th><th>Effective scopes</th><th>Last used</th></tr></thead>
          <tbody>
            {people.map((person) => (
              <tr key={person.actorId}>
                <td><span className="table-primary">{person.email}</span><span className="table-secondary">{person.type}</span></td>
                <td>{person.domain}</td>
                <td><span className="inline-list">{person.scopes.map((scope) => <span className="scope-chip" key={scope}>{scope}</span>)}</span></td>
                <td>{formatDateTime(person.lastUsedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
