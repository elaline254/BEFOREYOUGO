import type { DemoListing } from "@/lib/data/demo-listings";

export function ListingCard({ listing }: { listing: DemoListing }) {
  return (
    <article className="demo-listing">
      <div className="demo-art" aria-hidden="true">{listing.icon}</div>
      <div className="demo-body">
        <span className="demo-pill">Sample preview</span>
        <h3>{listing.title}</h3>
        <p className="demo-price">KSh {listing.price.toLocaleString("en-KE")}</p>
        <p className="demo-meta">{listing.condition} · {listing.category} · {listing.county}</p>
      </div>
    </article>
  );
}
