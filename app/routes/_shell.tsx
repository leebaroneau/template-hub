import { NavLink, Outlet } from "react-router";

const navigation = [
  { label: "Overview", to: "/", end: true },
  { label: "Sites", to: "/sites", end: false },
  { label: "Connections", to: "/connections", end: false },
  { label: "Agents", to: "/agents", end: false },
  { label: "Access", to: "/access", end: false },
];

export default function HubShell() {
  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <div className="topbar">
          <NavLink to="/" className="topbar__brand" aria-label="Hub overview">
            <span className="topbar__mark" aria-hidden="true">H</span>
            <span>Hub</span>
          </NavLink>
          <nav className="topbar__nav" aria-label="Primary navigation">
            {navigation.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => isActive ? "topbar__link is-active" : "topbar__link"}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <span className="topbar__context">Haverford estate</span>
        </div>
      </header>
      <main className="app-shell__main">
        <Outlet />
      </main>
      <footer className="app-shell__footer">
        <div className="app-shell__footer-inner">
          <span>Hub fixture preview · no live changes</span>
          <a className="legacy-link" href="/admin">Legacy admin</a>
        </div>
      </footer>
    </div>
  );
}
