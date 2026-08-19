import type { CoolifyApp } from "../data/overview-data";

export function AppTile({ app }: { app: CoolifyApp }) {
  return (
    <a className="card card--link app-tile" href={app.url} aria-label={`Open ${app.name}`}>
      <div className="card__header">
        <span className="app-tile__title">
          <span className={`health-dot health-dot--${app.health}`} aria-hidden="true" />
          <h2>{app.name}</h2>
        </span>
        <span className={`health-label health-label--${app.health}`}>{app.health}</span>
      </div>
      <p className="card__description">{app.description}</p>
      <span className="app-tile__url">{app.url.replace(/^https?:\/\//, "")}</span>
      {app.permissionsNote ? <span className="card__meta">{app.permissionsNote}</span> : null}
      <span className="text-link app-tile__open">Open app <span aria-hidden="true">↗</span></span>
    </a>
  );
}
