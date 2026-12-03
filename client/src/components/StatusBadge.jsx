const STYLES = {
  REQUESTED: 'bg-amber-100 text-amber-800',
  APPROVED: 'bg-sky-100 text-sky-800',
  BORROWED: 'bg-indigo-100 text-indigo-800',
  OVERDUE: 'bg-rose-100 text-rose-800',
  RETURNED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-stone-200 text-stone-700',
  CONFIRMED: 'bg-emerald-100 text-emerald-800',
}

const LABELS = {
  REQUESTED: 'Requested',
  APPROVED: 'Approved',
  BORROWED: 'Borrowed',
  OVERDUE: 'Overdue',
  RETURNED: 'Returned',
  CANCELLED: 'Cancelled',
  CONFIRMED: 'Confirmed',
}

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${
        STYLES[status] ?? 'bg-stone-100 text-stone-700'
      }`}
    >
      {LABELS[status] ?? status}
    </span>
  )
}
