import { useEffect, useState } from 'react'

const DEBOUNCE_MS = 400

export default function SearchBar({ onSearch }) {
  const [query, setQuery] = useState('')

  // Debounce: wait for a pause in typing before reporting the query upward.
  // The cleanup cancels the previous timer on every keystroke, so only a
  // timer that survives DEBOUNCE_MS uninterrupted ever fires.
  useEffect(() => {
    const timer = setTimeout(() => onSearch(query), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [query, onSearch])

  return (
    <div className="relative">
      <label htmlFor="book-search" className="sr-only">
        Search by title or author
      </label>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" />
      </svg>
      <input
        id="book-search"
        type="search"
        placeholder="Search by title or author..."
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        className="w-full rounded-lg border border-stone-300 bg-white py-3 pl-10 pr-4 text-stone-900 placeholder:text-stone-400 focus:border-stone-900 focus:outline-none focus:ring-2 focus:ring-stone-900/20"
      />
    </div>
  )
}
