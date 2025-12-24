export function Skeleton() {
  return (
    <div className="space-y-3">
      <div className="h-5 w-2/3 animate-pulse rounded bg-zinc-100" />
      <div className="h-24 animate-pulse rounded-2xl bg-zinc-100" />
      <div className="h-24 animate-pulse rounded-2xl bg-zinc-100" />
      <div className="h-24 animate-pulse rounded-2xl bg-zinc-100" />
    </div>
  );
}