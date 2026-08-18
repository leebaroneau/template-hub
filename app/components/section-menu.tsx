import { NavLink } from "react-router";

export interface SectionMenuItem {
  label: string;
  to: string;
  end?: boolean;
}

export function SectionMenu({ label, items }: { label: string; items: SectionMenuItem[] }) {
  return (
    <nav className="section-menu" aria-label={label}>
      <p className="section-menu__label">{label}</p>
      <ul>
        {items.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) => isActive ? "section-menu__link is-active" : "section-menu__link"}
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
