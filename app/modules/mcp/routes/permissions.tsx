import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { mcpData } from "../data/fixtures";

export const meta = () => [{ title: "MCP permissions — Hub" }];

export async function loader() {
  return mcpData.getSnapshot();
}

export default function McpPermissions() {
  const { permissions } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="MCP access policy"
        title="MCP permissions"
        description="Auth-gate allow-lists decide who may connect; tool scopes decide what each actor may call."
      />
      <div className="cards permission-lists">
        <section className="card stack">
          <h2>Allowed domains</h2>
          <span className="inline-list">{permissions.allowedDomains.map((domain) => <span className="scope-chip" key={domain}>{domain}</span>)}</span>
        </section>
        <section className="card stack">
          <h2>Allowed users</h2>
          <span className="inline-list">{permissions.allowedUsers.map((email) => <span className="scope-chip" key={email}>{email}</span>)}</span>
        </section>
      </div>
      <section className="panel table-wrap">
        <header className="panel__header"><h2>Tool scope matrix</h2></header>
        <table className="data-table">
          <thead><tr><th>Tool</th><th>Required scope</th></tr></thead>
          <tbody>
            {permissions.toolScopes.map((tool) => <tr key={tool.name}><td><span className="table-primary code-label">{tool.name}</span></td><td><span className="scope-chip">{tool.requiredScope}</span></td></tr>)}
          </tbody>
        </table>
      </section>
    </section>
  );
}
