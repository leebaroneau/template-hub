import { useLoaderData } from "react-router";
import { hubData } from "~/data/fixtures";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";

export const meta = () => [{ title: "People — Hub" }];

export async function loader() {
  return { people: await hubData.listPeople() };
}

export default function People() {
  const loaderData = useLoaderData<typeof loader>();
  return (
    <section className="page">
      <PageHeader
        eyebrow="Human access"
        title="People"
        description="Users receive a role and membership tier. Machine callers are managed separately under Agents."
        actions={<button type="button">Invite person</button>}
      />
      <div className="panel table-wrap">
        <table className="data-table">
          <thead><tr><th>Person</th><th>Role</th><th>Tier</th><th>Status</th></tr></thead>
          <tbody>
            {loaderData.people.map((person) => (
              <tr key={person.id}>
                <td><span className="table-primary">{person.name}</span><span className="table-secondary">{person.email}</span></td>
                <td>{person.role}</td>
                <td><StatusBadge status={person.tier} /></td>
                <td><StatusBadge status={person.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
