import { Outlet } from "react-router-dom";
import { Link } from "react-router-dom";
import AppNavigation from "./AppNavigation";

export default function AppLayout() {
  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="app-header">
        <Link className="brand" to="/" aria-label="Weekly Jira Status Report home">
          <span className="brand__mark" aria-hidden="true">JR</span>
          <span className="brand__copy">
            <strong>Weekly status</strong>
            <span>Jira report workspace</span>
          </span>
        </Link>
        <AppNavigation />
      </header>
      <main id="main-content" className="main-content">
        <Outlet />
      </main>
      <footer className="app-footer">
        <span>Local workspace</span>
        <span>Drafts stay under your review</span>
      </footer>
    </div>
  );
}
