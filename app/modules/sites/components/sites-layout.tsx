import type { ReactNode } from "react";
import { Outlet } from "react-router";
import { SectionMenu } from "~/components/section-menu";

export default function SitesLayout() {
  return <Outlet />;
}

export function SitesModuleLayout({ children }: { children: ReactNode }) {
  return (
    <div className="detail-layout">
      <SectionMenu
        label="Sites"
        items={[
          { label: "Sites", to: "/sites", end: true },
          { label: "Permissions", to: "/sites/permissions" },
        ]}
      />
      {children}
    </div>
  );
}
