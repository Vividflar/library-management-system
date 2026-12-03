// Calendar dates (booking days, due dates) are stored as UTC dates, so they are
// shown in UTC too. Otherwise a date could appear a day early or late.
export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatFine(amount) {
  return amount > 0 ? `Fine: ${amount}` : 'No fine'
}
