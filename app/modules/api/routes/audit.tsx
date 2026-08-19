import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { formatDateTime } from "~/lib/format";
import { apiData } from "../data/fixtures";

export const meta = () => [{ title: "API audit — Hub" }];

export async function loader() {
  return apiData.getSnapshot();
}

export default function ApiAudit() {
  const { auditEvents } = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="What was changed"
        title="Audit"
        description="Change events record the action, target, actor and timestamp separately from request access logs."
      />
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Action</th><th>Target</th><th>Detail</th><th>Actor</th><th>Timestamp</th></tr></thead>
          <tbody>
            {auditEvents.map((event) => (
              <tr key={event.id}>
                <td><span className="table-primary code-label">{event.action}</span></td>
                <td>{event.targetType}<span className="table-secondary">{event.targetId}</span></td>
                <td>{event.detail}</td>
                <td>{event.actor}</td>
                <td>{formatDateTime(event.timestamp)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
