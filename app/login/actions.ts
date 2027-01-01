"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "../utils/supabase/server";

async function getOrigin() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (siteUrl) return siteUrl;
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

export async function login(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const origin = await getOrigin();

  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    // ponytail: unconfirmed account → resend the link instead of dead-ending the user
    if (error.code === "email_not_confirmed") {
      await supabase.auth.resend({
        type: "signup",
        email,
        options: { emailRedirectTo: `${origin}/auth/confirm` },
      });
      redirect(
        `/login?message=${encodeURIComponent(
          "Email belum diverifikasi. Kami kirim ulang link verifikasi ke " + email + ". Cek inbox/spam.",
        )}`,
      );
    }
    // ponytail: pass raw error message for direct feedback
    redirect(`/login?message=${encodeURIComponent(error.message)}`);
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function signup(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const origin = await getOrigin();

  const { error, data } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/confirm` },
  });

  if (error) {
    // ponytail: pass raw error message for direct feedback
    redirect(`/login?message=${encodeURIComponent(error.message)}`);
  }

  // ponytail: if email confirmation is required, notify user instead of failing redirect
  if (data.user && !data.session) {
    redirect(
      `/login?message=${encodeURIComponent(
        `Akun dibuat. Link verifikasi dikirim ke ${email}. Cek inbox/spam lalu klik link tersebut.`,
      )}`,
    );
  }

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function requestPasswordReset(formData: FormData) {
  const email = (formData.get("email") as string)?.trim();
  if (!email) {
    redirect(
      `/forgot-password?message=${encodeURIComponent("Masukkan alamat email yang valid.")}`,
    );
  }

  const supabase = await createClient();
  const origin = await getOrigin();

  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/confirm?next=/reset-password`,
  });

  if (error?.code === "over_email_send_rate_limit") {
    redirect(
      `/forgot-password?message=${encodeURIComponent(
        "Terlalu banyak permintaan. Tunggu beberapa saat lalu coba lagi.",
      )}`,
    );
  }
  if (error) {
    console.error("resetPasswordForEmail failed:", error.code, error.message);
  }

  // Generic message prevents revealing whether an email is registered
  redirect(
    `/forgot-password?type=success&message=${encodeURIComponent(
      "Jika email terdaftar, link reset password telah dikirim. Cek inbox/spam Gmail Anda.",
    )}`,
  );
}

export async function updatePassword(formData: FormData) {
  const password = formData.get("password") as string;
  const confirmPassword = formData.get("confirmPassword") as string;

  if (!password || password.length < 8) {
    redirect(
      `/reset-password?message=${encodeURIComponent("Password minimal 8 karakter.")}`,
    );
  }
  if (password !== confirmPassword) {
    redirect(
      `/reset-password?message=${encodeURIComponent("Konfirmasi password tidak cocok.")}`,
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `/login?message=${encodeURIComponent(
        "Sesi reset password telah berakhir. Silakan minta link baru.",
      )}`,
    );
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    redirect(`/reset-password?message=${encodeURIComponent(error.message)}`);
  }

  await supabase.auth.signOut();
  redirect(
    `/login?type=success&message=${encodeURIComponent(
      "Password berhasil diperbarui. Silakan masuk dengan password baru.",
    )}`,
  );
}
