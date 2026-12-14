"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { queueNotification } from "@/lib/notifications";

async function requireAdmin() {
  const profile = await getProfile();
  if (!profile || profile.role !== "admin") redirect("/account");
  return profile;
}

function slugify(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export async function createCategory(formData: FormData) {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) redirect("/admin/categories?error=Category+name+is+required");
  const supabase = await createClient();
  const { error } = await supabase.from("categories").insert({ name, slug: slugify(name) });
  if (error) redirect(`/admin/categories?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/categories");
  revalidatePath("/categories");
  redirect("/admin/categories?success=Category+created");
}

export async function saveProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const categoryId = String(formData.get("categoryId") ?? "");
  const originalPrice = Math.round(Number(formData.get("originalPrice") ?? 0) * 100);
  const sellingPrice = Math.round(Number(formData.get("sellingPrice") ?? 0) * 100);
  const stockQuantity = Number(formData.get("stockQuantity") ?? 0);
  const images = String(formData.get("images") ?? "")
    .split("\n")
    .map((value) => value.trim())
    .filter(Boolean);

  if (!name || !categoryId || sellingPrice < 0 || stockQuantity < 0) {
    redirect(`/admin/products${id ? `/${id}/edit` : "/new"}?error=Complete+the+required+fields`);
  }
  if (sellingPrice > originalPrice && originalPrice > 0) {
    redirect(`/admin/products${id ? `/${id}/edit` : "/new"}?error=Selling+price+cannot+exceed+original+price`);
  }

  const supabase = await createClient();
  const payload = {
    name,
    slug: slugify(name),
    description,
    category_id: categoryId,
    original_price: originalPrice,
    selling_price: sellingPrice,
    stock_quantity: stockQuantity,
    images,
    is_featured: formData.get("isFeatured") === "on",
    is_active: formData.get("isActive") === "on",
  };
  const result = id
    ? await supabase.from("products").update(payload).eq("id", id)
    : await supabase.from("products").insert(payload);
  if (result.error) redirect(`/admin/products${id ? `/${id}/edit` : "/new"}?error=${encodeURIComponent(result.error.message)}`);

  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products?success=Product+saved");
}

export async function deleteProduct(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/admin/products?error=Product+not+specified");
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) redirect(`/admin/products?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products?success=Product+deleted");
}

export async function updateOrder(formData: FormData) {
  const profile = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const deliveryStatus = String(formData.get("deliveryStatus") ?? "");
  const paymentStatus = String(formData.get("paymentStatus") ?? "");
  const courierName = String(formData.get("courierName") ?? "").trim();
  const trackingNumber = String(formData.get("trackingNumber") ?? "").trim();
  const deliveryNotes = String(formData.get("deliveryNotes") ?? "").trim();
  const estimatedDelivery = String(formData.get("estimatedDelivery") ?? "");
  if (!id) redirect("/admin/orders?error=Order+not+specified");

  const supabase = await createClient();
  const { error } = await supabase
    .from("orders")
    .update({
      delivery_status: deliveryStatus,
      payment_status: paymentStatus,
      courier_name: courierName || null,
      tracking_number: trackingNumber || null,
      delivery_notes: deliveryNotes || null,
      estimated_delivery_at: estimatedDelivery ? new Date(estimatedDelivery).toISOString() : null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id);
  if (error) redirect(`/admin/orders/${id}?error=${encodeURIComponent(error.message)}`);

  await supabase.from("order_status_history").insert({
    order_id: id,
    status: deliveryStatus,
    notes: deliveryNotes || null,
    created_by: profile.id,
  });
  try {
    const admin = createAdminClient();
    const { data: orderRecord } = await admin
      .from("orders")
      .select("user_id")
      .eq("id", id)
      .maybeSingle();
    if (orderRecord?.user_id) {
      const event =
        deliveryStatus === "delivered"
          ? "order_delivered"
          : deliveryStatus === "shipped" ||
              deliveryStatus === "out_for_delivery"
            ? "order_dispatched"
            : deliveryStatus === "processing"
              ? "order_processing"
              : null;
      if (event) {
        await queueNotification({
          userId: orderRecord.user_id,
          orderId: id,
          event,
          payload: { deliveryStatus, deliveryNotes },
        });
      }
    }
  } catch {
    // Notification providers are optional; status updates remain successful.
  }
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin/orders");
  redirect(`/admin/orders/${id}?success=Order+updated`);
}
