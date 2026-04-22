import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import logo from '../assets/logo.png'
import './Navbar.css'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const { user, isLoggedIn, isEmployer, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setDropdownOpen(false)
  }, [location])

  const isActive = (path) => location.pathname === path

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (location.pathname === '/login') return null;

  return (
    <nav className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`} id="main-navbar">
      <div className="container navbar-inner">
        {location.pathname === '/' && (
          <Link to="/" className="navbar-logo" id="navbar-logo">
            <img src={logo} alt="NaukriPoint Logo" className="navbar-logo-img" />
          </Link>
        )}

        <div className={`navbar-links ${menuOpen ? 'navbar-links-open' : ''}`} id="navbar-links">
          <Link to="/" className={`navbar-link ${isActive('/') ? 'active' : ''}`} id="nav-home">
            Home
          </Link>
          {!isEmployer && (
            <Link to="/jobs" className={`navbar-link ${isActive('/jobs') ? 'active' : ''}`} id="nav-jobs">
              Find Jobs
            </Link>
          )}
          {isLoggedIn && isEmployer && (
            <Link to="/employer" className={`navbar-link ${isActive('/employer') && location.hash !== '#post' ? 'active' : ''}`} id="nav-employers">
              Employer Dashboard
            </Link>
          )}
          {isLoggedIn && isEmployer && (
            <Link to="/employer#post" className={`navbar-link ${location.hash === '#post' ? 'active' : ''}`} id="nav-post-job">
              Post a Job
            </Link>
          )}
          {isLoggedIn && !isEmployer && (
            <Link to="/dashboard" className={`navbar-link ${isActive('/dashboard') ? 'active' : ''}`} id="nav-dashboard">
              My Dashboard
            </Link>
          )}
          {!isEmployer && (
            <Link to="/resume-builder" className={`navbar-link ${isActive('/resume-builder') ? 'active' : ''}`} id="nav-resume">
              Resume Builder
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          <button 
            onClick={toggleTheme} 
            className="theme-toggle-btn" 
            aria-label="Toggle Dark Mode"
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', marginRight: '15px', display: 'flex', alignItems: 'center', color: 'var(--text-primary)' }}
          >
            {theme === 'light' ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
            )}
          </button>
          {isLoggedIn ? (
            <div className="navbar-user-menu">
              <button
                className="navbar-user-btn"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                id="user-menu-btn"
              >
                <div className="navbar-avatar">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
                <span className="navbar-user-name">{user.name?.split(' ')[0]}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="6 9 12 15 18 9"/>
                </svg>
              </button>

              {dropdownOpen && (
                <div className="navbar-dropdown" id="user-dropdown">
                  <div className="navbar-dropdown-header">
                    <strong>{user.name}</strong>
                    <span>{user.email}</span>
                    <span className="navbar-dropdown-role">{user.role}</span>
                  </div>
                  <div className="navbar-dropdown-divider"></div>
                  <Link to={isEmployer ? '/employer' : '/dashboard'} className="navbar-dropdown-item">
                    📊 Dashboard
                  </Link>
                  <Link to={isEmployer ? '/employer#profile' : '/dashboard#profile'} className="navbar-dropdown-item">
                    👤 My Profile
                  </Link>
                  {!isEmployer && (
                    <Link to="/resume-builder" className="navbar-dropdown-item">
                      📄 Resume Builder
                    </Link>
                  )}
                  {isEmployer && (
                    <Link to="/employer#post" className="navbar-dropdown-item">
                      ➕ Post a Job
                    </Link>
                  )}
                  <div className="navbar-dropdown-divider"></div>
                  <button className="navbar-dropdown-item logout" onClick={handleLogout} id="logout-btn">
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm" id="nav-login">Login</Link>
              <Link to="/login?tab=register" className="btn btn-primary btn-sm" id="nav-register">Register</Link>
            </>
          )}
        </div>

        <button
          className={`navbar-toggle ${menuOpen ? 'open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
          id="navbar-toggle"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  )
}
