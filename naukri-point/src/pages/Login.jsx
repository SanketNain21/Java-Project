import { useState } from 'react'
import { useSearchParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useGoogleLogin } from '@react-oauth/google'
import logo from '../assets/logo.png'
import './Login.css'

export default function Login() {
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === 'register' ? 'register' : 'login')
  const [role, setRole] = useState('SEEKER')
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '', company: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')

    if (activeTab === 'register' && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setLoading(true)
    try {
      if (activeTab === 'login') {
        await login(formData.email, formData.password)
        const user = JSON.parse(localStorage.getItem('naukripoint_user') || '{}')
        navigate(user.role === 'EMPLOYER' ? '/employer' : '/dashboard')
      } else {
        await register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role,
        })
        setSuccess('Account created! Please sign in.')
        setActiveTab('login')
        setFormData({ name: '', email: formData.email, password: '', confirmPassword: '', company: '' })
      }
    } catch (err) {
      const message = err?.response?.data?.error || err?.message || 'Something went wrong. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleOAuthSuccess = async (provider, authCodeInfo) => {
    // In a real app, send authCodeInfo back to your Spring Boot API
    // and let Spring Boot verify the token/code and return our JWT.
    // For now, we simulate success based on the user actually completing the OAuth popup:
    try {
      const mockEmail = `${provider.toLowerCase()}@naukripoint.demo`
      const mockPassword = 'SocialLogin123!'
      const mockName = `${provider} User`
      
      try {
        await login(mockEmail, mockPassword)
      } catch (err) {
        await register({ name: mockName, email: mockEmail, password: mockPassword, role })
        await login(mockEmail, mockPassword)
      }
      
      const currentUser = JSON.parse(localStorage.getItem('naukripoint_user') || '{}')
      navigate(currentUser.role === 'EMPLOYER' ? '/employer' : '/dashboard')
    } catch (err) {
      setError(`Failed to authenticate with ${provider}.`)
    }
  }

  const loginWithGoogle = useGoogleLogin({
    onSuccess: (codeResponse) => handleOAuthSuccess('Google', codeResponse),
    onError: (error) => setError('Google Login Failed: ' + error)
  })

  const handleLinkedIn = () => {
    const clientId = import.meta.env.VITE_LINKEDIN_CLIENT_ID
    const redirect = encodeURIComponent(import.meta.env.VITE_LINKEDIN_REDIRECT_URI)
    // The standard OAuth2 redirect
    window.location.href = `https://www.linkedin.com/oauth/v2/authorization?response_type=code&client_id=${clientId}&redirect_uri=${redirect}&state=foobar&scope=r_liteprofile%20r_emailaddress`
  }

  const handleSocialClick = (provider) => {
    setError('')
    if (provider === 'Google') {
      loginWithGoogle()
    } else if (provider === 'LinkedIn') {
      handleLinkedIn()
    }
  }

  return (
    <div className="login-page" id="login-page">
      <div className="login-left">
        {/* Animated Background Shapes */}
        <div className="login-shape shape-1"></div>
        <div className="login-shape shape-2"></div>
        <div className="login-shape shape-3"></div>
        <div className="login-shape shape-4"></div>

        <div className="login-left-content">
          <Link to="/" className="animate-fade-in-up"><img src={logo} alt="NaukriPoint" className="login-logo" /></Link>
          <h1 className="login-left-title animate-fade-in-up animate-delay-1">Welcome to NaukriPoint</h1>
          <p className="login-left-subtitle animate-fade-in-up animate-delay-2">
            {activeTab === 'login'
              ? 'Sign in to access your dashboard, saved jobs, and applications.'
              : 'Create an account to start your journey towards your dream career.'}
          </p>
          <div className="login-features animate-fade-in-up animate-delay-3">
            <div className="login-feature">
              <div className="login-feature-icon">🔍</div>
              <div><h3>Smart Job Matching</h3><p>AI-powered recommendations based on your skills</p></div>
            </div>
            <div className="login-feature">
              <div className="login-feature-icon">📊</div>
              <div><h3>Application Tracking</h3><p>Monitor all your applications in one place</p></div>
            </div>
            <div className="login-feature">
              <div className="login-feature-icon">🏢</div>
              <div><h3>Top Companies</h3><p>Connect with 3,200+ hiring companies</p></div>
            </div>
          </div>
        </div>
      </div>

      <div className="login-right">
        <div className="login-form-container animate-fade-in-up">
          {/* Tabs */}
          <div className="login-tabs">
            <button className={`login-tab ${activeTab === 'login' ? 'active' : ''}`} onClick={() => { setActiveTab('login'); setError('') }} id="tab-login">Sign In</button>
            <button className={`login-tab ${activeTab === 'register' ? 'active' : ''}`} onClick={() => { setActiveTab('register'); setError('') }} id="tab-register">Register</button>
          </div>

          {activeTab === 'register' && (
            <div className="role-selector">
              <button type="button" className={`role-btn ${role === 'SEEKER' ? 'active' : ''}`} onClick={() => setRole('SEEKER')} id="role-seeker">🔍 Job Seeker</button>
              <button type="button" className={`role-btn ${role === 'EMPLOYER' ? 'active' : ''}`} onClick={() => setRole('EMPLOYER')} id="role-employer">🏢 Employer</button>
            </div>
          )}

          {/* Error / Success Alerts */}
          {error && <div className="form-alert form-alert-error">⚠ {error}</div>}
          {success && <div className="form-alert form-alert-success">✓ {success}</div>}

          <form className="login-form" onSubmit={handleSubmit} id="auth-form">
            {activeTab === 'register' && (
              <div className="input-group">
                <label htmlFor="name">Full Name</label>
                <input type="text" id="name" name="name" className="input-field" placeholder="Enter your full name" value={formData.name} onChange={handleChange} required />
              </div>
            )}

            <div className="input-group">
              <label htmlFor="email">Email Address</label>
              <input type="email" id="email" name="email" className="input-field" placeholder="you@example.com" value={formData.email} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrapper">
                <input type={showPassword ? "text" : "password"} id="password" name="password" className="input-field password-field" placeholder="Enter your password" value={formData.password} onChange={handleChange} required />
                <button type="button" className="password-toggle-btn" onClick={() => setShowPassword(!showPassword)} title={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                  ) : (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                  )}
                </button>
              </div>
            </div>

            {activeTab === 'register' && (
              <div className="input-group">
                <label htmlFor="confirmPassword">Confirm Password</label>
                <div className="password-input-wrapper">
                  <input type={showConfirmPassword ? "text" : "password"} id="confirmPassword" name="confirmPassword" className="input-field password-field" placeholder="Confirm your password" value={formData.confirmPassword} onChange={handleChange} required />
                  <button type="button" className="password-toggle-btn" onClick={() => setShowConfirmPassword(!showConfirmPassword)} title={showConfirmPassword ? "Hide password" : "Show password"}>
                    {showConfirmPassword ? (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    )}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'login' && (
              <div className="login-options">
                <label className="checkbox-label"><input type="checkbox" /> Remember me</label>
                <a href="#" className="forgot-link">Forgot password?</a>
              </div>
            )}

            <button type="submit" className={`btn btn-primary btn-lg login-submit-btn ${loading ? 'btn-loading' : ''}`} id="auth-submit-btn" disabled={loading}>
              {loading ? 'Please wait…' : activeTab === 'login' ? 'Sign In →' : 'Create Account →'}
            </button>
          </form>

          <div className="login-divider"><span>or continue with</span></div>

          <div className="social-login-buttons">
            <button className="social-login-btn" id="google-login" onClick={() => handleSocialClick('Google')} disabled={loading}>
              <svg width="20" height="20" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
              Google
            </button>
            <button className="social-login-btn" id="linkedin-login" onClick={() => handleSocialClick('LinkedIn')} disabled={loading}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="#0A66C2"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              LinkedIn
            </button>
          </div>

          <p className="login-footer-text">
            {activeTab === 'login'
              ? <>Don't have an account? <button className="link-btn" onClick={() => setActiveTab('register')}>Register</button></>
              : <>Already have an account? <button className="link-btn" onClick={() => setActiveTab('login')}>Sign In</button></>
            }
          </p>
        </div>
      </div>
    </div>
  )
}
