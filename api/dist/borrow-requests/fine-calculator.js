const MS_PER_DAY = 1000 * 60 * 60 * 24;
export const DEFAULT_FINE_RATE_PER_DAY = 10;
export function calculateFine(dueDate, returnDate, ratePerDay = DEFAULT_FINE_RATE_PER_DAY) {
    if (Number.isNaN(dueDate.getTime()) || Number.isNaN(returnDate.getTime())) {
        throw new TypeError('dueDate and returnDate must be valid dates');
    }
    if (!Number.isFinite(ratePerDay) || ratePerDay < 0) {
        throw new RangeError('ratePerDay must be zero or a positive number');
    }
    const daysLate = Math.max(0, Math.ceil((returnDate.getTime() - dueDate.getTime()) / MS_PER_DAY));
    return daysLate * ratePerDay;
}
//# sourceMappingURL=fine-calculator.js.map