import { useCallback, useRef, useState } from 'react'
import BookGrid from '../components/BookGrid.jsx'
import SearchBar from '../components/SearchBar.jsx'
import GenreFilter from '../components/GenreFilter.jsx'
import SortSelect from '../components/SortSelect.jsx'

// HomePage owns the filter state shared by its children ("lifting state up"):
// SearchBar, GenreFilter and SortSelect report changes up through callbacks,
// and BookGrid receives the current values as props and fetches with them.
// None of the children know about each other.
export default function HomePage() {
  const [search, setSearch] = useState('')
  const [genreId, setGenreId] = useState(null)
  const [sortBy, setSortBy] = useState('title')
  const [page, setPage] = useState(1)
  const [searchResetKey, setSearchResetKey] = useState(0)
  const lastSearch = useRef('')

  // useCallback keeps this function's identity stable, so SearchBar's
  // debounce effect only re-runs when the typed text changes.
  const handleSearch = useCallback((value) => {
    const next = value.trim()
    // SearchBar also reports its initial empty text after the debounce delay.
    // Ignore reports that change nothing, so they can't bounce the user
    // back to page 1 after they have already started paging.
    if (next === lastSearch.current) return
    lastSearch.current = next
    setSearch(next)
    setPage(1) // a genuinely new search starts from the first page
  }, [])

  const handleGenre = (id) => {
    setGenreId(id)
    setPage(1)
  }

  const handleSort = (value) => {
    setSortBy(value)
    setPage(1)
  }

  const handlePageChange = (nextPage) => {
    setPage(nextPage)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleClearFilters = () => {
    lastSearch.current = ''
    setSearch('')
    setGenreId(null)
    setPage(1)
    setSearchResetKey((k) => k + 1) // remounts SearchBar so its input empties too
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold text-stone-900 sm:text-4xl">
          Library Catalogue
        </h1>
        <p className="mt-2 text-stone-600">
          Browse the collection, or search by title or author.
        </p>
      </div>

      <div className="mb-8 space-y-4">
        <SearchBar key={searchResetKey} onSearch={handleSearch} />
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <GenreFilter selectedGenreId={genreId} onSelect={handleGenre} />
          <SortSelect value={sortBy} onChange={handleSort} />
        </div>
      </div>

      <BookGrid
        genreId={genreId}
        search={search}
        sortBy={sortBy}
        page={page}
        onPageChange={handlePageChange}
        onClearFilters={handleClearFilters}
      />
    </div>
  )
}
