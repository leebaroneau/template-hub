import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { StatusBadge } from "~/components/status-badge";
import { SitesModuleLayout } from "../components/sites-layout";
import { sitesData } from "../data/fixtures";

export const meta = () => [{ title: "Sites permissions — Hub" }];

export async function loader() {
  return sitesData.getSnapshot();
}

export default function SitesPermissions() {
  const { sites, permissions } = useLoaderData<typeof loader>();
  const siteNames = new Map(sites.map((site) => [site.id, site.name]));
  return (
    <SitesModuleLayout>
      <section className="page">
        <PageHeader
          eyebrow="Site administration"
          title="Sites permissions"
          description="Site grants control who may view a site or manage its connections and apps."
        />
        <div className="panel table-wrap">
          <table className="data-table">
            <thead><tr><th>Principal</th><th>Mode</th><th>Access</th><th>Sites</th></tr></thead>
            <tbody>
              {permissions.map((permission) => (
                <tr key={`${permission.type}:${permission.principal}`}>
                  <td><span className="table-primary">{permission.principal}</span></td>
                  <td>{permission.type}</td>
                  <td><StatusBadge status={permission.access} /></td>
                  <td>{permission.siteIds.map((siteId) => siteNames.get(siteId) ?? siteId).join(" · ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </SitesModuleLayout>
  );
}
