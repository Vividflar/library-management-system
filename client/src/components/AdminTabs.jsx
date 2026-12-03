import { NavLink } from 'react-router-dom'

const tabClass = ({ isActive }) =>
  `rounded-md px-4 py-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 ${
    isActive ? 'bg-stone-900 text-white' : 'text-stone-700 hover:bg-stone-100'
  }`

export default function AdminTabs() {
  return (
    <nav aria-label="Librarian dashboard" className="mb-6 flex gap-2">
      <NavLink to="/admin/borrow-requests" className={tabClass}>
        Borrow requests
      </NavLink>
      <NavLink to="/admin/bookings" className={tabClass}>
        Bookings
      </NavLink>
    </nav>
  )
}
