import Link from "next/link";

export function FeatureNotice({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <main className="container">
      <section className="feature-notice">
        <span className="eyebrow"><span className="eyebrow-dot" />{eyebrow}</span>
        <h1>{title}</h1>
        <p>{description}</p>
        <div className="feature-links">
          <Link className="button button-primary" href="/explore">Explore marketplace</Link>
          <Link className="button button-secondary" href="/">Back to home</Link>
        </div>
      </section>
    </main>
  );
}
