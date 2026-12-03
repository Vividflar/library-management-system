import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// For librarian-only pages. Like ProtectedRoute this is only a convenience:
// the API's RolesGuard is what actually refuses non-librarians.
export default function AdminRoute({ children }) {
  const { token, user } = useAuth()
  const location = useLocation()

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!user) {
    return (
      <p role="status" className="py-10 text-center text-stone-600">
        Checking your access…
      </p>
    )
  }

  if (user.role !== 'LIBRARIAN') {
    return (
      <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-8 text-center">
        <p className="font-serif text-lg font-semibold text-rose-900">Librarians only</p>
        <p className="mt-1 text-sm text-rose-800">
          Your account doesn&apos;t have access to this page.
        </p>
      </div>
    )
  }

  return children
}
