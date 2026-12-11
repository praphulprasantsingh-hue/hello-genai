import { NavLink } from "react-router-dom";

const navigationItems = [
  { to: "/", label: "Dashboard", end: true },
  { to: "/configuration", label: "Configuration", end: false },
  { to: "/reports/new", label: "Generate report", end: false },
  { to: "/history", label: "Report history", end: false },
  { to: "/data-quality", label: "Data quality", end: false },
];

export default function AppNavigation() {
  return (
    <nav className="app-navigation" aria-label="Main navigation">
      {navigationItems.map(({ to, label, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => isActive ? "primary-nav__link is-active" : "primary-nav__link"}
        >
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
