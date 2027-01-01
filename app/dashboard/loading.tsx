export default function DashboardLoading() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex items-center justify-between pb-2 border-b border-zinc-800/80">
        <div className="space-y-2">
          <div className="h-8 w-56 rounded-lg bg-zinc-800" />
          <div className="h-4 w-72 rounded-md bg-zinc-800/70" />
        </div>
        <div className="flex gap-2.5">
          <div className="h-10 w-24 rounded-xl bg-zinc-800" />
          <div className="h-10 w-36 rounded-xl bg-zinc-800" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-32 rounded-2xl bg-zinc-900 border border-zinc-800/90" />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 h-72 rounded-2xl bg-zinc-900 border border-zinc-800/90" />
        <div className="lg:col-span-5 h-72 rounded-2xl bg-zinc-900 border border-zinc-800/90" />
      </div>

      <div className="h-64 rounded-2xl bg-zinc-900 border border-zinc-800/90" />
    </div>
  );
}
