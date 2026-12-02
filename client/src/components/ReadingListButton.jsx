import { useReadingList } from '../context/ReadingListContext.jsx'

function BookmarkIcon({ filled }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
    </svg>
  )
}

// Adds a book to the reading list, or removes it if it's already there.
// variant="icon" is the small round button on a book card; "full" is the labelled one.
export default function ReadingListButton({ book, variant = 'full' }) {
  const { readingList, dispatch } = useReadingList()
  const inList = readingList.some((b) => b.id === book.id)

  const toggle = () =>
    inList
      ? dispatch({ type: 'REMOVE_BOOK', payload: book.id })
      : dispatch({ type: 'ADD_BOOK', payload: book })

  if (variant === 'icon') {
    return (
      <button
        type="button"
        onClick={toggle}
        aria-pressed={inList}
        aria-label={`${inList ? 'Remove' : 'Add'} ${book.title} ${inList ? 'from' : 'to'} reading list`}
        className={`flex h-9 w-9 items-center justify-center rounded-full shadow transition focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 ${
          inList
            ? 'bg-stone-900 text-white hover:bg-stone-700'
            : 'bg-white/95 text-stone-700 hover:bg-white hover:text-stone-900'
        }`}
      >
        <BookmarkIcon filled={inList} />
      </button>
    )
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={inList}
      className={`inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 ${
        inList
          ? 'border-stone-900 bg-stone-900 text-white hover:bg-stone-700'
          : 'border-stone-300 bg-white text-stone-800 hover:bg-stone-100'
      }`}
    >
      <BookmarkIcon filled={inList} />
      {inList ? 'On your reading list (remove)' : 'Add to reading list'}
    </button>
  )
}
