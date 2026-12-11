import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <section className="page-stack" aria-labelledby="not-found-title">
      <p className="eyebrow">404</p>
      <h1 id="not-found-title">Page not found</h1>
      <p className="page-lede">That workspace page does not exist.</p>
      <Link to="/">Return to dashboard</Link>
    </section>
  );
}
