import { useState } from 'react'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'

// A small hardcoded list for now. Next week these come from the real backend.
const SPACES = [
  { id: '1', name: 'Room A', seats: 4 },
  { id: '2', name: 'Room B', seats: 6 },
  { id: '3', name: 'Quiet Study Pod', seats: 1 },
  { id: '4', name: 'Group Study Room', seats: 8 },
]

const EMPTY_FORM = { spaceId: '', date: '', startTime: '', endTime: '' }

// Today as YYYY-MM-DD in the user's own time zone (what <input type="date"> expects)
function todayString() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export default function SpaceBookingPage() {
  const { user } = useAuth()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [request, setRequest] = useState(null)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const found = {}
    if (!form.spaceId) found.spaceId = 'Choose a study space.'
    if (!form.date) found.date = 'Choose a date.'
    else if (form.date < todayString()) found.date = "That date has already passed."
    if (!form.startTime) found.startTime = 'Choose a start time.'
    if (!form.endTime) found.endTime = 'Choose an end time.'
    else if (form.startTime && form.endTime <= form.startTime) {
      found.endTime = 'The end time must be after the start time.'
    }
    return found
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    if (Object.keys(found).length > 0) return

    // Next week this will POST `form` to the API (with the user's token).
    setRequest({ ...form, space: SPACES.find((s) => s.id === form.spaceId) })
  }

  const reset = () => {
    setForm(EMPTY_FORM)
    setErrors({})
    setRequest(null)
  }

  if (request) {
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="font-serif text-3xl font-semibold text-stone-900">Request ready</h1>
        <div role="status" className="mt-6 rounded-lg border border-stone-200 bg-white p-6">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="text-stone-500">Space</dt>
            <dd className="font-medium text-stone-900">
              {request.space.name} ({request.space.seats} {request.space.seats === 1 ? 'seat' : 'seats'})
            </dd>
            <dt className="text-stone-500">Date</dt>
            <dd className="text-stone-900">{request.date}</dd>
            <dt className="text-stone-500">Time</dt>
            <dd className="text-stone-900">
              {request.startTime} to {request.endTime}
            </dd>
          </dl>
        </div>
        <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          This request hasn&apos;t been sent yet. Live booking, with a check for clashes, is
          connected in the next stage of the project.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
        >
          Make another request
        </button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Book a study space</h1>
      <p className="mt-2 text-stone-600">
        {user ? `Booking as ${user.name}. ` : ''}Pick a space and a time that works for you.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <FormField
          as="select"
          label="Study space"
          name="spaceId"
          value={form.spaceId}
          onChange={handleChange}
          error={errors.spaceId}
        >
          <option value="">Select a study space</option>
          {SPACES.map((space) => (
            <option key={space.id} value={space.id}>
              {space.name} ({space.seats} {space.seats === 1 ? 'seat' : 'seats'})
            </option>
          ))}
        </FormField>

        <FormField
          label="Date"
          name="date"
          type="date"
          min={todayString()}
          value={form.date}
          onChange={handleChange}
          error={errors.date}
        />

        <div className="grid grid-cols-2 gap-4">
          <FormField
            label="Start time"
            name="startTime"
            type="time"
            value={form.startTime}
            onChange={handleChange}
            error={errors.startTime}
          />
          <FormField
            label="End time"
            name="endTime"
            type="time"
            value={form.endTime}
            onChange={handleChange}
            error={errors.endTime}
          />
        </div>

        <button
          type="submit"
          className="w-full rounded-md bg-stone-900 px-4 py-2.5 font-medium text-white transition hover:bg-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
        >
          Request booking
        </button>
      </form>
    </div>
  )
}
