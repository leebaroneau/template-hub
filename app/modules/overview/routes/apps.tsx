import { useLoaderData } from "react-router";
import { PageHeader } from "~/components/page-header";
import { AppTile } from "../components/app-tile";
import { OverviewLayout } from "../components/overview-layout";
import { overviewData } from "../data/fixtures";

export const meta = () => [{ title: "Overview — Hub" }];

export async function loader() {
  return overviewData.getSnapshot();
}

export default function OverviewApps() {
  const { apps } = useLoaderData<typeof loader>();

  return (
    <OverviewLayout>
      <section className="page">
        <PageHeader
          eyebrow="Coolify app launcher"
          title="Overview"
          description="Open the apps running across the Haverford estate and check their current health."
        />
        <div className="cards app-grid" aria-label="Coolify apps">
          {apps.map((app) => <AppTile app={app} key={app.id} />)}
        </div>
        <p className="notice">Fixture preview — app links and health will be supplied by Coolify when the data adapter is wired.</p>
      </section>
    </OverviewLayout>
  );
}
