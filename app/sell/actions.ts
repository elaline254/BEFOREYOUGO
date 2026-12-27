"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";

export type ListingDraftInput = {
  listingId?: string | null;
  title: string;
  description: string;
  priceKes: string | number;
  condition: string;
  categoryId: string | number;
  countyId: string | number;
  localityId?: string | null;
};

export type SellerActionResult = {
  ok: boolean;
  listingId?: string;
  removedPaths?: string[];
  error?: string;
};

const VALID_CONDITIONS = new Set([
  "like_new",
  "good",
  "fair",
  "needs_repair",
]);

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function getCurrentUserId(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>
): Promise<string | null> {
  const { data, error } = await supabase.auth.getClaims();
  if (error) return null;
  const subject = data?.claims?.sub;
  return typeof subject === "string" ? subject : null;
}

function validateListingInput(input: ListingDraftInput) {
  if (!input || typeof input !== "object") {
    return { error: "Enter the item details before saving." };
  }

  const title = typeof input.title === "string" ? input.title.trim() : "";
  const description =
    typeof input.description === "string" ? input.description.trim() : "";
  const rawPrice =
    typeof input.priceKes === "string" ? input.priceKes.trim() : input.priceKes;
  const priceKes = Number(rawPrice);
  const categoryId = Number(input.categoryId);
  const countyId = Number(input.countyId);
  const localityId =
    typeof input.localityId === "string" ? input.localityId.trim() || null : null;

  if (title.length < 4 || title.length > 100) {
    return { error: "The title must be between 4 and 100 characters." };
  }
  if (description.length < 10 || description.length > 3000) {
    return { error: "The description must be between 10 and 3,000 characters." };
  }
  if (
    rawPrice === "" ||
    !Number.isSafeInteger(priceKes) ||
    priceKes < 0
  ) {
    return { error: "Enter a whole-number price of zero or more Kenyan shillings." };
  }
  if (!Number.isInteger(categoryId) || categoryId <= 0) {
    return { error: "Choose a valid category." };
  }
  if (!Number.isInteger(countyId) || countyId <= 0) {
    return { error: "Choose the county where the item is located." };
  }
  if (!VALID_CONDITIONS.has(input.condition)) {
    return { error: "Choose a valid item condition." };
  }
  if (input.localityId != null && typeof input.localityId !== "string") {
    return { error: "Choose a valid town or locality." };
  }
  if (localityId && !UUID_PATTERN.test(localityId)) {
    return { error: "Choose a valid town or locality." };
  }
  if (
    input.listingId != null &&
    input.listingId !== "" &&
    (typeof input.listingId !== "string" || !UUID_PATTERN.test(input.listingId))
  ) {
    return { error: "This draft could not be identified. Return to your listings and try again." };
  }

  return {
    value: {
      title,
      description,
      price_kes: priceKes,
      condition: input.condition,
      category_id: categoryId,
      item_county_id: countyId,
      item_locality_id: localityId,
    },
  };
}

export async function saveListingDraft(
  input: ListingDraftInput
): Promise<SellerActionResult> {
  const validation = validateListingInput(input);
  if ("error" in validation) return { ok: false, error: validation.error };

  const supabase = await createSupabaseServerClient();
  const userId = await getCurrentUserId(supabase);
  if (!userId) {
    return { ok: false, error: "Your session has expired. Sign in again to continue." };
  }

  const { data: category, error: categoryError } = await supabase
    .from("categories")
    .select("id")
    .eq("id", validation.value.category_id)
    .eq("is_active", true)
    .maybeSingle();

  if (categoryError || !category) {
    return { ok: false, error: "That category is no longer available. Choose another category." };
  }

  const { data: county, error: countyError } = await supabase
    .from("counties")
    .select("id")
    .eq("id", validation.value.item_county_id)
    .maybeSingle();

  if (countyError || !county) {
    return { ok: false, error: "Choose a valid item county." };
  }

  if (validation.value.item_locality_id) {
    const { data: locality, error: localityError } = await supabase
      .from("localities")
      .select("id")
      .eq("id", validation.value.item_locality_id)
      .eq("county_id", validation.value.item_county_id)
      .maybeSingle();

    if (localityError || !locality) {
      return {
        ok: false,
        error: "That town does not belong to the selected county. Choose it again or leave the town blank.",
      };
    }
  }

  if (input.listingId) {
    const { data, error } = await supabase
      .from("listings")
      .update(validation.value)
      .eq("id", input.listingId)
      .eq("seller_id", userId)
      .eq("status", "draft")
      .select("id")
      .maybeSingle();

    if (error || !data) {
      return {
        ok: false,
        error: "This draft could not be saved. It may no longer be editable; refresh your listings and try again.",
      };
    }

    return { ok: true, listingId: data.id };
  }

  const { data, error } = await supabase
    .from("listings")
    .insert({
      ...validation.value,
      seller_id: userId,
      status: "draft",
    })
    .select("id")
    .single();

  if (error || !data) {
    return {
      ok: false,
      error: "We couldn't create this draft. Check your connection and try again.",
    };
  }

  return { ok: true, listingId: data.id };
}

