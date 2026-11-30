import { useState } from 'react'

// Full class names (not built dynamically) so Tailwind can see and generate them.
const PALETTES = [
  'bg-emerald-800 text-emerald-50',
  'bg-indigo-800 text-indigo-50',
  'bg-rose-800 text-rose-50',
  'bg-amber-700 text-amber-50',
  'bg-sky-800 text-sky-50',
  'bg-fuchsia-800 text-fuchsia-50',
  'bg-teal-800 text-teal-50',
]

// Shows the book's cover image when it has one, otherwise a typographic
// placeholder coloured by genre so books in the same genre look related.
export default function BookCover({ book, className = '' }) {
  const [imageFailed, setImageFailed] = useState(false)
  const showImage = book.coverImage && !imageFailed
  const palette = PALETTES[(book.genreId ?? book.id) % PALETTES.length]

  return (
    <div
      className={`relative aspect-[2/3] overflow-hidden rounded-md shadow-sm ${className}`}
    >
      {showImage ? (
        <img
          src={book.coverImage}
          alt={`Cover of ${book.title}`}
          loading="lazy"
          onError={() => setImageFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div
          className={`flex h-full flex-col justify-between p-4 ${palette}`}
          aria-hidden="true"
        >
          <span className="h-1 w-8 rounded bg-current opacity-60" />
          <div>
            <p className="line-clamp-4 font-serif text-lg font-semibold leading-tight">
              {book.title}
            </p>
            <p className="mt-2 line-clamp-2 text-xs uppercase tracking-wide opacity-80">
              {book.author}
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
