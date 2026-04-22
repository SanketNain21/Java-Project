import { createContext, useContext, useState, useEffect } from 'react'
import authService from '../services/authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Initialize user from localStorage on mount
  useEffect(() => {
    const savedUser = authService.getCurrentUser()
    if (savedUser) {
      setUser(savedUser)
    }
    setLoading(false)
  }, [])

  // Login
  const login = async (email, password) => {
    const data = await authService.login(email, password)
    setUser({
      id: data.userId,
      name: data.name,
      email: data.email,
      role: data.role,
    })
    return data
  }

  // Register
  const register = async (userData) => {
    const data = await authService.register(userData)
    return data
  }

  // Logout
  const logout = () => {
    authService.logout()
    setUser(null)
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    isLoggedIn: !!user,
    isSeeker: user?.role === 'SEEKER',
    isEmployer: user?.role === 'EMPLOYER',
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export default AuthContext
