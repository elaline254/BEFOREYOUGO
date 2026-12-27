import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { ListingEditor } from "@/components/listing-editor";
import { getMarketplaceFilters } from "@/lib/marketplace/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Post an item" };

export default async function NewListingPage() {
  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = typeof claimsData?.claims?.sub === "string" ? claimsData.claims.sub : null;

  if (!userId) {
    redirect("/account?mode=login&next=%2Fsell%2Fnew");
  }

  const [filters, profileResult] = await Promise.all([
    getMarketplaceFilters(supabase),
    supabase.from("profiles").select("county_id").eq("id", userId).maybeSingle(),
  ]);

  return (
    <main className="container seller-page">
      <section className="page-hero seller-page-hero">
        <span className="eyebrow"><span className="eyebrow-dot" /> Create a listing</span>
        <h1>Post an item</h1>
        <p>Tell buyers what you are selling and where the item is located. You can save a draft before publishing.</p>
      </section>
      {filters.unavailable ? (
        <div className="empty-state">
          <h2>Listing options are unavailable</h2>
          <p>Refresh this page when category and county information has loaded.</p>
        </div>
      ) : filters.categories.length === 0 || filters.counties.length === 0 ? (
        <div className="empty-state">
          <h2>Listings are temporarily unavailable</h2>
          <p>There are no active categories or counties to choose from yet.</p>
        </div>
      ) : (
        <ListingEditor
          initialListing={{ countyId: profileResult.data?.county_id ?? 45 }}
          initialImages={[]}
          categories={filters.categories}
          counties={filters.counties}
          localities={filters.localities}
        />
      )}
    </main>
  );
}
