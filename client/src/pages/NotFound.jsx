import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="py-16 text-center">
      <h1 className="font-serif text-3xl font-semibold text-stone-900">
        Page not found
      </h1>
      <p className="mt-2 text-stone-600">That address doesn&apos;t exist in the library.</p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
      >
        Back to catalogue
      </Link>
    </div>
  )
}
