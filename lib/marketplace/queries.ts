import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";

export type CountyOption = {
  id: number;
  name: string;
};

export type LocalityOption = {
  id: string;
  county_id: number;
  name: string;
};

export type CategoryOption = {
  id: number;
  name: string;
  slug: string;
};

export type ListingImage = {
  url: string;
  storagePath: string;
};

export type PublicListing = {
  id: string;
  title: string;
  description: string;
  priceKes: number;
  condition: string;
  status: "available" | "reserved";
  approximateArea: string | null;
  publishedAt: string | null;
  categoryName: string;
  categorySlug: string;
  countyName: string;
  localityName: string | null;
  sellerName: string;
  images: ListingImage[];
};

export type MarketplaceFilters = {
  counties: CountyOption[];
  localities: LocalityOption[];
  categories: CategoryOption[];
  unavailable: boolean;
};

type RawRelation<T> = T | T[] | null;

type RawListing = {
  id: string;
  title: string;
  description: string;
  price_kes: number | string;
  condition: string;
  status: "available" | "reserved";
  approximate_area: string | null;
  published_at: string | null;
  category: RawRelation<{ name: string; slug: string }>;
  county: RawRelation<{ name: string }>;
  locality: RawRelation<{ name: string }>;
  seller: RawRelation<{ display_name: string }>;
  images: Array<{ storage_path: string; sort_order: number }> | null;
};

type SupabaseServerClient = SupabaseClient;

const PUBLIC_LISTING_SELECT = `
  id,
  title,
  description,
  price_kes,
  condition,
  status,
  approximate_area,
  published_at,
  category:categories!listings_category_id_fkey(name, slug),
  county:counties!listings_item_county_id_fkey(name),
  locality:localities!listing_locality_matches_county(name),
  seller:profiles!listings_seller_id_fkey(display_name),
  images:listing_images(storage_path, sort_order)
`;

function firstRelation<T>(relation: RawRelation<T>): T | null {
  if (Array.isArray(relation)) {
    return (relation[0] as T | undefined) ?? null;
  }

  return relation as T | null;
}

export async function getMarketplaceFilters(
  supabase: SupabaseServerClient
): Promise<MarketplaceFilters> {
  const [countiesResult, localitiesResult, categoriesResult] =
    await Promise.all([
      supabase.from("counties").select("id, name").order("id"),
      supabase
        .from("localities")
        .select("id, county_id, name")
        .order("name"),
      supabase
        .from("categories")
        .select("id, name, slug")
        .eq("is_active", true)
        .order("sort_order"),
    ]);

  return {
    counties: (countiesResult.data ?? []) as CountyOption[],
    localities: (localitiesResult.data ?? []) as LocalityOption[],
    categories: (categoriesResult.data ?? []) as CategoryOption[],
    unavailable: Boolean(
      countiesResult.error || localitiesResult.error || categoriesResult.error
    ),
  };
}

async function attachSignedImageUrls(
  supabase: SupabaseServerClient,
  rows: RawListing[]
): Promise<PublicListing[]> {
  const paths = Array.from(
    new Set(
      rows.flatMap((row) =>
        (row.images ?? [])
          .slice()
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((image) => image.storage_path)
      )
    )
  );

  const signedUrlsByPath = new Map<string, string>();

  if (paths.length > 0) {
    const { data } = await supabase.storage
      .from("listing-images")
      .createSignedUrls(paths, 60 * 60);

    for (const item of data ?? []) {
      if (item.path && item.signedUrl) {
        signedUrlsByPath.set(item.path, item.signedUrl);
      }
    }
  }

  return rows.map((row) => {
    const category = firstRelation(row.category);
    const county = firstRelation(row.county);
    const locality = firstRelation(row.locality);
    const seller = firstRelation(row.seller);
    const images = (row.images ?? [])
      .slice()
      .sort((a, b) => a.sort_order - b.sort_order)
      .flatMap((image) => {
        const url = signedUrlsByPath.get(image.storage_path);
        return url ? [{ url, storagePath: image.storage_path }] : [];
      });

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      priceKes: Number(row.price_kes),
      condition: row.condition,
      status: row.status,
      approximateArea: row.approximate_area,
      publishedAt: row.published_at,
      categoryName: category?.name ?? "Marketplace item",
      categorySlug: category?.slug ?? "",
      countyName: county?.name ?? "Kenya",
      localityName: locality?.name ?? null,
      sellerName: seller?.display_name ?? "BEFOREYOUGO seller",
      images,
    };
  });
}

export type PublicListingPage = {
  listings: PublicListing[];
  hasNextPage: boolean;
  unavailable: boolean;
};

export async function getPublicListings(
  supabase: SupabaseServerClient,
  options: {
    query?: string;
    countyId?: number;
    localityId?: string;
    categoryId?: number;
    page?: number;
    pageSize?: number;
  } = {}
): Promise<PublicListingPage> {
  const pageSize = Math.min(Math.max(options.pageSize ?? 12, 1), 24);
  const page = Math.max(options.page ?? 1, 1);
  const from = (page - 1) * pageSize;

  let query = supabase
    .from("listings")
    .select(PUBLIC_LISTING_SELECT)
    .in("status", ["available", "reserved"])
    .gt("expires_at", new Date().toISOString())
    .order("published_at", { ascending: false })
    .range(from, from + pageSize);

  const search = options.query?.trim().slice(0, 80);
  if (search) {
    query = query.ilike("title", `%${search}%`);
  }
  if (options.countyId !== undefined) {
    query = query.eq("item_county_id", options.countyId);
  }
  if (options.localityId !== undefined) {
    query = query.eq("item_locality_id", options.localityId);
  }
  if (options.categoryId !== undefined) {
    query = query.eq("category_id", options.categoryId);
  }

  const { data, error } = await query;

  if (error) {
    return { listings: [], hasNextPage: false, unavailable: true };
  }

  const rows = ((data ?? []) as unknown as RawListing[]).slice(0, pageSize);
  const listings = await attachSignedImageUrls(supabase, rows);

  return {
    listings,
    hasNextPage: (data?.length ?? 0) > pageSize,
    unavailable: false,
  };
}

export async function getPublicListingById(
  supabase: SupabaseServerClient,
  id: string
): Promise<PublicListing | null> {
  const { data, error } = await supabase
    .from("listings")
    .select(PUBLIC_LISTING_SELECT)
    .eq("id", id)
    .in("status", ["available", "reserved"])
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  const [listing] = await attachSignedImageUrls(supabase, [
    data as unknown as RawListing,
  ]);

  return listing ?? null;
}
