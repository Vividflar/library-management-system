import { Link } from 'react-router-dom'
import BookCover from './BookCover.jsx'
import AvailabilityBadge from './AvailabilityBadge.jsx'
import ReadingListButton from './ReadingListButton.jsx'

export default function BookCard({ book }) {
  return (
    // The reading list button is a sibling of the Link, not inside it:
    // a button nested in a link is invalid HTML and confuses keyboards and screen readers.
    <div className="relative">
      <Link
        to={`/books/${book.id}`}
        className="group flex flex-col gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
      >
        <BookCover
          book={book}
          className="transition duration-200 group-hover:-translate-y-1 group-hover:shadow-lg"
        />
        <div>
          {book.genre && (
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
              {book.genre.name}
            </p>
          )}
          <h3 className="line-clamp-2 font-serif text-base font-semibold leading-snug text-stone-900 group-hover:underline">
            {book.title}
          </h3>
          <p className="text-sm text-stone-600">{book.author}</p>
          <div className="mt-2">
            <AvailabilityBadge
              available={book.availableCopies}
              total={book.totalCopies}
            />
          </div>
        </div>
      </Link>
      <div className="absolute right-2 top-2">
        <ReadingListButton book={book} variant="icon" />
      </div>
    </div>
  )
}
