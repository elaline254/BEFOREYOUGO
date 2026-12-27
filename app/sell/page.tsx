import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import {
  SellerListingRow,
  type SellerListing,
} from "@/components/seller-listing-row";
import { getMarketplaceFilters } from "@/lib/marketplace/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My listings" };

export default async function SellDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ published?: string; draft?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId =
    typeof claimsData?.claims?.sub === "string" ? claimsData.claims.sub : null;

  if (!userId) {
    redirect("/account?mode=login&next=%2Fsell");
  }

  const [filters, listingsResult] = await Promise.all([
    getMarketplaceFilters(supabase),
    supabase
      .from("listings")
      .select(
        "id, title, price_kes, status, created_at, published_at, expires_at, item_county_id, category_id"
      )
      .eq("seller_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  const listings = (listingsResult.data ?? []) as SellerListing[];

  return (
    <main className="container seller-page">
      <section className="page-hero seller-page-hero">
        <span className="eyebrow">
          <span className="eyebrow-dot" /> Seller workspace
        </span>
        <h1>My listings</h1>
        <p>
          Create drafts, publish items and keep your listings up to date. Each
          item has its own county and optional town.
        </p>
        <div className="seller-page-cta">
          <Link className="button button-primary" href="/sell/new">
            Post a new item
          </Link>
          <Link className="button button-secondary" href="/explore">
            Browse marketplace
          </Link>
        </div>
      </section>

      {params.published === "1" && (
        <p className="auth-success" role="status">
          Your listing has been published and is now visible in the marketplace.
        </p>
      )}
      {params.draft === "saved" && (
        <p className="auth-success" role="status">
          Your draft has been saved. You can continue editing it below.
        </p>
      )}

      {listingsResult.error ? (
        <div className="empty-state seller-empty-state">
          <h2>Your listings could not be loaded</h2>
          <p>Refresh the page. Your items have not been changed.</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="empty-state seller-empty-state">
          <h2>Your first listing starts here</h2>
          <p>
            Save an item as a draft, add photos, preview it and publish when it
            is ready.
          </p>
          <Link className="button button-primary" href="/sell/new">
            Create your first listing
          </Link>
        </div>
      ) : (
        <section className="seller-listing-list" aria-label="Your listings">
          {listings.map((listing) => {
            const categoryName =
              filters.categories.find(
                (item) => item.id === listing.category_id
              )?.name ?? "Marketplace item";
            const countyName =
              filters.counties.find(
                (item) => item.id === listing.item_county_id
              )?.name ?? "Kenya";

            return (
              <SellerListingRow
                key={listing.id}
                listing={listing}
                categoryName={categoryName}
                countyName={countyName}
              />
            );
          })}
        </section>
      )}
    </main>
  );
}
