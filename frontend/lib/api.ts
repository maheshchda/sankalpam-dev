import axios from 'axios'

// Default to local backend on port 8000 unless overridden by env
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
  }
  return config
})

// Handle token expiration (don't redirect on login endpoint 401 so user sees error)
// Pages anyone can open without logging in. An expired token must not push visitors off these.
const PUBLIC_PATHS = [
  '/login', '/register', '/forgot-password', '/reset-password', '/verify', '/admin/login', '/rsvp',
  '/pooja-calendar', '/pooja-items', '/pooja-readiness',
  '/about-sankalpam', '/about-us', '/contact-us', '/privacy-policy', '/invitations',
]
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      const isLoginRequest = error.config?.url?.includes('/api/auth/login')
      const pathname = window.location.pathname
      const isPublicPage = pathname === '/' || PUBLIC_PATHS.some(p => pathname === p || pathname.startsWith(p + '/'))
      if (!isLoginRequest) {
        localStorage.removeItem('access_token')
        if (!isPublicPage) {
          // Bring the user back to the same page after they log in again
          // reason=expired lets the login page say why they are there
          const back = encodeURIComponent(pathname + window.location.search)
          window.location.href = `/login?returnUrl=${back}&reason=expired`
        }
      }
    }
    return Promise.reject(error)
  }
)

export default api

