"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  changeSellerListingStatus,
  reconfirmSellerListing,
  restoreArchivedListing,
} from "@/app/sell/actions";

type ListingStatus = "available" | "reserved" | "sold" | "archived" | "hidden" | "draft";

export function SellerListingActions({
  listingId,
  status,
  expired,
}: {
  listingId: string;
  status: ListingStatus;
  expired: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(action: "available" | "reserved" | "sold" | "archived" | "reconfirm" | "restore") {
    if (busy) return;
    setBusy(true);
    setError("");

    const result =
      action === "reconfirm"
        ? await reconfirmSellerListing(listingId)
        : action === "restore"
          ? await restoreArchivedListing(listingId)
          : await changeSellerListingStatus(listingId, action);

    if (!result.ok) {
      setError(result.error ?? "That action could not be completed.");
      setBusy(false);
      return;
    }

    router.refresh();
    setBusy(false);
  }

  return (
    <div className="seller-actions">
      {expired && (status === "available" || status === "reserved") ? (
        <button className="button button-primary" type="button" disabled={busy} onClick={() => run("reconfirm")}>
          {busy ? "Updating…" : "Confirm for 14 more days"}
        </button>
      ) : status === "available" ? (
        <>
          <button className="button button-secondary" type="button" disabled={busy} onClick={() => run("reserved")}>Mark reserved</button>
          <button className="button button-primary" type="button" disabled={busy} onClick={() => run("sold")}>Mark sold</button>
          <button className="seller-text-button" type="button" disabled={busy} onClick={() => run("archived")}>Archive</button>
        </>
      ) : status === "reserved" ? (
        <>
          <button className="button button-secondary" type="button" disabled={busy} onClick={() => run("available")}>Mark available</button>
          <button className="button button-primary" type="button" disabled={busy} onClick={() => run("sold")}>Mark sold</button>
          <button className="seller-text-button" type="button" disabled={busy} onClick={() => run("archived")}>Archive</button>
        </>
      ) : status === "sold" ? (
        <button className="seller-text-button" type="button" disabled={busy} onClick={() => run("archived")}>Archive listing</button>
      ) : status === "archived" ? (
        <>
          <button className="button button-primary" type="button" disabled={busy} onClick={() => run("restore")}>
            {busy ? "Restoring…" : "Restore to drafts"}
          </button>
          <p className="seller-expiry-copy">
            Restore this item to your drafts to edit its details or publish it again.
          </p>
        </>
      ) : null}
      {error && <p className="auth-error seller-action-error" role="alert">{error}</p>}
    </div>
  );
}
