import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import JobCard from '../components/JobCard'
import jobService from '../services/jobService'
import { jobCategories } from '../data/mockData'
import useScrollReveal from '../hooks/useScrollReveal'
import './Home.css'

function AnimatedCounter({ value, suffix = '' }) {
  const [count, setCount] = useState(0)
  const ref = useRef()
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (hasAnimated.current) {
      setCount(value)
    } else {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting && !hasAnimated.current) {
            hasAnimated.current = true
            let start = 0
            const duration = 2000
            const step = value / (duration / 16)
            const timer = setInterval(() => {
              start += step
              if (start >= value) {
                setCount(value)
                clearInterval(timer)
              } else {
                setCount(Math.floor(start))
              }
            }, 16)
          }
        },
        { threshold: 0.3 }
      )
      if (ref.current) observer.observe(ref.current)
      return () => observer.disconnect()
    }
  }, [value])

  return (
    <span ref={ref}>
      {count.toLocaleString()}{suffix}
    </span>
  )
}

export default function Home() {
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchLocation, setSearchLocation] = useState('')
  const [featuredJobs, setFeaturedJobs] = useState([])
  const [categoriesData, setCategoriesData] = useState(jobCategories)
  const [topCompaniesData, setTopCompaniesData] = useState([])
  const [globalStats, setGlobalStats] = useState([
    { value: 12500, suffix: '+', label: 'Active Jobs' },
    { value: 3200, suffix: '+', label: 'Companies' },
    { value: 85000, suffix: '+', label: 'Job Seekers' },
    { value: 25000, suffix: '+', label: 'Placements' }
  ])
  const navigate = useNavigate()

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const jobs = await jobService.getAll()
        setFeaturedJobs(jobs.filter(j => j.featured).slice(0, 4))
        
        // Aggregate job categories from real jobs
        const catCounts = {}
        const companyCounts = {}
        jobs.forEach(job => {
           if ((job.status || '').toUpperCase() === 'ACTIVE' || !job.status) {
               // Company
               const companyName = job.companyName || (typeof job.company === 'string' ? job.company : job.company?.name) || 'Unknown Company'
               const logo = job.companyLogo || '🏢'
               if (!companyCounts[companyName]) {
                   companyCounts[companyName] = { name: companyName, jobs: 0, logo }
               }
               companyCounts[companyName].jobs += 1

               // Category
               const catName = job.category || 'Other'
               catCounts[catName] = (catCounts[catName] || 0) + 1
           }
        })

        // Set categories state
        setCategoriesData(jobCategories.map(cat => ({
            ...cat,
            count: catCounts[cat.name] || 0
        })))

        const sortedCompanies = Object.values(companyCounts)
           .sort((a, b) => b.jobs - a.jobs)
           .slice(0, 8)
        setTopCompaniesData(sortedCompanies)
      } catch {
        setFeaturedJobs([])
        setTopCompaniesData([])
      }
    }
    const fetchStats = async () => {
      try {
        const data = await jobService.getGlobalStats()
        if (data && data.activeJobs) {
          setGlobalStats([
            { value: data.activeJobs, suffix: '+', label: 'Active Jobs' },
            { value: data.companies, suffix: '+', label: 'Companies' },
            { value: data.jobSeekers, suffix: '+', label: 'Job Seekers' },
            { value: data.placements, suffix: '+', label: 'Placements' }
          ])
        }
      } catch (e) {
        console.error('Failed fetching stats', e)
      }
    }
    fetchFeatured()
    fetchStats()

    const intervalId = setInterval(fetchStats, 5000)
    return () => clearInterval(intervalId)
  }, [])

  // Scroll reveal refs
  const statsRef = useScrollReveal('up', 0)
  const categoriesRef = useScrollReveal('up', 100)
  const featuredRef = useScrollReveal('up', 0)
  const companiesRef = useScrollReveal('up', 100)
  const ctaRef = useScrollReveal('scale', 200)

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams()
    if (searchKeyword) params.set('keyword', searchKeyword)
    if (searchLocation) params.set('location', searchLocation)
    navigate(`/jobs?${params.toString()}`)
  }

  return (
    <div className="home-page" id="home-page">
      {/* Hero Section */}
      <section className="hero" id="hero-section">
        <div className="hero-bg">
          <div className="hero-gradient"></div>
          <div className="hero-particles">
            {[...Array(20)].map((_, i) => (
              <div key={i} className="particle" style={{
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 5}s`,
                animationDuration: `${3 + Math.random() * 4}s`
              }}></div>
            ))}
          </div>
        </div>
        <div className="container hero-content">
          <div className="hero-text animate-fade-in-up">
            <span className="hero-label">🚀 India's #1 Job Portal</span>
            <h1 className="hero-title">
              Find Your <span className="gradient-text">Dream Job</span><br />
              Start Your Journey Today
            </h1>
            <p className="hero-subtitle">
              Discover over <strong>12,500+</strong> job opportunities from <strong>3,200+</strong> companies.
              Your next career move is just a search away.
            </p>
          </div>

          <form className="hero-search glass" onSubmit={handleSearch} id="hero-search-form">
            <div className="hero-search-field">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input
                type="text"
                placeholder="Job title, keywords, or company"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                id="hero-search-keyword"
              />
            </div>
            <div className="hero-search-divider"></div>
            <div className="hero-search-field">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
              </svg>
              <input
                type="text"
                placeholder="City or state"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                id="hero-search-location"
              />
            </div>
            <button type="submit" className="btn btn-primary btn-lg hero-search-btn" id="hero-search-btn">
              Search Jobs
            </button>
          </form>

          <div className="hero-tags">
            <span className="hero-tags-label">Popular:</span>
            {['React Developer', 'Java', 'Data Scientist', 'UI/UX Designer', 'Remote'].map((tag, i) => (
              <Link key={i} to={`/jobs?keyword=${encodeURIComponent(tag)}`} className="hero-tag">{tag}</Link>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="stats-section" id="stats-section" ref={statsRef}>
        <div className="container">
          <div className="stats-grid">
            {globalStats.map((stat, i) => (
              <div key={i} className="stat-card reveal-child">
                <div className="stat-value">
                  <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                </div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="section categories-section" id="categories-section" ref={categoriesRef}>
        <div className="container">
          <h2 className="section-title">Browse by Category</h2>
          <p className="section-subtitle">Explore jobs across various industries and find the perfect role for your skill set</p>
          <div className="categories-grid">
            {categoriesData.map((cat, i) => (
              <Link
                key={i}
                to={`/jobs?category=${encodeURIComponent(cat.name)}`}
                className="category-card reveal-child"
                style={{ '--cat-color': cat.color }}
              >
                <div className="category-icon">{cat.icon}</div>
                <h3 className="category-name">{cat.name}</h3>
                <p className="category-count">{cat.count.toLocaleString()} jobs</p>
                <div className="category-arrow">→</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="section featured-section" id="featured-jobs-section" ref={featuredRef}>
        <div className="container">
          <div className="section-header-row">
            <div>
              <h2 className="section-title" style={{ textAlign: 'left' }}>Featured Jobs</h2>
              <p className="section-subtitle" style={{ textAlign: 'left', marginLeft: 0 }}>
                Handpicked opportunities from top companies
              </p>
            </div>
            <Link to="/jobs" className="btn btn-secondary" id="view-all-jobs-btn">
              View All Jobs →
            </Link>
          </div>
          <div className="featured-jobs-grid">
            {featuredJobs.map(job => (
              <div key={job.id} className="reveal-child">
                <JobCard job={job} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Companies */}
      <section className="section companies-section" id="companies-section" ref={companiesRef}>
        <div className="container">
          <h2 className="section-title">Top Companies Hiring</h2>
          <p className="section-subtitle">Join leading organizations that value talent and innovation</p>
          <div className="companies-grid">
            {topCompaniesData.length === 0 ? <p style={{color: 'var(--text-secondary)'}}>No companies available.</p> : topCompaniesData.map((company, i) => (
              <div key={i} className="company-card reveal-child">
                <div className="company-logo-large">{company.logo}</div>
                <h3 className="company-name">{company.name}</h3>
                <p className="company-jobs">{company.jobs} open positions</p>
                <Link to={`/jobs?company=${encodeURIComponent(company.name)}`} className="btn btn-ghost btn-sm">
                  View Jobs →
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section" id="cta-section" ref={ctaRef}>
        <div className="container">
          <div className="cta-card">
            <div className="cta-content">
              <h2 className="cta-title">Ready to Take the Next Step?</h2>
              <p className="cta-subtitle">
                Whether you're looking for your dream job or the perfect candidate, NaukriPoint has you covered.
              </p>
              <div className="cta-buttons">
                <Link to="/login?tab=register" className="btn btn-primary btn-lg">
                  Get Started Free →
                </Link>
                <Link to="/employer" className="btn btn-secondary btn-lg">
                  Post a Job
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
