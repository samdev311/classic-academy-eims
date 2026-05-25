/** Map API/network errors to user-friendly login/signup messages */
export function getAuthError(err, fallback = 'Something went wrong. Please try again.') {
  if (!err) return fallback;

  if (!err.response) {
    if (err.code === 'ERR_NETWORK' || err.message === 'Network Error') {
      return 'Cannot reach the server. Start the backend (cd backend && npm run dev) on port 5000.';
    }
    return 'Network error. Check your connection and try again.';
  }

  const { status, data } = err.response;
  const msg = data?.message;

  if (status === 400) return msg || 'Please check your input and try again.';
  if (status === 401) return msg || 'Invalid username or password.';
  if (status === 403) return msg || 'Access denied. Your account may be deactivated.';
  if (status === 409) return msg || 'This account already exists.';
  if (status === 503) return msg || 'Service unavailable. Check that MySQL is running.';
  if (status >= 500) return msg || 'Server error. Please try again later.';

  return msg || fallback;
}
