import { Outlet } from "react-router";
import { SectionMenu } from "~/components/section-menu";

export default function ApiLayout() {
  return (
    <div className="detail-layout">
      <SectionMenu
        label="API"
        items={[
          { label: "Clients & keys", to: "/api-clients", end: true },
          { label: "Access logs", to: "/api-clients/access-logs" },
          { label: "Audit", to: "/api-clients/audit" },
          { label: "Permissions", to: "/api-clients/permissions" },
        ]}
      />
      <Outlet />
    </div>
  );
}
