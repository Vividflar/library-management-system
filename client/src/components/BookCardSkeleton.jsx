// Grey placeholder shaped like a BookCard, shown while books are loading.
export default function BookCardSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden="true">
      <div className="aspect-[2/3] rounded-md bg-stone-200" />
      <div className="mt-3 h-3 w-1/3 rounded bg-stone-200" />
      <div className="mt-2 h-4 w-5/6 rounded bg-stone-200" />
      <div className="mt-2 h-3 w-1/2 rounded bg-stone-200" />
      <div className="mt-3 h-5 w-24 rounded-full bg-stone-200" />
    </div>
  )
}
