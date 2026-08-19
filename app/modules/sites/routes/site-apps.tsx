import { useLoaderData, useOutletContext } from "react-router";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { sitesData } from "../data/fixtures";
import type { Site } from "../data/sites-data";

export const meta = () => [{ title: "Site apps — Hub" }];

export async function loader({ params }: { params: { siteId?: string } }) {
  const snapshot = await sitesData.getSnapshot();
  const siteId = params.siteId ?? "";
  const installs = snapshot.appInstalls.filter((install) => install.siteId === siteId);
  const shopifyRuntime = snapshot.connections.find((connection) =>
    connection.connectorSlug === "shopify"
    && connection.transport.kind === "runtime"
    && connection.transport.runtime === "app-shopify"
    && connection.siteBindings.some((binding) => binding.siteId === siteId),
  );
  return {
    installs,
    runtimeStatus: shopifyRuntime?.status ?? "needs_config",
    runtimeUsable: shopifyRuntime?.status === "connected",
  };
}

export default function SiteApps() {
  const { installs, runtimeStatus, runtimeUsable } = useLoaderData<typeof loader>();
  const { site } = useOutletContext<{ site: Site }>();
  return (
    <section className="page">
      <PageHeader eyebrow={site.name} title="Apps" description="Merchant modules delivered by the single app-shopify runtime for this store." />
      {!runtimeUsable ? <p className="notice notice--warning">Shopify runtime is {runtimeStatus.replaceAll("_", " ")}. Modules cannot run until the site has a usable app-shopify connection.</p> : null}
      {installs.length === 0 ? (
        <div className="empty-state"><h2>No apps for this site</h2><p>Add a usable Shopify runtime connection before site modules become available.</p></div>
      ) : (
        <div className="cards">
          {installs.map((install) => (
            <article className="card stack" key={install.id}>
              <div className="card__header"><h2>{install.name}</h2><StatusBadge status={install.status} /></div>
              <p className="card__description">{install.description}</p>
              {install.statusDetail ? <p className="notice notice--warning">{install.statusDetail}</p> : null}
              <a className={`button button--secondary button--small${!runtimeUsable ? " is-disabled" : ""}`} href={runtimeUsable ? install.dashboardUrl ?? "#" : undefined} aria-disabled={!runtimeUsable}>Open dashboard</a>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
