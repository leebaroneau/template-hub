import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useRouteError,
} from "react-router";
import type { ReactNode } from "react";
import resetStyles from "~/styles/reset.css?url";
import appStyles from "~/styles/app.css?url";

export const links = () => [
  { rel: "stylesheet", href: resetStyles },
  { rel: "stylesheet", href: appStyles },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-AU">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}

export function ErrorBoundary() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : 500;
  const message = isRouteErrorResponse(error)
    ? typeof error.data === "string" ? error.data : error.statusText
    : error instanceof Error ? error.message : "An unexpected error occurred.";

  return (
    <main className="route-error">
      <p className="eyebrow">Error {status}</p>
      <h1>Something went wrong</h1>
      <p className="page__subtitle">{message}</p>
    </main>
  );
}
