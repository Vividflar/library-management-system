import { useEffect, useState } from 'react'
import axios from 'axios'
import BookCard from './BookCard.jsx'
import BookCardSkeleton from './BookCardSkeleton.jsx'
import Pagination from './Pagination.jsx'

const PAGE_SIZE = 12
const GRID_CLASS =
  'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4'

export default function BookGrid({
  genreId,
  search,
  sortBy,
  page,
  onPageChange,
  onClearFilters,
}) {
  const [books, setBooks] = useState([])
  const [meta, setMeta] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)

  // Re-runs whenever a filter, the sort, the page, or the retry counter changes.
  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    axios
      .get(`${import.meta.env.VITE_API_URL}/books`, {
        params: {
          genreId: genreId ?? undefined,
          search: search || undefined,
          sortBy,
          page,
          limit: PAGE_SIZE,
        },
        signal: controller.signal,
      })
      .then((res) => {
        // The API wraps results as { data: [...books], meta: { total, page, ... } }
        setBooks(res.data.data)
        setMeta(res.data.meta)
      })
      .catch((err) => {
        if (axios.isCancel(err)) return // a newer request replaced this one
        setError(
          err.response
            ? `The server responded with an error (${err.response.status}).`
            : "We couldn't reach the library server. Check that the API is running and try again.",
        )
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    // If the filters change mid-request, cancel it so a slow, stale
    // response can never overwrite newer results.
    return () => controller.abort()
  }, [genreId, search, sortBy, page, attempt])

  if (loading) {
    return (
      <div role="status" aria-live="polite">
        <span className="sr-only">Loading books…</span>
        <div className={GRID_CLASS}>
          {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
            <BookCardSkeleton key={n} />
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-rose-200 bg-rose-50 p-8 text-center"
      >
        <p className="font-serif text-lg font-semibold text-rose-900">
          Something went wrong
        </p>
        <p className="mt-1 text-sm text-rose-800">{error}</p>
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className="mt-4 rounded-md bg-rose-800 px-4 py-2 text-sm font-medium text-white hover:bg-rose-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-900 focus-visible:ring-offset-2"
        >
          Try again
        </button>
      </div>
    )
  }

  if (books.length === 0) {
    const hasFilters = Boolean(genreId || search)
    return (
      <div className="rounded-lg border border-dashed border-stone-300 p-10 text-center">
        <p className="font-serif text-lg font-semibold text-stone-900">
          No books found
        </p>
        <p className="mt-1 text-sm text-stone-600">
          {hasFilters
            ? 'Nothing matches your search and filters. Try different words or another genre.'
            : 'The catalogue is empty right now.'}
        </p>
        {hasFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
          >
            Clear search and filters
          </button>
        )}
      </div>
    )
  }

  const first = (meta.page - 1) * meta.limit + 1
  const last = first + books.length - 1

  return (
    <section aria-label="Books">
      <p className="mb-4 text-sm text-stone-600" aria-live="polite">
        Showing {first}–{last} of {meta.total} {meta.total === 1 ? 'book' : 'books'}
      </p>
      <div className={GRID_CLASS}>
        {books.map((b) => (
          <BookCard key={b.id} book={b} />
        ))}
      </div>
      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        onPageChange={onPageChange}
      />
    </section>
  )
}
