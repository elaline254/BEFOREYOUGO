import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { getCategoryPresentation } from "@/lib/constants";
import {
  getMarketplaceFilters,
  getPublicListings,
} from "@/lib/marketplace/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createSupabaseServerClient();
  const [filters, latest] = await Promise.all([
    getMarketplaceFilters(supabase),
    getPublicListings(supabase, { pageSize: 3 }),
  ]);

  return (
    <main>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="eyebrow">
              <span className="eyebrow-dot" />
              A marketplace for nearby communities
            </span>
            <h1>
              Find it nearby.
              <br />
              <span>Check before you go.</span>
            </h1>
            <p className="hero-copy">
              Discover second-hand essentials in communities across Kenya.
              Compare what is available, learn where an item is located, then
              plan your collection.
            </p>

            <form className="search-panel" action="/explore" method="get">
              <label className="search-field">
                <span>What are you looking for?</span>
                <input
                  name="q"
                  type="search"
                  placeholder="Search item titles…"
                />
              </label>
              <label className="search-field">
                <span>Item county</span>
                <select name="county" defaultValue="">
                  <option value="">Any county</option>
                  {filters.counties.map((county) => (
                    <option key={county.id} value={county.id}>
                      {county.name}
                    </option>
                  ))}
                </select>
              </label>
              <button className="button button-primary" type="submit">
                Explore items
              </button>
            </form>
            <p className="demo-meta" style={{ marginTop: 12 }}>
              Browse without an account. Sign in when you are ready to use
              account features.
            </p>
          </div>

          <div
            className="hero-visual"
            aria-label="Illustration of an everyday marketplace item"
          >
            <div className="visual-orbit" />
            <div className="visual-card">
              <div className="visual-card-top">
                <span>LOCAL DISCOVERY</span>
                <span>⌖ Kenya</span>
              </div>
              <div className="visual-item" aria-hidden="true">
                🪑
              </div>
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
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                Browse by category
              </span>
              <h2>What do you need?</h2>
            </div>
            <p>
              Start with everyday items people buy and sell when moving,
              settling in, upgrading or clearing space.
            </p>
          </div>

          {filters.categories.length > 0 ? (
            <div className="category-grid">
              {filters.categories.map((category) => {
                const presentation = getCategoryPresentation(category.slug);
                return (
                  <Link
                    className="category-card"
                    href={`/explore?category=${encodeURIComponent(category.slug)}`}
                    key={category.id}
                  >
                    <span className="category-icon" aria-hidden="true">
                      {presentation.icon}
                    </span>
                    <span>
                      <strong>{category.name}</strong>
                      <small>{presentation.note}</small>
                    </span>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <h2>Categories are temporarily unavailable</h2>
              <p>Please try again shortly.</p>
            </div>
          )}
        </div>
      </section>

      <section className="section" style={{ paddingTop: 10 }}>
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                Live marketplace
              </span>
              <h2>Recently published items</h2>
            </div>
            <Link className="button button-secondary" href="/explore">
              Explore marketplace
            </Link>
          </div>

          {latest.unavailable ? (
            <div className="empty-state">
              <h2>Listings could not be loaded</h2>
              <p>Please refresh the page in a moment.</p>
            </div>
          ) : latest.listings.length > 0 ? (
            <div className="listing-grid">
              {latest.listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <h2>The marketplace is getting ready</h2>
              <p>
                There are no published listings yet. Check back soon for the
                first items from local sellers.
              </p>
            </div>
          )}
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="container">
          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <span className="eyebrow-dot" />
                Simple by design
              </span>
              <h2>From discovery to collection</h2>
            </div>
          </div>
          <div className="how-grid">
            <article className="how-card">
              <span className="how-number">01</span>
              <h3>Find what is nearby</h3>
              <p>
                Search by item, category and county. You do not need to share
                device location to browse.
              </p>
            </article>
            <article className="how-card">
              <span className="how-number">02</span>
              <h3>Check the details</h3>
              <p>
                Review the item&apos;s condition and general location before
                arranging a collection.
              </p>
            </article>
            <article className="how-card">
              <span className="how-number">03</span>
              <h3>Agree and collect</h3>
              <p>
                Arrange payment and collection directly with the seller. Inspect
                items and use sensible safety precautions.
              </p>
            </article>
          </div>
        </div>
      </section>

      <div className="container">
        <section className="cta-band">
          <div>
            <h2>Have something useful to pass on?</h2>
            <p>Reach people searching in your local community.</p>
          </div>
          <Link className="button" href="/sell">
            Prepare to sell
          </Link>
        </section>
      </div>
    </main>
  );
}
