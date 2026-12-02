import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../context/AuthContext.jsx'
import FormField from '../components/FormField.jsx'
import { getErrorMessage } from '../lib/apiErrors.js'

const API = import.meta.env.VITE_API_URL
const MIN_PASSWORD_LENGTH = 8 // matches the API's RegisterDto

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [fieldErrors, setFieldErrors] = useState({})
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)
  const { token, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname ?? '/'

  if (token) return <Navigate to={from} replace />

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const validate = () => {
    const errors = {}
    if (!formData.name.trim()) errors.name = 'Please enter your name.'
    if (formData.password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`
    }
    if (formData.confirmPassword !== formData.password) {
      errors.confirmPassword = "The passwords don't match."
    }
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errors = validate()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return

    setSubmitting(true)
    setError(null)

    const credentials = { email: formData.email, password: formData.password }

    try {
      await axios.post(`${API}/auth/register`, {
        name: formData.name.trim(),
        ...credentials,
      })
    } catch (err) {
      setError(getErrorMessage(err))
      setSubmitting(false)
      return
    }

    // The account exists now; log straight in so the user doesn't have to retype everything.
    try {
      const res = await axios.post(`${API}/auth/login`, credentials)
      await signIn(res.data.access_token)
    } catch {
      navigate('/login', {
        replace: true,
        state: { notice: 'Your account was created. Please log in.' },
      })
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="font-serif text-3xl font-semibold text-stone-900">Create an account</h1>
      <p className="mt-2 text-stone-600">
        Join to keep your reading list with your account and book study spaces.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <FormField
          label="Name"
          name="name"
          autoComplete="name"
          required
          value={formData.name}
          onChange={handleChange}
          error={fieldErrors.name}
        />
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
          autoComplete="new-password"
          required
          hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
          value={formData.password}
          onChange={handleChange}
          error={fieldErrors.password}
        />
        <FormField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          value={formData.confirmPassword}
          onChange={handleChange}
          error={fieldErrors.confirmPassword}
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
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-sm text-stone-600">
        Already registered?{' '}
        <Link to="/login" className="font-medium text-stone-900 underline underline-offset-2">
          Log in
        </Link>
      </p>
    </div>
  )
}
