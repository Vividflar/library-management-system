import { Link } from 'react-router-dom'

export default function Header() {
  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="flex items-center gap-2 rounded font-serif text-xl font-semibold text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path d="M4 19.5V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2Zm0 0A2 2 0 0 0 6 21h13" />
          </svg>
          Library
        </Link>
      </div>
    </header>
  )
}
