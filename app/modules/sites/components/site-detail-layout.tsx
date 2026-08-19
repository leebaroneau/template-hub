import { Outlet, useLoaderData } from "react-router";
import { SectionMenu } from "~/components/section-menu";
import { sitesData } from "../data/fixtures";

export async function loader({ params }: { params: { siteId?: string } }) {
  const snapshot = await sitesData.getSnapshot();
  const site = snapshot.sites.find((candidate) => candidate.id === params.siteId);
  if (!site) throw new Response("Site not found", { status: 404 });
  return { site };
}

export default function SiteDetailLayout() {
  const { site } = useLoaderData<typeof loader>();
  const base = `/sites/${site.id}`;
  return (
    <div className="detail-layout">
      <SectionMenu
        label={site.name}
        items={[
          { label: "Overview", to: base, end: true },
          { label: "Connections", to: `${base}/connections` },
          { label: "Apps", to: `${base}/apps` },
        ]}
      />
      <Outlet context={{ site }} />
    </div>
  );
}
