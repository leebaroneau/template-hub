import { Outlet } from "react-router";
import { SectionMenu } from "~/components/section-menu";

export default function AccessLayout() {
  return (
    <div className="detail-layout">
      <SectionMenu
        label="Access"
        items={[
          { label: "People", to: "/access", end: true },
          { label: "Policies", to: "/access/policies" },
        ]}
      />
      <Outlet />
    </div>
  );
}
