import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublicListingById } from "@/lib/marketplace/queries";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Listing details",
};

function formatKes(value: number): string {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCondition(value: string): string {
  const labels: Record<string, string> = {
    like_new: "Like New",
    good: "Good",
    fair: "Fair",
    needs_repair: "Needs Repair",
  };

  return labels[value] ?? value;
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      id
    )
  ) {
    notFound();
  }

  const supabase = await createSupabaseServerClient();
  const listing = await getPublicListingById(supabase, id);

  if (!listing) {
    notFound();
  }

  const location = [
    listing.localityName,
    listing.approximateArea,
    listing.countyName,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <main className="container listing-detail-page">
      <Link className="listing-back-link" href="/explore">
        ← Back to marketplace
      </Link>

      <div className="listing-detail-grid">
        <section className="listing-detail-gallery" aria-label="Item photos">
          {listing.images.length > 0 ? (
            listing.images.map((image, index) => (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                className={index === 0 ? "listing-detail-image primary" : "listing-detail-image"}
                key={image.storagePath}
                src={image.url}
                alt={`${listing.title}, photo ${index + 1}`}
              />
            ))
          ) : (
            <div className="listing-detail-no-image" aria-label="No photos available">
              <span aria-hidden="true">📦</span>
              <p>No photos available</p>
            </div>
          )}
        </section>

        <aside className="listing-detail-summary">
          <div className="listing-detail-topline">
            <span className="listing-category">{listing.categoryName}</span>
            <span
              className={
                listing.status === "reserved"
                  ? "listing-status reserved"
                  : "listing-status available"
              }
            >
              {listing.status === "reserved" ? "Reserved" : "Available"}
            </span>
          </div>

          <h1>{listing.title}</h1>
          <p className="listing-detail-price">{formatKes(listing.priceKes)}</p>

          <dl className="listing-detail-facts">
            <div>
              <dt>Condition</dt>
              <dd>{formatCondition(listing.condition)}</dd>
            </div>
            <div>
              <dt>Item location</dt>
              <dd>{location || listing.countyName}</dd>
            </div>
            <div>
              <dt>Seller</dt>
              <dd>{listing.sellerName}</dd>
            </div>
          </dl>

          <section className="listing-description">
            <h2>About this item</h2>
            <p>{listing.description}</p>
          </section>

          <div className="notice listing-safety-note">
            <span aria-hidden="true">ⓘ</span>
            <span>
              Inspect the item before paying. Arrange collection safely and
              never share one-time verification codes. Exact pickup details
              should be shared privately after you and the seller agree.
            </span>
          </div>

          <p className="listing-contact-status">
            In-app seller messaging is being built and is not available yet.
          </p>
        </aside>
      </div>
    </main>
  );
}
