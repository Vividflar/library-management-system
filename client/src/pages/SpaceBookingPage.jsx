import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import FormField from '../components/FormField.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { authConfig } from '../lib/authConfig.js'
import { getErrorMessage } from '../lib/apiErrors.js'
import { formatDate } from '../lib/format.js'

const API = import.meta.env.VITE_API_URL
const EMPTY_FORM = { spaceId: '', date: '', startTime: '', endTime: '' }

// Today as YYYY-MM-DD in the user's own time zone (what <input type="date"> expects)
function todayString() {
  const d = new Date()
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

export default function SpaceBookingPage() {
  const { user, token, signOut } = useAuth()
  const [spaces, setSpaces] = useState([])
  const [spacesStatus, setSpacesStatus] = useState('loading')
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const [booking, setBooking] = useState(null)

  // The dropdown's options come from the API
  useEffect(() => {
    const controller = new AbortController()
    axios
      .get(`${API}/spaces`, { signal: controller.signal })
      .then((res) => {
        setSpaces(res.data)
        setSpacesStatus('ready')
      })
      .catch((err) => {
        if (!axios.isCancel(err)) setSpacesStatus('error')
      })
    return () => controller.abort()
  }, [])

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const validate = () => {
    const found = {}
    if (!form.spaceId) found.spaceId = 'Choose a study space.'
    if (!form.date) found.date = 'Choose a date.'
    else if (form.date < todayString()) found.date = 'That date has already passed.'
    if (!form.startTime) found.startTime = 'Choose a start time.'
    if (!form.endTime) found.endTime = 'Choose an end time.'
    else if (form.startTime && form.endTime <= form.startTime) {
      found.endTime = 'The end time must be after the start time.'
    }
    return found
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const found = validate()
    setErrors(found)
    setSubmitError(null)
    if (Object.keys(found).length > 0) return

    setSubmitting(true)
    try {
      const res = await axios.post(
        `${API}/bookings`,
        {
          spaceId: Number(form.spaceId),
          date: form.date,
          startTime: form.startTime,
          endTime: form.endTime,
        },
        authConfig(token),
      )
      setBooking(res.data)
    } catch (err) {
      if (err.response?.status === 401) {
        signOut() // the session expired; ProtectedRoute sends them to /login
        return
      }
      // A 409 means someone already has that slot: keep the form so they can adjust it
      setSubmitError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setForm(EMPTY_FORM)
    setErrors({})
    setSubmitError(null)
    setBooking(null)
  }

  if (booking) {
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="font-serif text-3xl font-semibold text-stone-900">Booking confirmed</h1>
        <div role="status" className="mt-6 rounded-lg border border-emerald-200 bg-emerald-50 p-6">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-sm">
            <dt className="text-stone-600">Space</dt>
            <dd className="font-medium text-stone-900">{booking.space.name}</dd>
            <dt className="text-stone-600">Date</dt>
            <dd className="text-stone-900">{formatDate(booking.date)}</dd>
            <dt className="text-stone-600">Time</dt>
            <dd className="text-stone-900">
              {booking.startTime} to {booking.endTime}
            </dd>
          </dl>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-md border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900"
          >
            Book another space
          </button>
          <Link
            to="/my-activity"
            className="rounded-md bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2"
          >
            View my bookings
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Book a study space</h1>
      <p className="mt-2 text-stone-600">
        {user ? `Booking as ${user.name}. ` : ''}Pick a space and a time that works for you.
      </p>

      {spacesStatus === 'error' && (
        <p role="alert" className="mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
          We couldn&apos;t load the list of study spaces. Check that the API is running and refresh.
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <FormField
          as="select"
          label="Study space"
          name="spaceId"
          value={form.spaceId}
          onChange={handleChange}
          error={errors.spaceId}
          disabled={spacesStatus !== 'ready'}
        >
          <option value="">
            {spacesStatus === 'loading' ? 'Loading spaces…' : 'Select a study space'}
          </option>
          {spaces.map((space) => (
            <option key={space.id} value={space.id}>
              {space.name} ({space.capacity} {space.capacity === 1 ? 'seat' : 'seats'})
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

        {submitError && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
            {submitError}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-stone-900 px-4 py-2.5 font-medium text-white transition hover:bg-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Booking…' : 'Request booking'}
        </button>
      </form>
    </div>
  )
}
