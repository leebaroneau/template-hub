import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { mcpData } from "../data/fixtures";

export const meta = () => [{ title: "MCP tools — Hub" }];

export async function loader() {
  return mcpData.getSnapshot();
}

export default function McpTools() {
  const { tools } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Current gatewayMcpTools"
        title="Tools"
        description="The tools currently served by the gateway, paired with the scope checked before each call."
      />
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Tool</th><th>Description</th><th>Required scope</th></tr></thead>
          <tbody>
            {tools.map((tool) => (
              <tr key={tool.name}>
                <td><span className="table-primary code-label">{tool.name}</span></td>
                <td>{tool.description}</td>
                <td><span className="scope-chip">{tool.requiredScope}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
