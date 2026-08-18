import { Link, useLoaderData, useOutletContext } from "react-router";
import { PageHeader } from "~/components/page-header";
import { ConnectionsTable } from "../components/connections-table";
import { sitesData } from "../data/fixtures";
import type { Site } from "../data/sites-data";

export const meta = () => [{ title: "Site connections — Hub" }];

export async function loader({ params }: { params: { siteId?: string } }) {
  const snapshot = await sitesData.getSnapshot();
  const siteId = params.siteId ?? "";
  return { connections: snapshot.connections.filter((connection) => connection.siteBindings.some((binding) => binding.siteId === siteId)) };
}

export default function SiteConnections() {
  const { connections } = useLoaderData<typeof loader>();
  const { site } = useOutletContext<{ site: Site }>();
  return (
    <section className="page">
      <PageHeader
        eyebrow={site.name}
        title="Connections"
        description="Connector credentials attached to this site's brand and region."
        actions={<Link className="button" to={`/sites/connect?site=${site.id}`}>Add connection</Link>}
      />
      {connections.length > 0 ? <ConnectionsTable connections={connections} /> : (
        <div className="empty-state"><h2>No site connections</h2><p>Add one of the supported connectors to this site.</p><Link className="button" to={`/sites/connect?site=${site.id}`}>Add connection</Link></div>
      )}
    </section>
  );
}
