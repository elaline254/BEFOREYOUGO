import Link from "next/link";
import type { PublicListing } from "@/lib/marketplace/queries";
import { getCategoryPresentation } from "@/lib/constants";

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

export function ListingCard({ listing }: { listing: PublicListing }) {
  const presentation = getCategoryPresentation(listing.categorySlug);
  const location = [listing.localityName, listing.approximateArea, listing.countyName]
    .filter(Boolean)
    .join(" · ");

  return (
    <article className="listing-card">
      <Link
        className="listing-card-link"
        href={`/listings/${listing.id}`}
        aria-label={`View ${listing.title}, ${formatKes(listing.priceKes)}`}
      >
        <div className="listing-card-visual">
          {listing.images[0] ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={listing.images[0].url}
              alt={listing.title}
              loading="lazy"
            />
          ) : (
            <span className="listing-card-placeholder" aria-hidden="true">
              {presentation.icon}
            </span>
          )}
          <span
            className={
              listing.status === "reserved"
                ? "listing-status reserved"
                : "listing-status available"
            }
          >
            {listing.status === "reserved" ? "Reserved" : "Available"}
          </span>
          {listing.images.length > 1 && (
            <span className="listing-image-count">
              {listing.images.length} photos
            </span>
          )}
        </div>

        <div className="listing-card-body">
          <span className="listing-category">{listing.categoryName}</span>
          <h3>{listing.title}</h3>
          <p className="listing-price">{formatKes(listing.priceKes)}</p>
          <p className="listing-condition">{formatCondition(listing.condition)}</p>
          <p className="listing-location">{location}</p>
        </div>
      </Link>
    </article>
  );
}
