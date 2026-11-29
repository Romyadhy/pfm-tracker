"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "../utils/supabase/server";

export async function login(formData: FormData) {
  const supabase = await createClient();

  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const origin = (await headers()).get("origin");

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
  const origin = (await headers()).get("origin");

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
