export default function SortSelect({ value, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="book-sort" className="text-sm text-stone-600">
        Sort by
      </label>
      <select
        id="book-sort"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="rounded-md border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/20"
      >
        <option value="title">Title (A–Z)</option>
        <option value="author">Author (A–Z)</option>
      </select>
    </div>
  )
}
