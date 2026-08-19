import { Outlet } from "react-router";
import { SectionMenu } from "~/components/section-menu";

export default function McpLayout() {
  return (
    <div className="detail-layout">
      <SectionMenu
        label="MCP"
        items={[
          { label: "People", to: "/mcp", end: true },
          { label: "Clients", to: "/mcp/clients" },
          { label: "Connection tokens", to: "/mcp/connection-tokens" },
          { label: "Tools", to: "/mcp/tools" },
          { label: "Permissions", to: "/mcp/permissions" },
        ]}
      />
      <Outlet />
    </div>
  );
}
