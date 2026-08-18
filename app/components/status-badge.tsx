interface StatusBadgeProps {
  status: string;
  label?: string;
}

function toneFor(status: string): string {
  if (["connected", "installed", "active", "allow", "success"].includes(status)) return "success";
  if (["needs-attention", "expiring", "warning"].includes(status)) return "warning";
  if (["disconnected", "revoked", "deny"].includes(status)) return "danger";
  if (["available", "invited", "info"].includes(status)) return "info";
  return "neutral";
}

export function StatusBadge({ status, label }: StatusBadgeProps) {
  return (
    <span className={`badge badge--${toneFor(status)}`}>
      {label ?? status.replaceAll("-", " ")}
    </span>
  );
}
