import { Link, NavLink, Outlet, useLocation } from "react-router";
import { MODULES } from "~/modules/registry";

export default function HubShell() {
  const { pathname } = useLocation();

  const moduleIsActive = (moduleId: string, entryPath: string) => {
    if (moduleId === "overview") return pathname === "/" || pathname.startsWith("/overview/");
    return pathname === entryPath || pathname.startsWith(`${entryPath}/`);
  };

  return (
    <div className="app-shell">
      <header className="app-shell__header">
        <div className="topbar">
          <NavLink to="/" className="topbar__brand" aria-label="Hub overview">
            <span className="topbar__mark" aria-hidden="true">H</span>
            <span>Hub</span>
          </NavLink>
          <nav className="topbar__nav" aria-label="Primary navigation">
            {MODULES.map((module) => {
              const isActive = moduleIsActive(module.id, module.entryPath);
              return (
                <Link
                  key={module.id}
                  to={module.entryPath}
                  className={isActive ? "topbar__link is-active" : "topbar__link"}
                  title={module.description}
                  aria-current={isActive ? "page" : undefined}
                >
                  {module.label}
                </Link>
              );
            })}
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
