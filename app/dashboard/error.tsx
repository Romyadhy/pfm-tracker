'use client';

export default function DashboardError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="max-w-md w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-8 text-center space-y-4">
        <h2 className="text-xl font-bold text-zinc-100">Gagal Memuat Dashboard</h2>
        <p className="text-sm text-zinc-400">
          Terjadi kendala saat mengambil data dari server. Silakan coba lagi.
        </p>
        <button
          type="button"
          onClick={reset}
          className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition"
        >
          Coba Lagi
        </button>
      </div>
    </div>
  );
}
