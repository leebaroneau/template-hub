import { Link, useLoaderData } from "react-router";
import { hubData } from "~/data/fixtures";
import { connectionScope, transportLabel } from "~/data/hub-data";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { formatDateTime, systemName } from "~/lib/format";

export async function loader({ params }: { params: { connectionId?: string } }) {
  const connection = await hubData.getConnection(params.connectionId ?? "");
  if (!connection) throw new Response("Connection not found", { status: 404 });
  const [account, resource, sites] = await Promise.all([
    hubData.getAccount(connection.accountId),
    hubData.getResource(connection.resourceId),
    hubData.listSites(),
  ]);
  return {
    connection,
    account,
    resource,
    sites: connection.siteBindings.map((binding) => sites.find((site) => site.id === binding.siteId)).filter(Boolean),
  };
}

export default function ConnectionDetail() {
  const loaderData = useLoaderData<typeof loader>();
  const { connection, account, resource, sites } = loaderData;
  return (
    <section className="page">
      <PageHeader
        eyebrow={systemName(connection.system)}
        title={connection.name}
        description="The credential owner handles this system, including its webhooks and runtime surfaces."
        actions={<Link className="button button--secondary" to="/connections">Back to registry</Link>}
      />
      <section className="card stack">
        <div className="card__header">
          <h2>Connection detail</h2>
          <StatusBadge status={connection.status} />
        </div>
        <dl className="definition-grid">
          <div><dt>Scope</dt><dd><StatusBadge status={connectionScope(connection)} label={`${connectionScope(connection)} scope`} /></dd></div>
          <div><dt>Transport</dt><dd><span className="scope-chip">{transportLabel(connection.transport)}</span></dd></div>
          <div><dt>Last used</dt><dd>{formatDateTime(connection.lastUsedAt)}</dd></div>
          <div><dt>Account</dt><dd>{account?.name ?? connection.accountId}<span className="table-secondary">Owned by {account?.owner ?? "company"}</span></dd></div>
          <div><dt>Resource</dt><dd>{resource?.name ?? connection.resourceId}<span className="table-secondary">{resource?.kind}</span></dd></div>
          <div><dt>Bound sites</dt><dd>{sites.length > 0 ? sites.map((site) => site?.name).join(" · ") : "None — company scoped"}</dd></div>
        </dl>
      </section>
      <section className="panel">
        <header className="panel__header"><h2>Tools and surfaces</h2></header>
        <div className="cards" style={{ padding: "1rem" }}>
          {connection.surfaces.map((surface) => (
            <article className="card stack" key={surface.name}>
              <div className="card__header"><h3>{surface.name}</h3><StatusBadge status={surface.kind} /></div>
              <p className="card__description">{surface.description}</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}
