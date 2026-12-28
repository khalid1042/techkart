import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container section">
      <div className="empty-state">
        <p className="big-code">404</p>
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist or was moved.</p>
        <Link href="/" className="btn btn-primary">Go Home</Link>
      </div>
    </section>
  );
}
