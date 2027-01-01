import Image from "next/image";
import { updatePassword } from "../login/actions";

export default async function ResetPasswordPage(props: {
  searchParams: Promise<{ message?: string; type?: string }>;
}) {
  const searchParams = await props.searchParams;
  const isSuccess = searchParams?.type === "success";

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-zinc-950 px-4 text-zinc-100">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-zinc-900 p-8 shadow-2xl border border-zinc-800">
        <div className="text-center">
          <Image
            src="/pfm-tracker.jpeg"
            alt="PFM Tracker logo"
            width={48}
            height={48}
            priority
            className="mx-auto w-12 h-12 rounded-xl object-cover mb-4 shadow-lg shadow-indigo-600/30"
          />
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">
            Atur Ulang Password
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-zinc-400">
            Buat password baru yang kuat (minimal 8 karakter) untuk akun Anda.
          </p>
        </div>

        <form className="mt-6 space-y-5">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
              >
                Password Baru
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                placeholder="Minimal 8 karakter"
              />
            </div>
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5"
              >
                Konfirmasi Password Baru
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-xl bg-zinc-950 border border-zinc-700/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 transition"
                placeholder="Ulangi password baru"
              />
            </div>
          </div>

          {searchParams?.message && (
            <div
              className={`text-xs sm:text-sm font-medium p-3.5 rounded-xl border ${
                isSuccess
                  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                  : "text-rose-400 bg-rose-500/10 border-rose-500/20"
              }`}
            >
              {searchParams.message}
            </div>
          )}

          <div className="pt-2">
            <button
              formAction={updatePassword}
              className="w-full flex justify-center rounded-xl bg-indigo-600 py-2.5 px-4 text-sm font-semibold text-white hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition shadow-md shadow-indigo-600/25 active:scale-[0.99]"
            >
              Simpan Password Baru
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