export async function saveDraftImageOrder(
  listingId: string,
  orderedPaths: string[]
): Promise<SellerActionResult> {
  if (!UUID_PATTERN.test(listingId)) {
    return { ok: false, error: "This draft could not be identified." };
  }
  if (!Array.isArray(orderedPaths) || orderedPaths.length > 6) {
    return { ok: false, error: "A listing can have up to six photos." };
  }
  if (
    new Set(orderedPaths).size !== orderedPaths.length ||
    orderedPaths.some((path) => {
      if (typeof path !== "string" || path.length > 1024) return true;
      const parts = path.split("/");
      return (
        parts.length !== 3 ||
        !parts[0] ||
        parts[1] !== listingId ||
        !parts[2] ||
        !/^[a-z0-9-]+\.(jpg|png|webp)$/i.test(parts[2])
      );
    })
  ) {
    return { ok: false, error: "One or more photo paths are invalid." };
  }

  const supabase = await createSupabaseServerClient();
  const userId = await getCurrentUserId(supabase);
  if (!userId) {
    return { ok: false, error: "Your session has expired. Sign in again to continue." };
  }

  if (orderedPaths.some((path) => path.split("/")[0] !== userId)) {
    return { ok: false, error: "Those photos do not belong to this seller." };
  }

  const { data: listing, error: listingError } = await supabase
    .from("listings")
    .select("id")
    .eq("id", listingId)
    .eq("seller_id", userId)
    .eq("status", "draft")
    .maybeSingle();

  if (listingError || !listing) {
    return { ok: false, error: "Only your own draft can be updated with photos." };
  }

  const { data: previousRows, error: readError } = await supabase
    .from("listing_images")
    .select("storage_path, sort_order")
    .eq("listing_id", listingId)
    .order("sort_order", { ascending: true });

  if (readError) {
    return { ok: false, error: "We couldn't read the current photo order. Refresh and try again." };
  }

  const previous = (previousRows ?? []) as Array<{
    storage_path: string;
    sort_order: number;
  }>;

  const { error: deleteError } = await supabase
    .from("listing_images")
    .delete()
    .eq("listing_id", listingId);

  if (deleteError) {
    return { ok: false, error: "We couldn't update the photo order. Try again." };
  }

  if (orderedPaths.length > 0) {
    const { error: insertError } = await supabase.from("listing_images").insert(
      orderedPaths.map((storage_path, sort_order) => ({
        listing_id: listingId,
        storage_path,
        sort_order,
      }))
    );

    if (insertError) {
      if (previous.length > 0) {
        await supabase.from("listing_images").insert(
          previous.map((image) => ({
            listing_id: listingId,
            storage_path: image.storage_path,
            sort_order: image.sort_order,
          }))
        );
      }

      return {
        ok: false,
        error: "We couldn't save the new photo order. Your previous photo list has been restored; please try again.",
      };
    }
  }

  const retained = new Set(orderedPaths);
  return {
    ok: true,
    listingId,
    removedPaths: previous
      .map((image) => image.storage_path)
      .filter((path) => !retained.has(path)),
  };
}

export async function publishDraftListing(
  listingId: string
): Promise<SellerActionResult> {
  if (!UUID_PATTERN.test(listingId)) {
    return { ok: false, error: "This draft could not be identified." };
  }

  const supabase = await createSupabaseServerClient();
  const userId = await getCurrentUserId(supabase);
  if (!userId) {
    return { ok: false, error: "Your session has expired. Sign in again to continue." };
  }

  const { data, error } = await supabase.rpc("publish_listing", {
    p_listing_id: listingId,
  });

  if (error || !data) {
    const message = error?.message ?? "";
    return {
      ok: false,
      error: /photo/i.test(message)
        ? "Upload at least one photo before publishing."
        : "We couldn't publish this listing. Refresh and check that it is still your draft, then try again.",
    };
  }

  return { ok: true, listingId };
}

export async function changeSellerListingStatus(
  listingId: string,
  status: "available" | "reserved" | "sold" | "archived"
): Promise<SellerActionResult> {
  if (!UUID_PATTERN.test(listingId)) {
    return { ok: false, error: "This listing could not be identified." };
  }
  if (!["available", "reserved", "sold", "archived"].includes(status)) {
    return { ok: false, error: "That status change is not supported." };
  }

  const supabase = await createSupabaseServerClient();
  const userId = await getCurrentUserId(supabase);
  if (!userId) {
    return { ok: false, error: "Your session has expired. Sign in again." };
  }

  const { data, error } = await supabase.rpc("set_listing_status", {
    p_listing_id: listingId,
    p_status: status,
  });

  if (error || !data) {
    return {
      ok: false,
      error: "That status change is not available for this listing. Refresh and try again.",
    };
  }

  return { ok: true, listingId };
}


export async function restoreArchivedListing(
  listingId: string
): Promise<SellerActionResult> {
  if (!UUID_PATTERN.test(listingId)) {
    return { ok: false, error: "This listing could not be identified." };
  }

  const supabase = await createSupabaseServerClient();
  const userId = await getCurrentUserId(supabase);
  if (!userId) {
    return { ok: false, error: "Your session has expired. Sign in again." };
  }

  const { data, error } = await supabase
    .from("listings")
    .update({
      status: "draft",
      published_at: null,
      expires_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", listingId)
    .eq("seller_id", userId)
    .eq("status", "archived")
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return {
      ok: false,
      error: "We couldn't restore this archived item to your drafts. Refresh and try again.",
    };
  }

  return { ok: true, listingId: data.id };
}

export async function reconfirmSellerListing(
  listingId: string
): Promise<SellerActionResult> {
  if (!UUID_PATTERN.test(listingId)) {
    return { ok: false, error: "This listing could not be identified." };
  }

  const supabase = await createSupabaseServerClient();
  const userId = await getCurrentUserId(supabase);
  if (!userId) {
    return { ok: false, error: "Your session has expired. Sign in again." };
  }

  const { data, error } = await supabase.rpc("confirm_listing", {
    p_listing_id: listingId,
  });

  if (error || !data) {
    const message = error?.message ?? "";
    return {
      ok: false,
      error: /photo/i.test(message)
        ? "This listing needs at least one available photo before it can be reconfirmed."
        : "We couldn't reconfirm this listing. It may no longer be eligible; refresh and try again.",
    };
  }

  return { ok: true, listingId };
}
