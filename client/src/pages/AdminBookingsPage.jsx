import { useEffect, useState } from 'react'
import axios from 'axios'
import AdminTabs from '../components/AdminTabs.jsx'
import Pagination from '../components/Pagination.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { authConfig } from '../lib/authConfig.js'
import { getErrorMessage } from '../lib/apiErrors.js'
import { formatDate } from '../lib/format.js'

const API = import.meta.env.VITE_API_URL
const PAGE_SIZE = 20
const controlClass =
  'w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/20'

export default function AdminBookingsPage() {
  const { token, signOut } = useAuth()
  const [spaces, setSpaces] = useState([])
  const [filters, setFilters] = useState({ status: '', spaceId: '', date: '' })
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState(null)

  // Space names for the filter dropdown. If this fails the filter just stays empty.
  useEffect(() => {
    const controller = new AbortController()
    axios
      .get(`${API}/spaces`, { signal: controller.signal })
      .then((res) => setSpaces(res.data))
      .catch(() => {})
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    axios
      .get(
        `${API}/admin/bookings`,
        authConfig(token, {
          params: {
            status: filters.status || undefined,
            spaceId: filters.spaceId || undefined,
            date: filters.date || undefined,
            page,
            limit: PAGE_SIZE,
          },
          signal: controller.signal,
        }),
      )
      .then((res) => setResult(res.data))
      .catch((err) => {
        if (axios.isCancel(err)) return
        if (err.response?.status === 401) return signOut()
        setError(getErrorMessage(err))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [token, signOut, filters, page, attempt])

  const handleFilter = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value })
    setPage(1)
    setNotice(null)
  }

  const cancelBooking = async (booking) => {
    if (!window.confirm('Cancel this booking? The time slot will be free again.')) return

    setBusyId(booking.id)
    setNotice(null)
    try {
      await axios.patch(`${API}/bookings/${booking.id}/cancel`, null, authConfig(token))
      setNotice({
        kind: 'success',
        text: `${booking.space.name} on ${formatDate(booking.date)} (${booking.startTime} to ${booking.endTime}) was cancelled.`,
      })
      setAttempt((n) => n + 1)
    } catch (err) {
      if (err.response?.status === 401) return signOut()
      setNotice({ kind: 'error', text: getErrorMessage(err) })
    } finally {
      setBusyId(null)
    }
  }

  const rows = result?.data ?? []
  const hasFilters = Boolean(filters.status || filters.spaceId || filters.date)

  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold text-stone-900 sm:text-4xl">
        Librarian dashboard
      </h1>
      <p className="mt-2 mb-6 text-stone-600">See every study space booking and cancel where needed.</p>
      <AdminTabs />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="filter-space" className="mb-1 block text-sm font-medium text-stone-700">
            Space
          </label>
          <select id="filter-space" name="spaceId" value={filters.spaceId} onChange={handleFilter} className={controlClass}>
            <option value="">All spaces</option>
            {spaces.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="filter-date" className="mb-1 block text-sm font-medium text-stone-700">
            Date
          </label>
          <input id="filter-date" name="date" type="date" value={filters.date} onChange={handleFilter} className={controlClass} />
        </div>
        <div>
          <label htmlFor="filter-status" className="mb-1 block text-sm font-medium text-stone-700">
            Status
          </label>
          <select id="filter-status" name="status" value={filters.status} onChange={handleFilter} className={controlClass}>
            <option value="">Any status</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {notice && (
        <p
          role={notice.kind === 'error' ? 'alert' : 'status'}
          className={`mb-4 rounded-lg border p-3 text-sm ${
            notice.kind === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-900'
              : 'border-emerald-200 bg-emerald-50 text-emerald-900'
          }`}
        >
          {notice.text}
        </p>
      )}

      {loading && !result && (
        <p role="status" className="py-10 text-center text-stone-600">
          Loading bookings…
        </p>
      )}

      {error && (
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
      )}

      {!error && result && rows.length === 0 && !loading && (
        <div className="rounded-lg border border-dashed border-stone-300 p-10 text-center">
          <p className="font-serif text-lg font-semibold text-stone-900">No bookings found</p>
          <p className="mt-1 text-sm text-stone-600">
            {hasFilters ? 'Nothing matches these filters.' : 'No one has booked a space yet.'}
          </p>
          {hasFilters && (
            <button
              type="button"
              onClick={() => {
                setFilters({ status: '', spaceId: '', date: '' })
                setPage(1)
              }}
              className="mt-4 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {!error && rows.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
            <table className="w-full min-w-[44rem] text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Space</th>
                  <th scope="col" className="px-4 py-3">Date</th>
                  <th scope="col" className="px-4 py-3">Time</th>
                  <th scope="col" className="px-4 py-3">Booked by</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((b) => (
                  <tr key={b.id} className="align-top">
                    <td className="px-4 py-3 font-medium text-stone-900">{b.space.name}</td>
                    <td className="px-4 py-3 text-stone-700">{formatDate(b.date)}</td>
                    <td className="px-4 py-3 text-stone-700">
                      {b.startTime} to {b.endTime}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-stone-900">{b.user?.name}</p>
                      <p className="text-stone-500">{b.user?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={b.status} />
                    </td>
                    <td className="px-4 py-3">
                      {b.status === 'CONFIRMED' ? (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          aria-label={`Cancel booking of ${b.space.name} on ${formatDate(b.date)} at ${b.startTime}`}
                          onClick={() => cancelBooking(b)}
                          className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          Cancel
                        </button>
                      ) : (
                        <span className="text-stone-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={result.meta.page} totalPages={result.meta.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}
