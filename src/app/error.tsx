"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="container section">
      <div className="empty-state">
        <h1>Something went wrong</h1>
        <p>Please try again. If the problem continues, check the database connection.</p>
        <button type="button" className="btn btn-primary" onClick={reset}>Try Again</button>
      </div>
    </section>
  );
}
