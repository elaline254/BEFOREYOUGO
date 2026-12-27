import type { Metadata } from "next";
import { ListingCard } from "@/components/listing-card";
import { CATEGORIES, KENYA_COUNTIES } from "@/lib/constants";
import { demoListings } from "@/lib/data/demo-listings";

export const metadata: Metadata = { title: "Explore" };

type ExploreSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: ExploreSearchParams;
}) {
  const params = await searchParams;
  const queryValue = firstValue(params.q);
  const county = firstValue(params.county);
  const category = firstValue(params.category);
  const query = queryValue.trim().toLowerCase();
  const results = demoListings.filter((item) => {
    const matchesQuery = !query || `${item.title} ${item.category} ${item.condition}`.toLowerCase().includes(query);
    const matchesCounty = !county || item.county === county;
    const matchesCategory = !category || item.categorySlug === category;
    return matchesQuery && matchesCounty && matchesCategory;
  });

  return (
    <main className="container">
      <section className="page-hero">
        <span className="eyebrow"><span className="eyebrow-dot" />Discover nearby</span>
        <h1>Explore the marketplace</h1>
        <p>Search by item, category and county. The cards below are clearly marked sample data while the real listing flow is being built.</p>
      </section>
      <form className="filters" action="/explore" method="get">
        <input className="filter-query" name="q" type="search" defaultValue={queryValue} placeholder="Search items or keywords" aria-label="Search items" />
        <select name="category" defaultValue={category} aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORIES.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
        </select>
        <select name="county" defaultValue={county} aria-label="Filter by county">
          <option value="">Any county</option>
          {KENYA_COUNTIES.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
        <button className="button button-primary" type="submit">Apply filters</button>
      </form>
      <div className="notice" style={{ marginTop: 0, marginBottom: 22 }}><span aria-hidden="true">ⓘ</span><span><strong>Sample data only.</strong> These examples demonstrate the layout and filters. They are not seller listings and cannot be contacted.</span></div>
      {results.length > 0 ? (
        <div className="demo-grid" style={{ paddingBottom: 75 }}>
          {results.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
        </div>
      ) : (
        <div className="empty-state" style={{ marginBottom: 75 }}><h2>No sample matches</h2><p>Try another keyword or remove one of the filters.</p></div>
      )}
    </main>
  );
}
