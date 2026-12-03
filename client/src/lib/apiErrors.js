// Turns an axios error into a short, friendly message for the user.
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (!err.response) {
    return "We couldn't reach the library server. Check that the API is running and try again."
  }

  const { status, data } = err.response
  if (status === 429) return 'Too many attempts. Please wait a minute and try again.'
  if (status === 401) return 'Incorrect email or password.'
  if (status === 403) return "You don't have permission to do that."
  if (status === 409) return data?.message ?? 'That already exists.'

  // Nest's ValidationPipe returns an array of messages for 400 errors
  if (Array.isArray(data?.message)) return data.message.join(' ')
  if (typeof data?.message === 'string') return data.message
  return fallback
}
