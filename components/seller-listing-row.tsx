"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SellerListingActions } from "@/components/seller-listing-actions";
import {
  getClientTimeSnapshot,
  getServerTimeSnapshot,
  subscribeToClientClock,
} from "@/lib/time/client-clock";

type ListingStatus =
  | "draft"
  | "available"
  | "reserved"
  | "sold"
  | "hidden"
  | "archived";

export type SellerListing = {
  id: string;
  title: string;
  price_kes: number | string;
  status: ListingStatus;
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

function getStatusLabel(status: ListingStatus, expired: boolean) {
  if (expired && (status === "available" || status === "reserved")) {
    return "Expired";
  }

  const labels: Record<ListingStatus, string> = {
    draft: "Draft",
    available: "Available",
    reserved: "Reserved",
    sold: "Sold",
    hidden: "Hidden",
    archived: "Archived",
  };

  return labels[status];
}

export function SellerListingRow({
  listing,
  categoryName,
  countyName,
}: {
  listing: SellerListing;
  categoryName: string;
  countyName: string;
}) {
  const currentTime = useSyncExternalStore(
    subscribeToClientClock,
    getClientTimeSnapshot,
    getServerTimeSnapshot
  );
  const hasExpiry =
    Boolean(listing.expires_at) &&
    (listing.status === "available" || listing.status === "reserved");
  const expiryTime = listing.expires_at
    ? Date.parse(listing.expires_at)
    : Number.POSITIVE_INFINITY;
  const isCheckingExpiry = hasExpiry && currentTime === 0;
  const isExpired =
    hasExpiry && currentTime > 0 && expiryTime <= currentTime;
  const statusLabel = isCheckingExpiry
    ? "Checking"
    : getStatusLabel(listing.status, isExpired);

  return (
    <article className="seller-listing-row">
      <div className="seller-listing-main">
        <div className="seller-listing-meta">
          <span
            className={`seller-status ${isExpired ? "expired" : listing.status}`}
          >
            {statusLabel}
          </span>
          <span>{categoryName}</span>
        </div>
        <h2>{listing.title}</h2>
        <p className="seller-listing-price">{formatKes(listing.price_kes)}</p>
        <p className="seller-listing-location">
          {countyName} · Created{" "}
          {new Date(listing.created_at).toLocaleDateString("en-KE", {
            dateStyle: "medium",
          })}
        </p>
        {isExpired ? (
          <p className="seller-expiry-copy">
            This listing is no longer shown to buyers. Confirm it again for
            another 14 days when the item is still available.
          </p>
        ) : listing.expires_at &&
          (listing.status === "available" || listing.status === "reserved") ? (
          <p className="seller-expiry-copy">
            Expires{" "}
            {new Date(listing.expires_at).toLocaleDateString("en-KE", {
              dateStyle: "medium",
            })}
          </p>
        ) : null}
      </div>

      <div className="seller-listing-controls">
        {listing.status === "draft" ? (
          <Link
            className="button button-primary"
            href={`/sell/${listing.id}/edit`}
          >
            Continue draft
          </Link>
        ) : (
          <>
            {(listing.status === "available" ||
              listing.status === "reserved") &&
              !isExpired &&
              !isCheckingExpiry && (
                <Link
                  className="button button-secondary"
                  href={`/listings/${listing.id}`}
                >
                  View listing
                </Link>
              )}
            {!isCheckingExpiry && (
              <SellerListingActions
                listingId={listing.id}
                status={listing.status}
                expired={isExpired}
              />
            )}
          </>
        )}
      </div>
    </article>
  );
}
