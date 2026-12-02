import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext.jsx'
import FormField from '../components/FormField.jsx'
import { getErrorMessage } from '../lib/apiErrors.js'

export default function LoginPage() {
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const { token, signIn } = useAuth()
  const location = useLocation()

  // Where to go after logging in: the page they were sent away from, or home
  const from = location.state?.from?.pathname ?? '/'
  const notice = location.state?.notice

  // Already logged in (or just logged in): leave this page
  if (token) return <Navigate to={from} replace />

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault() // without this the browser reloads the page and wipes React's state
    setSubmitting(true)
    setError(null)

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, formData)
      // Stores the JWT in localStorage and loads the profile; the re-render
      // then sees a token and the <Navigate> above sends the user on.
      await signIn(res.data.access_token)
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Log in</h1>
      <p className="mt-2 text-stone-600">
        {location.state?.from
          ? 'Please log in to continue.'
          : 'Welcome back. Log in to manage your reading list and bookings.'}
      </p>

      {notice && (
        <p role="status" className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
          {notice}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate={false}>
        <FormField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={formData.email}
          onChange={handleChange}
        />
        <FormField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={formData.password}
          onChange={handleChange}
        />

        {error && (
          <p role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-md bg-stone-900 px-4 py-2.5 font-medium text-white transition hover:bg-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-stone-900 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-sm text-stone-600">
        New here?{' '}
        <Link to="/register" className="font-medium text-stone-900 underline underline-offset-2">
          Create an account
        </Link>
      </p>
    </div>
  )
}
