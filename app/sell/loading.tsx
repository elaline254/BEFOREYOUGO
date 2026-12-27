export default function SellerLoading() {
  return (
    <main className="container seller-page" aria-busy="true" aria-live="polite">
      <section className="page-hero seller-page-hero">
        <span className="eyebrow"><span className="eyebrow-dot" /> Seller workspace</span>
        <h1>Loading your listings…</h1>
        <p>We’re securely loading your seller workspace.</p>
      </section>
      <div className="seller-loading-list">
        <div className="seller-loading-card" />
        <div className="seller-loading-card" />
        <div className="seller-loading-card" />
      </div>
    </main>
  );
}
