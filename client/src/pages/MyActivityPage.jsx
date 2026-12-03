import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { authConfig } from '../lib/authConfig.js'
import { getErrorMessage } from '../lib/apiErrors.js'
import { formatDate, formatFine } from '../lib/format.js'

const API = import.meta.env.VITE_API_URL
const smallButton =
  'rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 disabled:cursor-not-allowed disabled:opacity-60'

export default function MyActivityPage() {
  const { token, signOut } = useAuth()
  const [borrowRequests, setBorrowRequests] = useState([])
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [busy, setBusy] = useState(null) // e.g. "request-3" or "booking-7"
  const [actionError, setActionError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    const config = authConfig(token, { signal: controller.signal })
    Promise.all([axios.get(`${API}/borrow-requests`, config), axios.get(`${API}/bookings`, config)])
      .then(([requestsRes, bookingsRes]) => {
        setBorrowRequests(requestsRes.data)
        setBookings(bookingsRes.data)
      })
      .catch((err) => {
        if (axios.isCancel(err)) return
        if (err.response?.status === 401) return signOut()
        setError(getErrorMessage(err))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [token, signOut, attempt])

  const cancel = async (kind, id) => {
    setBusy(`${kind}-${id}`)
    setActionError(null)
    try {
      const path = kind === 'request' ? 'borrow-requests' : 'bookings'
      const res = await axios.patch(`${API}/${path}/${id}/cancel`, null, authConfig(token))
      const swap = (list) => list.map((item) => (item.id === id ? res.data : item))
      if (kind === 'request') setBorrowRequests(swap)
      else setBookings(swap)
    } catch (err) {
      if (err.response?.status === 401) return signOut()
      setActionError(getErrorMessage(err))
    } finally {
      setBusy(null)
    }
  }

  if (loading) {
    return (
      <p role="status" className="py-10 text-center text-stone-600">
        Loading your activity…
      </p>
    )
  }

  if (error) {
    return (
      <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-8 text-center">
        <p className="font-serif text-lg font-semibold text-rose-900">Something went wrong</p>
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

  return (
    <div className="space-y-12">
      <h1 className="font-serif text-3xl font-semibold text-stone-900 sm:text-4xl">My activity</h1>

      {actionError && (
        <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
          {actionError}
        </p>
      )}

      <section aria-labelledby="my-requests">
        <h2 id="my-requests" className="font-serif text-2xl font-semibold text-stone-900">
          Borrow requests
        </h2>
        {borrowRequests.length === 0 ? (
          <p className="mt-3 text-stone-600">
            No requests yet. Add books to your{' '}
            <Link to="/reading-list" className="font-medium underline underline-offset-2">
              reading list
            </Link>{' '}
            and request them from there.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
            {borrowRequests.map((r) => (
              <li key={r.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <Link
                    to={`/books/${r.bookId}`}
                    className="font-serif text-lg font-semibold text-stone-900 hover:underline"
                  >
                    {r.bookTitle}
                  </Link>
                  <p className="text-sm text-stone-600">{r.bookAuthor}</p>
                  <p className="mt-1 text-sm text-stone-500">
                    Requested {formatDate(r.requestDate)}
                    {r.dueDate && r.status !== 'RETURNED' && ` · Due ${formatDate(r.dueDate)}`}
                    {r.returnDate && ` · Returned ${formatDate(r.returnDate)}`}
                  </p>
                  {r.status === 'RETURNED' && r.fineAmount > 0 && (
                    <p className="mt-1 text-sm font-medium text-rose-700">{formatFine(r.fineAmount)}</p>
                  )}
                  {r.isOverdue && (
                    <p className="mt-1 text-sm font-medium text-rose-700">
                      Overdue. Fine so far: {r.projectedFine}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={r.isOverdue ? 'OVERDUE' : r.status} />
                  {(r.status === 'REQUESTED' || r.status === 'APPROVED') && (
                    <button
                      type="button"
                      className={smallButton}
                      disabled={busy === `request-${r.id}`}
                      aria-label={`Cancel request for ${r.bookTitle}`}
                      onClick={() => cancel('request', r.id)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="my-bookings">
        <h2 id="my-bookings" className="font-serif text-2xl font-semibold text-stone-900">
          Space bookings
        </h2>
        {bookings.length === 0 ? (
          <p className="mt-3 text-stone-600">
            No bookings yet.{' '}
            <Link to="/booking" className="font-medium underline underline-offset-2">
              Book a study space
            </Link>
            .
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
            {bookings.map((b) => (
              <li key={b.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div>
                  <p className="font-serif text-lg font-semibold text-stone-900">{b.space.name}</p>
                  <p className="text-sm text-stone-600">
                    {formatDate(b.date)} · {b.startTime} to {b.endTime}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={b.status} />
                  {b.status === 'CONFIRMED' && (
                    <button
                      type="button"
                      className={smallButton}
                      disabled={busy === `booking-${b.id}`}
                      aria-label={`Cancel booking of ${b.space.name} on ${formatDate(b.date)}`}
                      onClick={() => cancel('booking', b.id)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
