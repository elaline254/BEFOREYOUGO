import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { ListingEditor } from "@/components/listing-editor";
import { getMarketplaceFilters } from "@/lib/marketplace/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Edit listing draft" };

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type DraftRow = {
  id: string;
  title: string;
  description: string;
  price_kes: number | string;
  condition: string;
  category_id: number;
  item_county_id: number;
  item_locality_id: string | null;
  status: string;
};

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!UUID_PATTERN.test(id)) notFound();

  const supabase = await createSupabaseServerClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = typeof claimsData?.claims?.sub === "string" ? claimsData.claims.sub : null;

  if (!userId) {
    redirect(`/account?mode=login&next=${encodeURIComponent(`/sell/${id}/edit`)}`);
  }

  const [filters, listingResult, imageResult] = await Promise.all([
    getMarketplaceFilters(supabase),
    supabase
      .from("listings")
      .select("id, title, description, price_kes, condition, category_id, item_county_id, item_locality_id, status")
      .eq("id", id)
      .eq("seller_id", userId)
      .maybeSingle(),
    supabase
      .from("listing_images")
      .select("storage_path, sort_order")
      .eq("listing_id", id)
      .order("sort_order", { ascending: true }),
  ]);

  const listing = listingResult.data as DraftRow | null;
  if (listingResult.error || !listing || listing.status !== "draft") {
    redirect("/sell");
  }

  const imageRows = imageResult.data ?? [];
  const paths = imageRows.map((image) => image.storage_path);
  const { data: signedImages } = paths.length
    ? await supabase.storage.from("listing-images").createSignedUrls(paths, 15 * 60)
    : { data: [] };

  const signedByPath = new Map(
    (signedImages ?? []).flatMap((image) =>
      image.path && image.signedUrl ? [[image.path, image.signedUrl] as const] : []
    )
  );

  const initialImages = imageRows.flatMap((image) => {
    const url = signedByPath.get(image.storage_path);
    return url
      ? [{ storagePath: image.storage_path, url, sortOrder: image.sort_order }]
      : [];
  });

  return (
    <main className="container seller-page">
      <section className="page-hero seller-page-hero">
        <span className="eyebrow"><span className="eyebrow-dot" /> Continue your draft</span>
        <h1>Edit listing</h1>
        <p>Make your changes, arrange your photos, preview the buyer view and publish when ready.</p>
      </section>
      {filters.unavailable ? (
        <div className="empty-state">
          <h2>Listing options are unavailable</h2>
          <p>Refresh this page when category and county information has loaded.</p>
        </div>
      ) : (
        <ListingEditor
          initialListing={{
            id: listing.id,
            title: listing.title,
            description: listing.description,
            priceKes: Number(listing.price_kes),
            condition: listing.condition,
            categoryId: listing.category_id,
            countyId: listing.item_county_id,
            localityId: listing.item_locality_id,
          }}
          initialImages={initialImages}
          categories={filters.categories}
          counties={filters.counties}
          localities={filters.localities}
        />
      )}
    </main>
  );
}
