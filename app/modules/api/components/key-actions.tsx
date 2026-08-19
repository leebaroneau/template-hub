export function KeyActions({ canRevoke }: { canRevoke: boolean }) {
  return (
    <span className="compact-actions">
      <button className="button button--secondary button--small" type="button">Rotate</button>
      <button className="button button--secondary button--small" type="button" disabled={!canRevoke}>Revoke</button>
    </span>
  );
}
