import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { formatDateTime } from "~/lib/format";
import { apiData } from "../data/fixtures";

export const meta = () => [{ title: "API access logs — Hub" }];

export async function loader() {
  return apiData.getSnapshot();
}

export default function ApiAccessLogs() {
  const { accessLogs } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Who called what"
        title="Access logs"
        description="Request-level usage mirrors the route, method, status, scope and duration recorded by the access store."
      />
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Route</th><th>Method</th><th>Status</th><th>Actor</th><th>Scope</th><th>Duration</th><th>Time</th></tr></thead>
          <tbody>
            {accessLogs.map((entry) => (
              <tr key={entry.id}>
                <td><span className="table-primary code-label">{entry.route}</span></td>
                <td><span className="scope-chip">{entry.method}</span></td>
                <td><StatusBadge status={entry.statusCode < 400 ? "success" : "error"} label={String(entry.statusCode)} /></td>
                <td>{entry.actor}</td>
                <td>{entry.scope ? <span className="scope-chip">{entry.scope}</span> : "—"}</td>
                <td>{entry.durationMs === undefined ? "—" : `${entry.durationMs} ms`}</td>
                <td>{formatDateTime(entry.occurredAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
