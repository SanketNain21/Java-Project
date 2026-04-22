import api from './api'

const authService = {
  // Register a new user (seeker or employer)
  register: async (userData) => {
    const response = await api.post('/auth/register', {
      name: userData.name,
      email: userData.email,
      password: userData.password,
      role: userData.role || 'SEEKER',
    })
    return response.data
  },

  // Login and store token
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password })
    if (response.data.token) {
      localStorage.setItem('naukripoint_token', response.data.token)
      localStorage.setItem('naukripoint_user', JSON.stringify({
        id: response.data.userId,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role,
      }))
    }
    return response.data
  },

  // Logout — clear stored data
  logout: () => {
    localStorage.removeItem('naukripoint_token')
    localStorage.removeItem('naukripoint_user')
  },

  // Get current user from localStorage
  getCurrentUser: () => {
    const user = localStorage.getItem('naukripoint_user')
    return user ? JSON.parse(user) : null
  },

  // Check if user is logged in
  isLoggedIn: () => {
    return !!localStorage.getItem('naukripoint_token')
  },

  // Get stored token
  getToken: () => {
    return localStorage.getItem('naukripoint_token')
  },
}

export default authService
