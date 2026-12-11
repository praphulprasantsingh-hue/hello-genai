import { isRouteErrorResponse, useRouteError } from "react-router-dom";

export default function RouteError() {
  const error = useRouteError();
  const message = isRouteErrorResponse(error) && error.status === 404
    ? "The requested page could not be found."
    : "The page could not be loaded. Try again or return to the dashboard.";

  return (
    <section className="route-state route-state--error" role="alert">
      <h1>Something went wrong</h1>
      <p>{message}</p>
    </section>
  );
}
