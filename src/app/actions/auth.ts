"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function signIn(
  formData: FormData,
  loginPath: string,
  defaultNext: string,
  allowRequestedNext: boolean,
) {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = allowRequestedNext
    ? String(formData.get("next") ?? defaultNext)
    : defaultNext;

  if (!email || !password) {
    redirect(`${loginPath}?error=Please+complete+all+fields`);
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`${loginPath}?error=${encodeURIComponent(error.message)}`);
  if (!data.user.email_confirmed_at) {
    redirect(`${loginPath}?error=Please+verify+your+email+before+signing+in`);
  }

  redirect(next.startsWith("/") ? next : defaultNext);
}

export async function login(formData: FormData) {
  await signIn(formData, "/login", "/account", true);
}

export async function adminLogin(formData: FormData) {
  await signIn(formData, "/admin-login", "/admin", false);
}

export async function signup(formData: FormData) {
  const fullName = String(formData.get("fullName") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");

  if (!fullName || !phone || !email || !password || !confirmPassword) {
    redirect("/signup?error=Please+complete+all+fields");
  }
  if (password !== confirmPassword) redirect("/signup?error=Passwords+do+not+match");
  if (password.length < 8) redirect("/signup?error=Password+must+be+at+least+8+characters");

  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteUrl}/auth/callback`,
      data: { full_name: fullName, phone },
    },
  });

  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}`);
  redirect("/signup?success=Check+your+email+to+verify+your+account");
}

export async function forgotPassword(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  if (!email) redirect("/forgot-password?error=Enter+your+email+address");
  const supabase = await createClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl}/auth/callback?next=/account/profile`,
  });
  if (error) redirect(`/forgot-password?error=${encodeURIComponent(error.message)}`);
  redirect("/forgot-password?success=Password+reset+instructions+have+been+sent");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
