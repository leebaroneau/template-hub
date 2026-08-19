import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { OverviewLayout } from "../components/overview-layout";
import { overviewData } from "../data/fixtures";

export const meta = () => [{ title: "Overview permissions — Hub" }];

export async function loader() {
  return overviewData.getSnapshot();
}

export default function OverviewPermissions() {
  const { apps, approvedDomains, tierRules, emailGrants } = useLoaderData<typeof loader>();
  const appNames = new Map(apps.map((app) => [app.id, app.name]));
  const namesFor = (ids: string[]) => ids.map((id) => appNames.get(id) ?? id).join(" · ");

  return (
    <OverviewLayout>
      <section className="page">
        <PageHeader
          eyebrow="Tile visibility"
          title="Overview permissions"
          description="Approved-domain marketing users receive a tier; explicit email grants add individual app tiles."
        />
        <p className="notice">
          Approved domains: {approvedDomains.map((domain) => <span className="scope-chip" key={domain}>{domain}</span>)}
        </p>
        <section className="panel table-wrap">
          <header className="panel__header"><h2>Tier visibility</h2></header>
          <table className="data-table">
            <thead><tr><th>Tier</th><th>Audience</th><th>Visible apps</th></tr></thead>
            <tbody>
              {tierRules.map((rule) => (
                <tr key={rule.tier}>
                  <td><span className="table-primary">{rule.tier}</span></td>
                  <td>{rule.audience}</td>
                  <td>{namesFor(rule.appIds)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="panel table-wrap">
          <header className="panel__header"><h2>Per-email app grants</h2></header>
          <table className="data-table">
            <thead><tr><th>Email</th><th>Additional apps</th></tr></thead>
            <tbody>
              {emailGrants.map((grant) => (
                <tr key={grant.email}><td><span className="table-primary">{grant.email}</span></td><td>{namesFor(grant.appIds)}</td></tr>
              ))}
            </tbody>
          </table>
        </section>
      </section>
    </OverviewLayout>
  );
}
