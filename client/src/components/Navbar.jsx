import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useReadingList } from '../context/ReadingListContext.jsx'

const linkClass = ({ isActive }) =>
  `rounded px-2 py-1 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
    isActive ? 'text-stone-900 underline underline-offset-4' : 'text-stone-600 hover:text-stone-900'
  }`

export default function Navbar() {
  const { readingList } = useReadingList()
  const { user, isAuthenticated, signOut } = useAuth()
  const count = readingList.length
  const isLibrarian = user?.role === 'LIBRARIAN'

  return (
    <header className="border-b border-stone-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4 sm:px-6">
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

        <nav aria-label="Main" className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <NavLink to="/" end className={linkClass}>
            Catalogue
          </NavLink>
          <NavLink to="/reading-list" className={linkClass}>
            Reading list
            <span
              data-testid="reading-list-count"
              aria-label={`${count} ${count === 1 ? 'book' : 'books'} on your reading list`}
              className="ml-1.5 inline-flex min-w-5 items-center justify-center rounded-full bg-stone-900 px-1.5 text-xs font-semibold text-white"
            >
              {count}
            </span>
          </NavLink>
          <NavLink to="/booking" className={linkClass}>
            Book a space
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/my-activity" className={linkClass}>
              My activity
            </NavLink>
          )}
          {isLibrarian && (
            <NavLink to="/admin" className={linkClass}>
              Admin
            </NavLink>
          )}

          <span className="mx-2 hidden h-5 w-px bg-stone-300 sm:inline-block" aria-hidden="true" />

          {isAuthenticated ? (
            <>
              {user && <span className="text-sm text-stone-600">Hi, {user.name}</span>}
              <button
                type="button"
                onClick={signOut}
                className="rounded px-2 py-1 text-sm font-medium text-stone-600 hover:text-stone-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>
                Log in
              </NavLink>
              <Link
                to="/register"
                className="rounded-md bg-stone-900 px-3 py-1.5 text-sm font-medium text-white hover:bg-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}
