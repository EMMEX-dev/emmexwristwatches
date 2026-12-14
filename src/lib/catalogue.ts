import { createClient } from "@/lib/supabase/server";
import type { Category, Product } from "@/types/catalogue";

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function formatKobo(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount / 100);
}

export function getDiscount(originalPrice: number, sellingPrice: number) {
  if (originalPrice <= 0 || sellingPrice >= originalPrice) return 0;
  return Math.round(((originalPrice - sellingPrice) / originalPrice) * 100);
}

export function getAvailability(stockQuantity: number) {
  if (stockQuantity <= 0) return "Out of Stock";
  if (stockQuantity <= 5) return "Low Stock";
  return "In Stock";
}

export async function getCategories(): Promise<Category[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("id,name,slug,created_at")
    .order("name");

  if (error) return [];
  return (data ?? []) as Category[];
}

export type CatalogueFilters = {
  q?: string;
  category?: string;
  min?: string;
  max?: string;
  sort?: "newest" | "price-low" | "price-high" | "featured";
};

export async function getProducts(filters: CatalogueFilters = {}): Promise<Product[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("*,category:categories(*)")
    .eq("is_active", true);

  if (filters.q) {
    query = query.ilike("name", `%${filters.q}%`);
  }
  if (filters.category) {
    query = query.eq("categories.slug", filters.category);
  }
  if (filters.min) {
    query = query.gte("selling_price", Number(filters.min) * 100);
  }
  if (filters.max) {
    query = query.lte("selling_price", Number(filters.max) * 100);
  }

  if (filters.sort === "price-low") query = query.order("selling_price");
  else if (filters.sort === "price-high") query = query.order("selling_price", { ascending: false });
  else if (filters.sort === "featured") query = query.order("is_featured", { ascending: false });
  else query = query.order("created_at", { ascending: false });

  const { data, error } = await query;
  if (error) return [];
  return (data ?? []) as Product[];
}

export async function getFeaturedProducts(limit = 4): Promise<Product[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*,category:categories(*)")
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) return [];
  return (data ?? []) as Product[];
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*,category:categories(*)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) return null;
  return data as Product | null;
}

export async function getRelatedProducts(product: Product): Promise<Product[]> {
  if (!isSupabaseConfigured()) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("products")
    .select("*,category:categories(*)")
    .eq("is_active", true)
    .eq("category_id", product.category_id)
    .neq("id", product.id)
    .limit(4);

  if (error) return [];
  return (data ?? []) as Product[];
}
