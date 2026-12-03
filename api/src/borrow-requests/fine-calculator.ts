const MS_PER_DAY = 1000 * 60 * 60 * 24

export const DEFAULT_FINE_RATE_PER_DAY = 10

/**
 * Overdue fine for a book returned after its due date.
 *
 * A pure function: it depends only on its arguments, touches no database and
 * has no side effects, so the same inputs always give the same answer.
 * Every started 24 hours after the due date counts as a full day late.
 * Returning on time or early costs nothing.
 */
export function calculateFine(
  dueDate: Date,
  returnDate: Date,
  ratePerDay: number = DEFAULT_FINE_RATE_PER_DAY,
): number {
  if (Number.isNaN(dueDate.getTime()) || Number.isNaN(returnDate.getTime())) {
    throw new TypeError('dueDate and returnDate must be valid dates')
  }
  if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
    throw new RangeError('ratePerDay must be zero or a positive number')
  }

  const daysLate = Math.max(
    0,
    Math.ceil((returnDate.getTime() - dueDate.getTime()) / MS_PER_DAY),
  )
  return daysLate * ratePerDay
}
