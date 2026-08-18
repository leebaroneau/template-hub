import { Link, useLoaderData } from "react-router";
import type { ConnectionStatus, SystemSlug } from "~/data/hub-data";
import { hubData } from "~/data/fixtures";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { formatDateTime, systemName } from "~/lib/format";

export const meta = () => [{ title: "Overview — Hub" }];

const statusRank: Record<ConnectionStatus, number> = {
  disconnected: 3,
  "needs-attention": 2,
  connected: 1,
};

export async function loader() {
  const [connections, activity] = await Promise.all([
    hubData.listConnections(),
    hubData.listActivity(),
  ]);

  const systems = [...new Set(connections.map((connection) => connection.system))].map((system) => {
    const systemConnections = connections.filter((connection) => connection.system === system);
    const status = systemConnections.reduce<ConnectionStatus>(
      (worst, connection) => statusRank[connection.status] > statusRank[worst] ? connection.status : worst,
      "connected",
    );
    return {
      system: system as SystemSlug,
      status,
      connected: systemConnections.filter((connection) => connection.status === "connected").length,
      total: systemConnections.length,
    };
  });

  return { systems, activity };
}

export default function Overview() {
  const { systems, activity } = useLoaderData<typeof loader>();

  return (
    <section className="page">
      <PageHeader
        eyebrow="Estate"
        title="Overview"
        description="One front door for Haverford sites, credentials and machine access."
      />

      <div className="cards" aria-label="Connected system status">
        {systems.map((item) => (
          <Link key={item.system} to="/connections" className="card card--link">
            <div className="card__header">
              <h2>{systemName(item.system)}</h2>
              <StatusBadge status={item.status} />
            </div>
            <p className="metric">{item.connected}/{item.total}</p>
            <p className="card__meta">connections usable</p>
          </Link>
        ))}
      </div>

      <section className="panel">
        <header className="panel__header">
          <h2>Recent activity</h2>
          <span className="muted">Fixture data</span>
        </header>
        <ol className="timeline" aria-label="Recent activity">
          {activity.map((event) => (
            <li className="timeline__item" key={event.id}>
              <span className={`timeline__dot timeline__dot--${event.status}`} aria-hidden="true" />
              <span className="timeline__content">
                <strong>{event.title}</strong>
                <span>{event.detail}</span>
              </span>
              <time dateTime={event.occurredAt}>{formatDateTime(event.occurredAt)}</time>
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}
