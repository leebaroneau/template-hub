import type { ReactNode } from "react";
import { SectionMenu } from "~/components/section-menu";

export function OverviewLayout({ children }: { children: ReactNode }) {
  return (
    <div className="detail-layout">
      <SectionMenu
        label="Overview"
        items={[
          { label: "Apps", to: "/", end: true },
          { label: "Permissions", to: "/overview/permissions" },
        ]}
      />
      {children}
    </div>
  );
}
