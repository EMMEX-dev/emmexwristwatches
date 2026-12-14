"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getSession } from "@/lib/auth";

export async function updateProfile(formData: FormData) {
  const user = await getSession();
  if (!user) redirect("/login?next=/account/profile");
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  if (!fullName) redirect("/account/profile?error=Full+name+is+required");

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, phone, updated_at: new Date().toISOString() })
    .eq("id", user.id);
  if (error) redirect(`/account/profile?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/account");
  redirect("/account/profile?success=Profile+updated");
}

export async function updatePassword(formData: FormData) {
  const user = await getSession();
  if (!user) redirect("/login?next=/account/profile");
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (password.length < 8) redirect("/account/profile?error=Password+must+be+at+least+8+characters");
  if (password !== confirmPassword) redirect("/account/profile?error=Passwords+do+not+match");

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) redirect(`/account/profile?error=${encodeURIComponent(error.message)}`);
  redirect("/account/profile?success=Password+updated");
}

export async function saveAddress(formData: FormData) {
  const user = await getSession();
  if (!user) redirect("/login?next=/account/addresses");
  const label = String(formData.get("label") ?? "Home").trim();
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const address = String(formData.get("address") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  if (!fullName || !phone || !address || !state || !city) {
    redirect("/account/addresses?error=Complete+all+address+fields");
  }

  const supabase = await createClient();
  if (formData.get("isDefault") === "on") {
    await supabase.from("addresses").update({ is_default: false }).eq("user_id", user.id);
  }
  const { error } = await supabase.from("addresses").insert({
    user_id: user.id,
    label,
    full_name: fullName,
    phone,
    address,
    state,
    city,
    is_default: formData.get("isDefault") === "on",
  });
  if (error) redirect(`/account/addresses?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/account");
  redirect("/account/addresses?success=Address+saved");
}
