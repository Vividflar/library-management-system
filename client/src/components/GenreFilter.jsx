import { useEffect, useState } from 'react'
import axios from 'axios'

const pillBase =
  'rounded-full border px-4 py-1.5 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2'

export default function GenreFilter({ selectedGenreId, onSelect }) {
  const [genres, setGenres] = useState([])
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const controller = new AbortController()

    axios
      .get(`${import.meta.env.VITE_API_URL}/genres`, {
        signal: controller.signal,
      })
      .then((res) => {
        setGenres(res.data)
        setStatus('ready')
      })
      .catch((err) => {
        if (!axios.isCancel(err)) setStatus('error')
      })

    return () => controller.abort()
  }, [])

  if (status === 'loading') {
    return (
      <div className="flex gap-2" aria-hidden="true">
        {[0, 1, 2, 3].map((n) => (
          <div key={n} className="h-8 w-20 animate-pulse rounded-full bg-stone-200" />
        ))}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <p className="text-sm text-stone-500">
        Genres couldn&apos;t be loaded. You can still search by title or author.
      </p>
    )
  }

  const pillClass = (active) =>
    `${pillBase} ${
      active
        ? 'border-stone-900 bg-stone-900 text-white'
        : 'border-stone-300 bg-white text-stone-700 hover:bg-stone-100'
    }`

  return (
    <div role="group" aria-label="Filter by genre" className="flex flex-wrap gap-2">
      <button
        type="button"
        aria-pressed={selectedGenreId === null}
        className={pillClass(selectedGenreId === null)}
        onClick={() => onSelect(null)}
      >
        All genres
      </button>
      {genres.map((genre) => (
        <button
          key={genre.id}
          type="button"
          aria-pressed={selectedGenreId === genre.id}
          className={pillClass(selectedGenreId === genre.id)}
          onClick={() => onSelect(genre.id)}
        >
          {genre.name}
        </button>
      ))}
    </div>
  )
}
