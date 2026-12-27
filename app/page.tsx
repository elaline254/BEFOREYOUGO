import Link from "next/link";
import { CATEGORIES, KENYA_COUNTIES } from "@/lib/constants";
import { demoListings } from "@/lib/data/demo-listings";
import { ListingCard } from "@/components/listing-card";

export default function HomePage() {
  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow"><span className="eyebrow-dot" />A marketplace for nearby communities</span>
            <h1>Find it nearby.<br /><span>Check before you go.</span></h1>
            <p className="hero-copy">
              Discover second-hand essentials in the communities around you. Compare what is available, talk to the seller, then plan your collection.
            </p>
            <form className="search-panel" action="/explore" method="get">
              <label className="search-field">
                <span>What are you looking for?</span>
                <input name="q" type="search" placeholder="Try a bed, laptop, gas cooker…" />
              </label>
              <label className="search-field">
                <span>Search in</span>
                <select name="county" defaultValue="">
                  <option value="">Any county</option>
                  {KENYA_COUNTIES.map((county) => <option key={county} value={county}>{county}</option>)}
                </select>
              </label>
              <button className="button button-primary" type="submit">Explore items</button>
            </form>
            <p className="demo-meta" style={{ marginTop: 12 }}>Browse without an account. Sign in when you are ready to message or sell.</p>
          </div>
          <div className="hero-visual" aria-label="Illustration of a nearby marketplace item">
            <div className="visual-orbit" />
            <div className="visual-card">
              <div className="visual-card-top"><span>NEARBY FIND</span><span>⌖ Kisii</span></div>
              <div className="visual-item" aria-hidden="true">🪑</div>
              <h3>Everyday essentials</h3>
              <p>Discover locally. Arrange collection directly.</p>
            </div>
            <div className="floating-note">✓ Check before you travel</div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow"><span className="eyebrow-dot" />Browse by category</span><h2>What do you need?</h2></div>
            <p>Start with everyday items people buy and sell when moving, settling in, upgrading or clearing space.</p>
          </div>
          <div className="category-grid">
            {CATEGORIES.map((category) => (
              <Link className="category-card" href={`/explore?category=${category.slug}`} key={category.slug}>
                <span className="category-icon" aria-hidden="true">{category.icon}</span>
                <span><strong>{category.name}</strong><small>{category.note}</small></span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-heading">
            <div><span className="eyebrow"><span className="eyebrow-dot" />Marketplace preview</span><h2>Useful things, closer to home</h2></div>
            <Link className="button button-secondary" href="/explore">Explore preview</Link>
          </div>
          <div className="demo-grid">
            {demoListings.slice(0, 3).map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
          <div className="notice"><span aria-hidden="true">ⓘ</span><span><strong>Design preview only.</strong> These example cards are placeholders, not real listings or current stock. Live listings will appear after the marketplace database and seller accounts are connected.</span></div>
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="container">
          <div className="section-heading"><div><span className="eyebrow"><span className="eyebrow-dot" />Simple by design</span><h2>From discovery to collection</h2></div></div>
          <div className="how-grid">
            <article className="how-card"><span className="how-number">01</span><h3>Find what is nearby</h3><p>Search by item, category and county. Use optional location features when they genuinely help.</p></article>
            <article className="how-card"><span className="how-number">02</span><h3>Talk to the seller</h3><p>Ask about condition and availability through a conversation linked to the listing.</p></article>
            <article className="how-card"><span className="how-number">03</span><h3>Agree and collect</h3><p>Arrange payment and collection directly with the seller. Inspect items and use sensible safety precautions.</p></article>
          </div>
        </div>
      </section>

      <div className="container">
        <section className="cta-band">
          <div><h2>Have something useful to pass on?</h2><p>Reach people searching in your local community.</p></div>
          <Link className="button" href="/sell">Prepare to sell</Link>
        </section>
      </div>
    </main>
  );
}
