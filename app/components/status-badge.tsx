interface StatusBadgeProps {
  status: string;
  label?: string;
}

function toneFor(status: string): string {
  if (["connected", "installed", "active", "allow", "success", "healthy", "manage"].includes(status)) return "success";
  if (["needs-attention", "needs_reconnect", "degraded", "expiring", "pending", "warning"].includes(status)) return "warning";
  if (["disconnected", "offline", "error", "revoked", "deny"].includes(status)) return "danger";
  if (["available", "invited", "info", "view"].includes(status)) return "info";
  return "neutral";
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span className={`badge badge--${toneFor(status)}`}>
      {label ?? status.replaceAll("-", " ").replaceAll("_", " ")}
    </span>
  );
}
