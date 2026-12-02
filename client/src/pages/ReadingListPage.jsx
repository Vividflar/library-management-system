import { useState } from 'react'
import { Link } from 'react-router-dom'
import BookCover from '../components/BookCover.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useReadingList } from '../context/ReadingListContext.jsx'

export default function ReadingListPage() {
  const { readingList, dispatch } = useReadingList()
  const { isAuthenticated } = useAuth()
  const [confirmingClear, setConfirmingClear] = useState(false)

  const count = readingList.length

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-stone-900 sm:text-4xl">
            Reading list
          </h1>
          <p className="mt-2 text-stone-600">
            {count === 0
              ? 'Books you save will appear here.'
              : `${count} ${count === 1 ? 'book' : 'books'} saved.`}
          </p>
        </div>

        {count > 0 &&
          (confirmingClear ? (
            <div className="flex items-center gap-3" role="group" aria-label="Confirm clearing the list">
              <span className="text-sm text-stone-700">Remove all {count} books?</span>
              <button
                type="button"
                onClick={() => {
                  dispatch({ type: 'CLEAR_LIST' })
                  setConfirmingClear(false)
                }}
                className="rounded-md bg-rose-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-rose-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-900 focus-visible:ring-offset-2"
              >
                Yes, clear
              </button>
              <button
                type="button"
                onClick={() => setConfirmingClear(false)}
                className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmingClear(true)}
              className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
            >
              Clear list
            </button>
          ))}
      </div>

      {!isAuthenticated && count > 0 && (
        <p className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          You&apos;re browsing as a guest.{' '}
          <Link to="/login" className="font-medium underline underline-offset-2">
            Log in
          </Link>{' '}
          and this list will be added to your account.
        </p>
      )}

      {count === 0 ? (
        <div className="rounded-lg border border-dashed border-stone-300 p-10 text-center">
          <p className="font-serif text-lg font-semibold text-stone-900">Your list is empty</p>
          <p className="mt-1 text-sm text-stone-600">
            Use the bookmark button on any book to save it for later.
          </p>
          <Link
            to="/"
            className="mt-4 inline-block rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
          >
            Browse the catalogue
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
          {readingList.map((book) => (
            <li key={book.id} className="flex items-center gap-4 p-4">
              <div className="w-16 shrink-0">
                <BookCover book={book} />
              </div>
              <div className="min-w-0 flex-1">
                {book.genre && (
                  <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                    {book.genre.name}
                  </p>
                )}
                <Link
                  to={`/books/${book.id}`}
                  className="block truncate font-serif text-lg font-semibold text-stone-900 hover:underline"
                >
                  {book.title}
                </Link>
                <p className="text-sm text-stone-600">{book.author}</p>
              </div>
              <button
                type="button"
                onClick={() => dispatch({ type: 'REMOVE_BOOK', payload: book.id })}
                aria-label={`Remove ${book.title} from reading list`}
                className="rounded-md border border-stone-300 bg-white px-3 py-1.5 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
