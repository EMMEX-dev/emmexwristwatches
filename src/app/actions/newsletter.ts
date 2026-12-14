"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";

export async function subscribeNewsletter(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (!email || !email.includes("@")) {
    redirect("/?newsletter=invalid");
  }
  try {
    const supabase = createAdminClient();
    await supabase
      .from("newsletter_subscribers")
      .upsert({ email }, { onConflict: "email", ignoreDuplicates: true });
  } catch {
    redirect("/?newsletter=config");
  }
  redirect("/?newsletter=subscribed");
}
