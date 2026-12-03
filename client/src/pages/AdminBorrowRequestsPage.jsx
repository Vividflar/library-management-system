import { useEffect, useState } from 'react'
import axios from 'axios'
import AdminTabs from '../components/AdminTabs.jsx'
import Pagination from '../components/Pagination.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { authConfig } from '../lib/authConfig.js'
import { getErrorMessage } from '../lib/apiErrors.js'
import { formatDate, formatFine } from '../lib/format.js'

const API = import.meta.env.VITE_API_URL
const PAGE_SIZE = 20

const FILTERS = [
  { value: '', label: 'All' },
  { value: 'REQUESTED', label: 'Requested' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'BORROWED', label: 'Borrowed' },
  { value: 'OVERDUE', label: 'Overdue' },
  { value: 'RETURNED', label: 'Returned' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

// What a librarian can do to a request, depending on where it is in its lifecycle.
// This mirrors the rules the API enforces; the API is the one that actually decides.
const ACTIONS = {
  REQUESTED: [
    { to: 'APPROVED', label: 'Approve' },
    { to: 'CANCELLED', label: 'Reject', confirm: 'Reject this request?' },
  ],
  APPROVED: [
    { to: 'BORROWED', label: 'Mark borrowed' },
    { to: 'CANCELLED', label: 'Cancel', confirm: 'Cancel this request?' },
  ],
  BORROWED: [
    { to: 'OVERDUE', label: 'Mark overdue' },
    { to: 'RETURNED', label: 'Mark returned', confirm: 'Mark this book as returned?' },
  ],
  OVERDUE: [{ to: 'RETURNED', label: 'Mark returned', confirm: 'Mark this book as returned?' }],
}

const buttonClass =
  'rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 disabled:cursor-not-allowed disabled:opacity-60'

export default function AdminBorrowRequestsPage() {
  const { token, signOut } = useAuth()
  const [status, setStatus] = useState('')
  const [page, setPage] = useState(1)
  const [result, setResult] = useState(null) // { data, meta }
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [busyId, setBusyId] = useState(null)
  const [notice, setNotice] = useState(null) // { kind: 'success' | 'error', text }
  const [dueDates, setDueDates] = useState({}) // optional due date typed per request id

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError(null)

    axios
      .get(
        `${API}/admin/borrow-requests`,
        authConfig(token, {
          params: { status: status || undefined, page, limit: PAGE_SIZE },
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
  }, [token, signOut, status, page, attempt])

  const changeFilter = (value) => {
    setStatus(value)
    setPage(1)
    setNotice(null)
  }

  const runAction = async (request, action) => {
    if (action.confirm && !window.confirm(action.confirm)) return

    const body = { status: action.to }
    if (action.to === 'BORROWED' && dueDates[request.id]) body.dueDate = dueDates[request.id]

    setBusyId(request.id)
    setNotice(null)
    try {
      const res = await axios.patch(
        `${API}/admin/borrow-requests/${request.id}`,
        body,
        authConfig(token),
      )
      const updated = res.data
      setNotice({
        kind: 'success',
        text:
          updated.status === 'RETURNED'
            ? `“${request.bookTitle}” returned. ${formatFine(updated.fineAmount)}.`
            : `“${request.bookTitle}” is now ${updated.status.toLowerCase()}.`,
      })
      setAttempt((n) => n + 1) // reload the list so filters and counts stay correct
    } catch (err) {
      if (err.response?.status === 401) return signOut()
      setNotice({ kind: 'error', text: getErrorMessage(err) })
    } finally {
      setBusyId(null)
    }
  }

  const rows = result?.data ?? []

  return (
    <div>
      <h1 className="font-serif text-3xl font-semibold text-stone-900 sm:text-4xl">
        Librarian dashboard
      </h1>
      <p className="mt-2 mb-6 text-stone-600">Approve requests, hand out books and record returns.</p>
      <AdminTabs />

      <div role="group" aria-label="Filter by status" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={status === f.value}
            onClick={() => changeFilter(f.value)}
            className={`rounded-full border px-4 py-1.5 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
              status === f.value
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
            }`}
          >
            {f.label}
          </button>
        ))}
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
          Loading requests…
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
          <p className="font-serif text-lg font-semibold text-stone-900">No requests found</p>
          <p className="mt-1 text-sm text-stone-600">Nothing matches this filter.</p>
        </div>
      )}

      {!error && rows.length > 0 && (
        <>
          <div className="overflow-x-auto rounded-lg border border-stone-200 bg-white">
            <table className="w-full min-w-[56rem] text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Patron</th>
                  <th scope="col" className="px-4 py-3">Book</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3">Requested</th>
                  <th scope="col" className="px-4 py-3">Due</th>
                  <th scope="col" className="px-4 py-3">Fine</th>
                  <th scope="col" className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {rows.map((r) => (
                  <tr key={r.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-medium text-stone-900">{r.user?.name}</p>
                      <p className="text-stone-500">{r.user?.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-stone-900">{r.bookTitle}</p>
                      <p className="text-stone-500">{r.bookAuthor}</p>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={r.status} />
                      {r.isOverdue && r.status === 'BORROWED' && (
                        <p className="mt-1 text-xs font-medium text-rose-700">Past due</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-stone-700">{formatDate(r.requestDate)}</td>
                    <td className="px-4 py-3 text-stone-700">{formatDate(r.dueDate)}</td>
                    <td className="px-4 py-3 text-stone-700">
                      {r.status === 'RETURNED'
                        ? r.fineAmount > 0
                          ? r.fineAmount
                          : '—'
                        : r.isOverdue
                          ? `${r.projectedFine} so far`
                          : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {r.status === 'APPROVED' && (
                          <input
                            type="date"
                            aria-label={`Due date for ${r.bookTitle} (optional)`}
                            title="Due date (optional, defaults to 14 days)"
                            value={dueDates[r.id] ?? ''}
                            onChange={(e) =>
                              setDueDates((d) => ({ ...d, [r.id]: e.target.value }))
                            }
                            className="rounded-md border border-stone-300 bg-white px-2 py-1.5 text-sm"
                          />
                        )}
                        {(ACTIONS[r.status] ?? []).map((action) => (
                          <button
                            key={action.to}
                            type="button"
                            className={buttonClass}
                            disabled={busyId === r.id}
                            aria-label={`${action.label}: ${r.bookTitle}`}
                            onClick={() => runAction(r, action)}
                          >
                            {action.label}
                          </button>
                        ))}
                        {!ACTIONS[r.status] && <span className="text-stone-400">—</span>}
                      </div>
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
