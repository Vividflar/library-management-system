import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import axios from 'axios'
import BookCover from '../components/BookCover.jsx'
import AvailabilityBadge from '../components/AvailabilityBadge.jsx'
import ReadingListButton from '../components/ReadingListButton.jsx'

function BackLink() {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-1 rounded text-sm font-medium text-stone-600 hover:text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
    >
      <span aria-hidden="true">←</span> Back to catalogue
    </Link>
  )
}

function DetailSkeleton() {
  return (
    <div role="status" aria-live="polite" className="animate-pulse">
      <span className="sr-only">Loading book…</span>
      <div className="grid gap-8 md:grid-cols-[260px_1fr]" aria-hidden="true">
        <div className="aspect-[2/3] rounded-md bg-stone-200" />
        <div className="space-y-4">
          <div className="h-4 w-24 rounded bg-stone-200" />
          <div className="h-9 w-3/4 rounded bg-stone-200" />
          <div className="h-5 w-1/3 rounded bg-stone-200" />
          <div className="h-6 w-32 rounded-full bg-stone-200" />
          <div className="h-24 w-full rounded bg-stone-200" />
        </div>
      </div>
    </div>
  )
}

export default function BookDetail() {
  const { id } = useParams()
  const [book, setBook] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null) // { notFound: boolean, message: string }
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    axios
      .get(`${import.meta.env.VITE_API_URL}/books/${id}`, {
        signal: controller.signal,
      })
      .then((res) => setBook(res.data))
      .catch((err) => {
        if (axios.isCancel(err)) return
        const status = err.response?.status
        if (status === 404 || status === 400) {
          setError({ notFound: true, message: "We couldn't find that book." })
        } else {
          setError({
            notFound: false,
            message: err.response
              ? `The server responded with an error (${status}).`
              : "We couldn't reach the library server. Check that the API is running and try again.",
          })
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [id, attempt])

  return (
    <div>
      <div className="mb-6">
        <BackLink />
      </div>

      {loading && <DetailSkeleton />}

      {!loading && error && (
        <div
          role="alert"
          className="rounded-lg border border-rose-200 bg-rose-50 p-8 text-center"
        >
          <p className="font-serif text-lg font-semibold text-rose-900">
            {error.notFound ? 'Book not found' : 'Something went wrong'}
          </p>
          <p className="mt-1 text-sm text-rose-800">{error.message}</p>
          {!error.notFound && (
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="mt-4 rounded-md bg-rose-800 px-4 py-2 text-sm font-medium text-white hover:bg-rose-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-900 focus-visible:ring-offset-2"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {!loading && !error && book && (
        <article className="grid gap-8 md:grid-cols-[260px_1fr]">
          <BookCover book={book} className="mx-auto w-full max-w-[260px] shadow-md" />

          <div>
            {book.genre && (
              <p className="text-sm font-medium uppercase tracking-wide text-stone-500">
                {book.genre.name}
              </p>
            )}
            <h1 className="mt-1 font-serif text-3xl font-semibold text-stone-900 sm:text-4xl">
              {book.title}
            </h1>
            <p className="mt-2 text-lg text-stone-600">by {book.author}</p>

            <div className="mt-4">
              <AvailabilityBadge
                available={book.availableCopies}
                total={book.totalCopies}
              />
            </div>

            <div className="mt-6">
              <ReadingListButton book={book} />
            </div>

            <dl className="mt-8 grid max-w-md grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
              <dt className="text-stone-500">ISBN</dt>
              <dd className="font-mono text-stone-900">{book.isbn}</dd>
              <dt className="text-stone-500">Genre</dt>
              <dd className="text-stone-900">{book.genre?.name ?? 'Uncategorised'}</dd>
              <dt className="text-stone-500">Total copies</dt>
              <dd className="text-stone-900">{book.totalCopies}</dd>
              <dt className="text-stone-500">Available now</dt>
              <dd className="text-stone-900">{book.availableCopies}</dd>
            </dl>
          </div>
        </article>
      )}
    </div>
  )
}
