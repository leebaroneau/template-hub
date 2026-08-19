import { data } from "react-router";
import { PageHeader } from "~/components/page-header";

export const meta = () => [{ title: "Page not found — Hub" }];

export function loader() {
  return data(null, { status: 404 });
}

export default function NotFound() {
  return (
    <section className="page">
      <PageHeader
        eyebrow="404"
        title="Page not found"
        description="The address is not part of the Hub interface. Check the URL or return to the overview."
      />
      <div className="empty-state">
        <h2>Nothing lives here</h2>
        <p>Hub pages cover the Overview, MCP, API and Sites modules.</p>
        <a className="button" href="/">Return to overview</a>
      </div>
    </section>
  );
}
