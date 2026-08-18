import { useLoaderData } from "react-router";
import { hubData } from "~/data/fixtures";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";

export const meta = () => [{ title: "Policies — Hub" }];

export async function loader() {
  return { policies: await hubData.listAccessPolicies() };
}

export default function Policies() {
  const loaderData = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Default deny"
        title="Policies"
        description="A request is allowed only when host, route and membership tier match an explicit policy."
      />
      <p className="notice notice--warning">Unknown hosts and unmatched routes are denied by default.</p>
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Policy</th><th>Host</th><th>Route</th><th>Tier</th><th>Effect</th><th>Reason</th></tr></thead>
          <tbody>
            {loaderData.policies.map((policy) => (
              <tr key={policy.id}>
                <td><span className="table-primary">{policy.name}</span></td>
                <td><span className="scope-chip">{policy.host}</span></td>
                <td><span className="scope-chip">{policy.route}</span></td>
                <td>{policy.tier}</td>
                <td><StatusBadge status={policy.effect} /></td>
                <td>{policy.reason}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
