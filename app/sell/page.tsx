import Link from "next/link";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { SellerListingActions } from "@/components/seller-listing-actions";
import { getMarketplaceFilters } from "@/lib/marketplace/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My listings" };

type SellerListing = {
  id: string;
  title: string;
  price_kes: number | string;
  status: "draft" | "available" | "reserved" | "sold" | "hidden" | "archived";
  created_at: string;
  published_at: string | null;
  expires_at: string | null;
  item_county_id: number;
  category_id: number;
};

function formatKes(value: number | string): string {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

function getStatusLabel(status: SellerListing["status"], expired: boolean) {
  if (expired && (status === "available" || status === "reserved")) return "Expired";
  const labels: Record<SellerListing["status"], string> = {
    draft: "Draft",
    available: "Available",
    reserved: "Reserved",
    sold: "Sold",
    hidden: "Hidden",
    archived: "Archived",
  };
  return labels[status];
}

export default async function SellDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ published?: string; draft?: string }>;
}) {
  const params = await searchParams;
  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = typeof claimsData?.claims?.sub === "string" ? claimsData.claims.sub : null;

  if (!userId) {
    redirect("/account?mode=login&next=%2Fsell");
  }

  const [filters, listingsResult] = await Promise.all([
    getMarketplaceFilters(supabase),
    supabase
      .from("listings")
      .select("id, title, price_kes, status, created_at, published_at, expires_at, item_county_id, category_id")
      .eq("seller_id", userId)
      .order("created_at", { ascending: false }),
  ]);

  const listings = (listingsResult.data ?? []) as SellerListing[];
  const now = Date.now();

  return (
    <main className="container seller-page">
      <section className="page-hero seller-page-hero">
        <span className="eyebrow"><span className="eyebrow-dot" /> Seller workspace</span>
        <h1>My listings</h1>
        <p>Create drafts, publish items and keep your listings up to date. Each item has its own county and optional town.</p>
        <div className="seller-page-cta">
          <Link className="button button-primary" href="/sell/new">Post a new item</Link>
          <Link className="button button-secondary" href="/explore">Browse marketplace</Link>
        </div>
      </section>

      {params.published === "1" && (
        <p className="auth-success" role="status">Your listing has been published and is now visible in the marketplace.</p>
      )}
      {params.draft === "saved" && (
        <p className="auth-success" role="status">Your draft has been saved. You can continue editing it below.</p>
      )}
      {listingsResult.error ? (
        <div className="empty-state seller-empty-state">
          <h2>Your listings could not be loaded</h2>
          <p>Refresh the page. Your items have not been changed.</p>
        </div>
      ) : listings.length === 0 ? (
        <div className="empty-state seller-empty-state">
          <h2>Your first listing starts here</h2>
          <p>Save an item as a draft, add photos, preview it and publish when it is ready.</p>
          <Link className="button button-primary" href="/sell/new">Create your first listing</Link>
        </div>
      ) : (
        <section className="seller-listing-list" aria-label="Your listings">
          {listings.map((listing) => {
            const expired = Boolean(
              listing.expires_at &&
              new Date(listing.expires_at).getTime() <= now &&
              (listing.status === "available" || listing.status === "reserved")
            );
            const category = filters.categories.find((item) => item.id === listing.category_id);
            const county = filters.counties.find((item) => item.id === listing.item_county_id);
            const statusLabel = getStatusLabel(listing.status, expired);

            return (
              <article className="seller-listing-row" key={listing.id}>
                <div className="seller-listing-main">
                  <div className="seller-listing-meta">
                    <span className={`seller-status ${expired ? "expired" : listing.status}`}>{statusLabel}</span>
                    <span>{category?.name ?? "Marketplace item"}</span>
                  </div>
                  <h2>{listing.title}</h2>
                  <p className="seller-listing-price">{formatKes(listing.price_kes)}</p>
                  <p className="seller-listing-location">{county?.name ?? "Kenya"} · Created {new Date(listing.created_at).toLocaleDateString("en-KE", { dateStyle: "medium" })}</p>
                  {expired ? (
                    <p className="seller-expiry-copy">This listing is no longer shown to buyers. Confirm it again for another 14 days when the item is still available.</p>
                  ) : listing.expires_at && (listing.status === "available" || listing.status === "reserved") ? (
                    <p className="seller-expiry-copy">Expires {new Date(listing.expires_at).toLocaleDateString("en-KE", { dateStyle: "medium" })}</p>
                  ) : null}
                </div>
                <div className="seller-listing-controls">
                  {listing.status === "draft" ? (
                    <Link className="button button-primary" href={`/sell/${listing.id}/edit`}>Continue draft</Link>
                  ) : (
                    <>
                      {(listing.status === "available" || listing.status === "reserved") && !expired && (
                        <Link className="button button-secondary" href={`/listings/${listing.id}`}>View listing</Link>
                      )}
                      <SellerListingActions listingId={listing.id} status={listing.status} expired={expired} />
                    </>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </main>
  );
}
