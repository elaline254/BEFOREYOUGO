"use client";

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import {
  publishDraftListing,
  saveDraftImageOrder,
  saveListingDraft,
} from "@/app/sell/actions";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Option = { id: number; name: string };
type LocalityOption = { id: string; county_id: number; name: string };
type CategoryOption = { id: number; name: string };

type InitialListing = {
  id?: string;
  title?: string;
  description?: string;
  priceKes?: number;
  condition?: string;
  categoryId?: number;
  countyId?: number;
  localityId?: string | null;
};

type InitialImage = {
  storagePath: string;
  url: string;
  sortOrder: number;
};

type EditorPhoto = {
  key: string;
  storagePath: string | null;
  previewUrl: string;
  file: File | null;
};

const PHOTO_LIMIT = 6;
const PHOTO_SIZE_LIMIT = 6 * 1024 * 1024;
const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function formatKes(value: number): string {
  return new Intl.NumberFormat("en-KE", {
    style: "currency",
    currency: "KES",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function ListingEditor({
  initialListing,
  initialImages,
  categories,
  counties,
  localities,
}: {
  initialListing: InitialListing;
  initialImages: InitialImage[];
  categories: CategoryOption[];
  counties: Option[];
  localities: LocalityOption[];
}) {
  const router = useRouter();
  const [listingId, setListingId] = useState(initialListing.id ?? null);
  const [title, setTitle] = useState(initialListing.title ?? "");
  const [description, setDescription] = useState(initialListing.description ?? "");
  const [priceKes, setPriceKes] = useState(
    initialListing.priceKes === undefined ? "" : String(initialListing.priceKes)
  );
  const [condition, setCondition] = useState(initialListing.condition ?? "good");
  const [categoryId, setCategoryId] = useState(
    initialListing.categoryId ? String(initialListing.categoryId) : ""
  );
  const [countyId, setCountyId] = useState(
    initialListing.countyId ? String(initialListing.countyId) : ""
  );
  const [localityId, setLocalityId] = useState(initialListing.localityId ?? "");
  const [photos, setPhotos] = useState<EditorPhoto[]>(
    initialImages.map((image) => ({
      key: image.storagePath,
      storagePath: image.storagePath,
      previewUrl: image.url,
      file: null,
    }))
  );
  const photosRef = useRef<EditorPhoto[]>(photos);
  const [busyAction, setBusyAction] = useState<"save" | "publish" | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);

  useEffect(() => {
    return () => {
      photosRef.current.forEach((photo) => {
        if (photo.file) URL.revokeObjectURL(photo.previewUrl);
      });
    };
  }, []);

  const countyNumber = Number(countyId);
  const localitiesForCounty = localities.filter(
    (locality) => locality.county_id === countyNumber
  );
  const selectedCategory = categories.find(
    (category) => category.id === Number(categoryId)
  );
  const selectedCounty = counties.find(
    (county) => county.id === countyNumber
  );
  const selectedLocality = localitiesForCounty.find(
    (locality) => locality.id === localityId
  );
  const originalPaths = initialImages.map((image) => image.storagePath);
  const currentExistingPaths = photos
    .filter((photo) => !photo.file && photo.storagePath)
    .map((photo) => photo.storagePath as string);
  const photosChanged =
    photos.some((photo) => Boolean(photo.file)) ||
    originalPaths.length !== currentExistingPaths.length ||
    originalPaths.some((path, index) => path !== currentExistingPaths[index]);

  function handleAddPhotos(event: ChangeEvent<HTMLInputElement>) {
    const incoming = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    setError("");
    setNotice("");

    if (photos.length + incoming.length > PHOTO_LIMIT) {
      setError("A listing can have up to six photos. Remove a photo before adding another.");
      return;
    }

    const invalid = incoming.find(
      (file) => !MIME_EXTENSIONS[file.type] || file.size > PHOTO_SIZE_LIMIT
    );
    if (invalid) {
      setError(
        !MIME_EXTENSIONS[invalid.type]
          ? "Use JPEG, PNG or WebP images only."
          : "Each photo must be 6 MiB or smaller."
      );
      return;
    }

    const additions = incoming.map((file) => ({
      key: crypto.randomUUID(),
      storagePath: null,
      previewUrl: URL.createObjectURL(file),
      file,
    }));

    setPhotos((current) => [...current, ...additions]);
  }

  function movePhoto(index: number, direction: -1 | 1) {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= photos.length) return;
    setPhotos((current) => {
      const copy = [...current];
      [copy[index], copy[nextIndex]] = [copy[nextIndex], copy[index]];
      return copy;
    });
  }

  function removePhoto(index: number) {
    const photo = photos[index];
    if (photo?.file) URL.revokeObjectURL(photo.previewUrl);
    setPhotos((current) => current.filter((_, currentIndex) => currentIndex !== index));
  }

  async function save(publish: boolean) {
    if (busyAction) return;
    setError("");
    setNotice("");

    const normalizedTitle = title.trim();
    const normalizedDescription = description.trim();
    const numericPrice = Number(priceKes);
    const numericCategory = Number(categoryId);
    const numericCounty = Number(countyId);

    if (normalizedTitle.length < 4 || normalizedTitle.length > 100) {
      setError("The title must be between 4 and 100 characters.");
      return;
    }
    if (normalizedDescription.length < 10 || normalizedDescription.length > 3000) {
      setError("The description must be between 10 and 3,000 characters.");
      return;
    }
    if (priceKes.trim() === "" || !Number.isSafeInteger(numericPrice) || numericPrice < 0) {
      setError("Enter a whole-number price of zero or more Kenyan shillings.");
      return;
    }
    if (!categories.some((category) => category.id === numericCategory)) {
      setError("Choose a current category.");
      return;
    }
    if (!counties.some((county) => county.id === numericCounty)) {
      setError("Choose the county where the item is located.");
      return;
    }
    if (localityId && !localitiesForCounty.some((locality) => locality.id === localityId)) {
      setError("Choose a town from the selected county, or leave the town blank.");
      return;
    }
    if (publish && photos.length === 0) {
      setError("Add at least one photo before publishing.");
      return;
    }

    setBusyAction(publish ? "publish" : "save");

    try {
      const draftResult = await saveListingDraft({
        listingId,
        title: normalizedTitle,
        description: normalizedDescription,
        priceKes: numericPrice,
        condition,
        categoryId: numericCategory,
        countyId: numericCounty,
        localityId: localityId || null,
      });

      if (!draftResult.ok || !draftResult.listingId) {
        throw new Error(draftResult.error ?? "The draft could not be saved.");
      }

      const savedListingId = draftResult.listingId;
      setListingId(savedListingId);

      const supabase = createSupabaseBrowserClient();
      const uploadedPaths: string[] = [];
      const newPathByKey = new Map<string, string>();
      const photosToUpload = photos.filter((photo) => photo.file);
      let uploadUserId: string | null = null;

      if (photosToUpload.length > 0) {
        const { data: authData, error: authError } = await supabase.auth.getUser();
        if (authError || !authData.user) {
          throw new Error("Your sign-in has expired. Sign in again before uploading photos.");
        }
        uploadUserId = authData.user.id;
      }

      try {
        for (const photo of photosToUpload) {
          if (!photo.file || !uploadUserId) continue;

          const extension = MIME_EXTENSIONS[photo.file.type];
          const storagePath = `${uploadUserId}/${savedListingId}/${crypto.randomUUID()}.${extension}`;

          const { error: uploadError } = await supabase.storage
            .from("listing-images")
            .upload(storagePath, photo.file, {
              contentType: photo.file.type,
              cacheControl: "3600",
              upsert: false,
            });

          if (uploadError) {
            throw new Error("A photo could not be uploaded. Check your connection and try again.");
          }

          uploadedPaths.push(storagePath);
          newPathByKey.set(photo.key, storagePath);
        }
      } catch (uploadFailure) {
        if (uploadedPaths.length > 0) {
          await supabase.storage.from("listing-images").remove(uploadedPaths);
        }
        throw uploadFailure;
      }

      if (photosChanged) {
        const orderedPaths = photos.map(
          (photo) => photo.storagePath ?? newPathByKey.get(photo.key) ?? ""
        );

        if (orderedPaths.some((path) => !path)) {
          if (uploadedPaths.length > 0) {
            await supabase.storage.from("listing-images").remove(uploadedPaths);
          }
          throw new Error("A photo is missing from the upload list. Please try again.");
        }

        const imageResult = await saveDraftImageOrder(savedListingId, orderedPaths);
        if (!imageResult.ok) {
          if (uploadedPaths.length > 0) {
            await supabase.storage.from("listing-images").remove(uploadedPaths);
          }
          throw new Error(imageResult.error ?? "The photo list could not be saved.");
        }

        if (imageResult.removedPaths && imageResult.removedPaths.length > 0) {
          const { error: removeError } = await supabase.storage
            .from("listing-images")
            .remove(imageResult.removedPaths);

          if (removeError) {
            setNotice("Your draft is saved. A removed photo could not be fully cleared from storage.");
          }
        }
      }

      if (publish) {
        const publishResult = await publishDraftListing(savedListingId);
        if (!publishResult.ok) {
          throw new Error(publishResult.error ?? "The listing could not be published.");
        }
        router.push("/sell?published=1");
        router.refresh();
        return;
      }

      router.push("/sell?draft=saved");
      router.refresh();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Something went wrong while saving this listing."
      );
    } finally {
      setBusyAction(null);
    }
  }

  return (
    <div className="sell-editor-layout">
      <form
        className="sell-editor-card"
        onSubmit={(event) => {
          event.preventDefault();
          void save(false);
        }}
      >
        <div className="sell-editor-heading">
          <div>
            <span className="eyebrow">Seller workspace</span>
            <h2>{listingId ? "Edit your draft" : "Item details"}</h2>
            <p>Describe the item clearly. Your profile county does not change the location of this item.</p>
          </div>
          <span className="draft-label">Draft</span>
        </div>

        <div className="sell-form-grid">
          <label className="sell-field sell-field-full" htmlFor="listing-title">
            Item title
            <input
              id="listing-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              minLength={4}
              maxLength={100}
              required
              placeholder="e.g. Samsung 32-inch smart TV"
            />
            <small>Use a clear title (4–100 characters).</small>
          </label>

          <label className="sell-field" htmlFor="listing-category">
            Category
            <select id="listing-category" value={categoryId} onChange={(event) => setCategoryId(event.target.value)} required>
              <option value="">Choose a category</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
          </label>

          <label className="sell-field" htmlFor="listing-price">
            Price (KES)
            <input
              id="listing-price"
              type="number"
              min="0"
              step="1"
              inputMode="numeric"
              value={priceKes}
              onChange={(event) => setPriceKes(event.target.value)}
              required
              placeholder="e.g. 8500"
            />
          </label>

          <label className="sell-field" htmlFor="listing-condition">
            Condition
            <select id="listing-condition" value={condition} onChange={(event) => setCondition(event.target.value)} required>
              <option value="like_new">Like New</option>
              <option value="good">Good</option>
              <option value="fair">Fair</option>
              <option value="needs_repair">Needs Repair</option>
            </select>
          </label>

          <label className="sell-field" htmlFor="listing-county">
            Item county
            <select
              id="listing-county"
              value={countyId}
              onChange={(event) => {
                setCountyId(event.target.value);
                setLocalityId("");
              }}
              required
            >
              <option value="">Choose item county</option>
              {counties.map((county) => (
                <option key={county.id} value={county.id}>{county.name}</option>
              ))}
            </select>
          </label>

          <label className="sell-field sell-field-full" htmlFor="listing-locality">
            Town or locality <span className="optional-label">Optional</span>
            <select
              id="listing-locality"
              value={localityId}
              onChange={(event) => setLocalityId(event.target.value)}
              disabled={!countyId || localitiesForCounty.length === 0}
            >
              <option value="">
                {localitiesForCounty.length ? "Choose a town (optional)" : "No town options yet — county is enough"}
              </option>
              {localitiesForCounty.map((locality) => (
                <option key={locality.id} value={locality.id}>{locality.name}</option>
              ))}
            </select>
            <small>Only your item&apos;s county and selected town are shown publicly. Do not enter an exact pickup address.</small>
          </label>

          <label className="sell-field sell-field-full" htmlFor="listing-description">
            Description
            <textarea
              id="listing-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              minLength={10}
              maxLength={3000}
              rows={6}
              required
              placeholder="Describe the item, its age, included accessories and any defects or repairs."
            />
            <small>{description.trim().length}/3,000 characters. Clearly disclose defects (minimum 10 characters).</small>
          </label>
        </div>

        <section className="photo-editor-section">
          <div className="photo-editor-heading">
            <div>
              <h3>Item photos</h3>
              <p>Add up to six clear photos. The first photo is the main listing image.</p>
            </div>
            <span>{photos.length}/{PHOTO_LIMIT}</span>
          </div>

          {photos.length > 0 && (
            <div className="photo-editor-grid">
              {photos.map((photo, index) => (
                <article className="photo-editor-item" key={photo.key}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo.previewUrl} alt={`Listing photo ${index + 1}`} />
                  {index === 0 && <span className="photo-main-label">Main photo</span>}
                  <div className="photo-editor-controls">
                    <button type="button" aria-label={`Move photo ${index + 1} earlier`} disabled={index === 0 || Boolean(busyAction)} onClick={() => movePhoto(index, -1)}>←</button>
                    <button type="button" aria-label={`Move photo ${index + 1} later`} disabled={index === photos.length - 1 || Boolean(busyAction)} onClick={() => movePhoto(index, 1)}>→</button>
                    <button type="button" aria-label={`Remove photo ${index + 1}`} disabled={Boolean(busyAction)} onClick={() => removePhoto(index)}>Remove</button>
                  </div>
                </article>
              ))}
            </div>
          )}

          <label className={photos.length >= PHOTO_LIMIT ? "photo-upload disabled" : "photo-upload"}>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={photos.length >= PHOTO_LIMIT || Boolean(busyAction)}
              onChange={handleAddPhotos}
            />
            <span aria-hidden="true">＋</span>
            <strong>{photos.length ? "Add more photos" : "Choose item photos"}</strong>
            <small>JPEG, PNG or WebP · 6 MiB maximum per photo</small>
          </label>
        </section>

        {error && <p className="auth-error" role="alert">{error}</p>}
        {notice && <p className="auth-success" role="status">{notice}</p>}

        <div className="sell-editor-actions">
          <button className="button button-secondary" type="button" disabled={Boolean(busyAction)} onClick={() => setShowPreview((value) => !value)}>
            {showPreview ? "Hide preview" : "Preview"}
          </button>
          <button className="button button-secondary" type="button" disabled={Boolean(busyAction)} onClick={() => save(false)}>
            {busyAction === "save" ? "Saving…" : "Save draft"}
          </button>
          <button className="button button-primary" type="button" disabled={Boolean(busyAction)} onClick={() => save(true)}>
            {busyAction === "publish" ? "Publishing…" : "Publish listing"}
          </button>
        </div>
        <p className="sell-expiry-note">Published listings stay active for 14 days. You can confirm them again before they expire.</p>
      </form>

      {showPreview && (
        <aside className="sell-preview-card">
          <span className="eyebrow">Buyer preview</span>
          <h2>{title.trim() || "Your item title"}</h2>
          <p className="sell-preview-price">{priceKes === "" ? "Price not set" : formatKes(Number(priceKes))}</p>
          <p className="sell-preview-meta">
            {[selectedCategory?.name, selectedLocality?.name, selectedCounty?.name].filter(Boolean).join(" · ") || "Category and item location"}
          </p>
          <p className="sell-preview-meta">
            {condition === "like_new" ? "Like New" : condition === "needs_repair" ? "Needs Repair" : condition === "fair" ? "Fair" : "Good"}
          </p>
          {photos.length > 0 && (
            <div className="sell-preview-photos">
              {photos.map((photo, index) => (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img key={photo.key} src={photo.previewUrl} alt={`Preview photo ${index + 1}`} />
              ))}
            </div>
          )}
          <h3>About this item</h3>
          <p className="sell-preview-description">{description.trim() || "Your item description will appear here."}</p>
          <p className="sell-preview-footnote">Your exact pickup details and contact information are not displayed here.</p>
        </aside>
      )}
    </div>
  );
}
