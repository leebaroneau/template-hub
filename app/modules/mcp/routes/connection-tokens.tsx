import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { formatDateTime } from "~/lib/format";
import { mcpData } from "../data/fixtures";

export const meta = () => [{ title: "MCP connection tokens — Hub" }];

export async function loader() {
  return mcpData.getSnapshot();
}

export default function McpConnectionTokens() {
  const { connectionTokens } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Connection-scoped actors"
        title="Connection tokens"
        description="Read-only tokens carry one connection's brand, region and connector context."
        actions={<button type="button">Issue token</button>}
      />
      <p className="notice">Preview only. Issuing, rotating and revoking tokens are stubbed in this shell.</p>
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Token</th><th>Connection</th><th>Context</th><th>Status</th><th>Last used</th></tr></thead>
          <tbody>
            {connectionTokens.map((token) => (
              <tr key={token.id}>
                <td><span className="table-primary">{token.label}</span><span className="table-secondary">{token.preview}</span></td>
                <td>{token.connectionId}</td>
                <td><span className="scope-chip">{token.brandId} / {token.regionId} / {token.connectorSlug}</span></td>
                <td><StatusBadge status={token.status} /></td>
                <td>{formatDateTime(token.lastUsedAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
