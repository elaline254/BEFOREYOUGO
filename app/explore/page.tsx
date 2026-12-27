import Link from "next/link";
import type { Metadata } from "next";
import { ListingCard } from "@/components/listing-card";
import {
  getMarketplaceFilters,
  getPublicListings,
} from "@/lib/marketplace/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Explore the marketplace" };

type ExploreSearchParams = Promise<{
  [key: string]: string | string[] | undefined;
}>;

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

function parsePage(value: string): number {
  const page = Number.parseInt(value, 10);
  return Number.isFinite(page) && page > 0 ? Math.min(page, 1000) : 1;
}

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: ExploreSearchParams;
}) {
  const params = await searchParams;
  const queryValue = firstValue(params.q).trim().slice(0, 80);
  const countyValue = firstValue(params.county);
  const localityValue = firstValue(params.locality);
  const categorySlug = firstValue(params.category);
  const page = parsePage(firstValue(params.page));

  const supabase = await createSupabaseServerClient();
  const filters = await getMarketplaceFilters(supabase);

  const selectedCountyId = Number(countyValue);
  const selectedCounty = filters.counties.find(
    (county) => county.id === selectedCountyId
  );
  const selectedLocality = filters.localities.find(
    (locality) =>
      locality.id === localityValue &&
      (!selectedCounty || locality.county_id === selectedCounty.id)
  );
  const selectedCategory = filters.categories.find(
    (category) => category.slug === categorySlug
  );

  const categoryIsInvalid = Boolean(categorySlug && !selectedCategory);
  const localityIsInvalid = Boolean(localityValue && !selectedLocality);
  const results =
    categoryIsInvalid || localityIsInvalid
      ? { listings: [], hasNextPage: false, unavailable: false }
      : await getPublicListings(supabase, {
          query: queryValue,
          countyId: selectedCounty?.id,
          localityId: selectedLocality?.id,
          categoryId: selectedCategory?.id,
          page,
          pageSize: 12,
        });

  function pageHref(targetPage: number): string {
    const search = new URLSearchParams();
    if (queryValue) search.set("q", queryValue);
    if (selectedCounty) search.set("county", String(selectedCounty.id));
    if (selectedLocality) search.set("locality", selectedLocality.id);
    if (categorySlug) search.set("category", categorySlug);
    search.set("page", String(targetPage));
    return `/explore?${search.toString()}`;
  }

  const hasFilters = Boolean(
    queryValue || selectedCounty || selectedLocality || categorySlug
  );
  const localitiesForCounty = filters.localities.filter(
    (locality) =>
      !selectedCounty || locality.county_id === selectedCounty.id
  );

  return (
    <main className="container">
      <section className="page-hero">
        <span className="eyebrow">
          <span className="eyebrow-dot" />
          Discover across Kenya
        </span>
        <h1>Explore the marketplace</h1>
        <p>
          Browse published items, search by title and narrow the results by
          category, county or town. You do not need to share your device
          location.
        </p>
      </section>

      <form className="filters" action="/explore" method="get">
        <input
          className="filter-query"
          name="q"
          type="search"
          defaultValue={queryValue}
          maxLength={80}
          placeholder="Search item titles"
          aria-label="Search item titles"
        />
        <select
          name="category"
          defaultValue={categorySlug}
          aria-label="Filter by category"
        >
          <option value="">All categories</option>
          {filters.categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
            </option>
          ))}
        </select>
        <select
          name="county"
          defaultValue={selectedCounty ? String(selectedCounty.id) : ""}
          aria-label="Filter by item county"
        >
          <option value="">Any county</option>
          {filters.counties.map((county) => (
            <option key={county.id} value={county.id}>
              {county.name}
            </option>
          ))}
        </select>
        <select
          name="locality"
          defaultValue={selectedLocality?.id ?? ""}
          aria-label="Filter by town or locality"
          disabled={
            filters.localitiesUnavailable || localitiesForCounty.length === 0
          }
        >
          <option value="">
            {filters.localitiesUnavailable
              ? "Localities unavailable"
              : localitiesForCounty.length > 0
                ? "All towns / localities"
                : "Localities coming soon"}
          </option>
          {localitiesForCounty.map((locality) => (
            <option key={locality.id} value={locality.id}>
              {locality.name}
            </option>
          ))}
        </select>
        <button className="button button-primary" type="submit">
          Apply filters
        </button>
      </form>

      {filters.unavailable || results.unavailable ? (
        <div className="empty-state" style={{ marginBottom: 75 }}>
          <h2>Marketplace data could not be loaded</h2>
          <p>Please refresh the page in a moment.</p>
        </div>
      ) : categoryIsInvalid || localityIsInvalid ? (
        <div className="empty-state" style={{ marginBottom: 75 }}>
          <h2>That filter is no longer available</h2>
          <p>Choose a current category, county or locality to continue.</p>
          <Link className="button button-secondary" href="/explore">
            Clear filters
          </Link>
        </div>
      ) : results.listings.length > 0 ? (
        <>
          <div className="listing-results-heading">
            <p>
              {hasFilters ? "Matching published items" : "Published items"}
              {selectedCounty ? ` in ${selectedCounty.name}` : ""}
              {selectedLocality ? ` · ${selectedLocality.name}` : ""}
            </p>
            <span>Page {page}</span>
          </div>
          <div className="listing-grid" style={{ paddingBottom: 28 }}>
            {results.listings.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>

          {(page > 1 || results.hasNextPage) && (
            <nav className="pagination" aria-label="Marketplace pages">
              {page > 1 ? (
                <Link
                  className="button button-secondary"
                  href={pageHref(page - 1)}
                >
                  Previous
                </Link>
              ) : (
                <span />
              )}
              {results.hasNextPage && (
                <Link
                  className="button button-primary"
                  href={pageHref(page + 1)}
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </>
      ) : (
        <div className="empty-state" style={{ marginBottom: 75 }}>
          <h2>
            {hasFilters
              ? "No listings match those filters"
              : "No published listings yet"}
          </h2>
          <p>
            {hasFilters
              ? "Try another search or remove a filter to see more items."
              : "The marketplace is ready for its first sellers. Published items will appear here."}
          </p>
          {hasFilters && (
            <Link className="button button-secondary" href="/explore">
              Clear filters
            </Link>
          )}
        </div>
      )}
    </main>
  );
}
