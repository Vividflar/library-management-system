export default function AvailabilityBadge({ available, total }) {
  const allOut = available === 0

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
        allOut ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${allOut ? 'bg-rose-600' : 'bg-emerald-600'}`}
        aria-hidden="true"
      />
      {allOut ? 'All copies on loan' : `${available} of ${total} available`}
    </span>
  )
}
