import { useLoaderData, useOutletContext } from "react-router";
import type { Site } from "~/data/hub-data";
import { hubData } from "~/data/fixtures";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";

export const meta = () => [{ title: "Site apps — Hub" }];

export async function loader({ params }: { params: { siteId?: string } }) {
  const siteId = params.siteId ?? "";
  const [installs, connections] = await Promise.all([
    hubData.listAppInstalls(siteId),
    hubData.listConnections(),
  ]);
  const shopifyRuntime = connections.find((connection) =>
    connection.system === "shopify"
    && connection.transport.kind === "runtime"
    && connection.transport.runtime === "app-shopify"
    && connection.siteBindings.some((binding) => binding.siteId === siteId),
  );
  return {
    installs,
    runtimeStatus: shopifyRuntime?.status ?? "disconnected",
    runtimeUsable: shopifyRuntime?.status === "connected",
  };
}

export default function SiteApps() {
  const loaderData = useLoaderData<typeof loader>();
  const { site } = useOutletContext<{ site: Site }>();
  return (
    <section className="page">
      <PageHeader
        eyebrow={site.name}
        title="Apps"
        description="Modules delivered by the single app-shopify runtime for this store."
      />
      {!loaderData.runtimeUsable ? (
        <p className="notice notice--warning">
          Shopify runtime is {loaderData.runtimeStatus}. Modules cannot run until the site has a usable app-shopify connection.
        </p>
      ) : null}
      {loaderData.installs.length === 0 ? (
        <div className="empty-state">
          <h2>No apps for this site</h2>
          <p>Add a usable Shopify runtime connection before site modules become available.</p>
        </div>
      ) : (
        <div className="cards">
          {loaderData.installs.map((install) => (
            <article className="card stack" key={install.id}>
              <div className="card__header">
                <h2>{install.name}</h2>
                <StatusBadge status={install.status} />
              </div>
              <p className="card__description">{install.description}</p>
              {install.statusDetail ? <p className="notice notice--warning">{install.statusDetail}</p> : null}
              <a
                className={`button button--secondary button--small${!loaderData.runtimeUsable ? " is-disabled" : ""}`}
                href={loaderData.runtimeUsable ? install.dashboardUrl ?? "#" : undefined}
                aria-disabled={!loaderData.runtimeUsable}
              >
                Open dashboard
              </a>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
