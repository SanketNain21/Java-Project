import { useState, useMemo, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import JobCard from '../components/JobCard'
import { jobCategories } from '../data/mockData'
import jobService from '../services/jobService'
import './Jobs.css'

const locations = ['All Locations', 'Bangalore', 'Hyderabad', 'Mumbai', 'Pune', 'Delhi NCR', 'Chennai', 'Gurgaon', 'Noida', 'Remote']
const types = ['All Types', 'Full-time', 'Part-time', 'Remote', 'Hybrid', 'Contract']
const experiences = ['All Experience', '0-1 years', '1-3 years', '2-4 years', '3-5 years', '3-6 years', '4-7 years', '5-8 years']

export default function Jobs() {
  const [searchParams] = useSearchParams()
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '')
  const [location, setLocation] = useState(searchParams.get('location') || 'All Locations')
  const [category, setCategory] = useState(searchParams.get('category') || 'All')
  const [type, setType] = useState('All Types')
  const [experience, setExperience] = useState('All Experience')
  const [sortBy, setSortBy] = useState('relevance')
  const [allJobs, setAllJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [backendStatus, setBackendStatus] = useState('unknown') // 'connected', 'mock'

  // Fetch jobs from backend (or fall back to mock) on mount
  useEffect(() => {
    const fetchJobs = async () => {
      setLoading(true)
      try {
        const data = await jobService.getAll({
          keyword: keyword || undefined,
          location: location !== 'All Locations' ? location : undefined,
          category: category !== 'All' ? category : undefined,
        })
        setAllJobs(data)
        // Detect if we got real backend data (objects have different shape) or mock
        setBackendStatus(data.length > 0 && data[0]?.companyLogo ? 'mock' : 'connected')
      } catch {
        setAllJobs([])
      } finally {
        setLoading(false)
      }
    }
    fetchJobs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Client-side filtering on top of fetched data
  const filteredJobs = useMemo(() => {
    let jobs = [...allJobs]

    const today = new Date()
    today.setHours(0, 0, 0, 0)
    jobs = jobs.filter(j => {
      const start = j.applyDate ? new Date(j.applyDate) : null
      const expiry = j.expireDate ? new Date(j.expireDate) : null
      if (start) start.setHours(0, 0, 0, 0)
      if (expiry) expiry.setHours(0, 0, 0, 0)
      const isStarted = !start || start <= today
      const isNotExpired = !expiry || expiry >= today
      return isStarted && isNotExpired
    })

    if (keyword) {
      const kw = keyword.toLowerCase()
      jobs = jobs.filter(j => {
        const cName = typeof j.company === 'string' ? j.company : (j.company?.name || '')
        const sString = Array.isArray(j.skills) ? j.skills.join(' ') : (j.skills || '')
        return (
          j.title?.toLowerCase().includes(kw) ||
          cName.toLowerCase().includes(kw) ||
          sString.toLowerCase().includes(kw) ||
          j.description?.toLowerCase().includes(kw)
        )
      })
    }
    if (location !== 'All Locations') {
      jobs = jobs.filter(j => j.location?.toLowerCase().includes(location.toLowerCase()))
    }
    if (category !== 'All') {
      jobs = jobs.filter(j => j.category === category)
    }
    if (type !== 'All Types') {
      jobs = jobs.filter(j => {
        const jType = j.type || (j.jobType ? j.jobType.replace('_', '-').replace(/\b\w/g, l => l.toUpperCase()) : '')
        return jType.toLowerCase().includes(type.toLowerCase()) || (j.jobType && j.jobType === type.replace('-', '_').toUpperCase())
      })
    }
    if (experience !== 'All Experience') {
      jobs = jobs.filter(j => j.experience === experience)
    }
    if (sortBy === 'salary') {
      jobs.sort((a, b) => {
        const getMax = (s) => parseInt((s || '').replace(/[^0-9]/g, '').slice(0, 2) || '0')
        return getMax(b.salaryRange || b.salary) - getMax(a.salaryRange || a.salary)
      })
    }
    return jobs
  }, [allJobs, keyword, location, category, type, experience, sortBy])

  const clearFilters = () => {
    setKeyword('')
    setLocation('All Locations')
    setCategory('All')
    setType('All Types')
    setExperience('All Experience')
    setSortBy('relevance')
  }

  return (
    <div className="jobs-page" id="jobs-page">
      <div className="jobs-header">
        <div className="container">
          <h1 className="jobs-page-title">Find Your Next <span className="gradient-text">Opportunity</span></h1>
          <p className="jobs-page-subtitle">Browse through {allJobs.length}+ jobs from top companies</p>
          {backendStatus === 'mock' && (
            <p className="backend-notice">⚡ Showing demo data — start the Java backend to see live listings</p>
          )}
        </div>
      </div>

      <div className="container jobs-layout">
        {/* Sidebar */}
        <aside className="jobs-sidebar" id="jobs-sidebar">
          <div className="filter-section">
            <h3 className="filter-title">Search</h3>
            <input type="text" className="input-field" placeholder="Job title or keyword..." value={keyword} onChange={(e) => setKeyword(e.target.value)} id="jobs-search-input" />
          </div>

          <div className="filter-section">
            <h3 className="filter-title">Location</h3>
            <select className="input-field" value={location} onChange={(e) => setLocation(e.target.value)} id="filter-location">
              {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </div>

          <div className="filter-section">
            <h3 className="filter-title">Category</h3>
            <div className="filter-chips">
              <button className={`filter-chip ${category === 'All' ? 'active' : ''}`} onClick={() => setCategory('All')}>All</button>
              {jobCategories.map((cat, i) => (
                <button key={i} className={`filter-chip ${category === cat.name ? 'active' : ''}`} onClick={() => setCategory(cat.name)}>
                  {cat.icon} {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-section">
            <h3 className="filter-title">Job Type</h3>
            <select className="input-field" value={type} onChange={(e) => setType(e.target.value)} id="filter-type">
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="filter-section">
            <h3 className="filter-title">Experience</h3>
            <select className="input-field" value={experience} onChange={(e) => setExperience(e.target.value)} id="filter-experience">
              {experiences.map(exp => <option key={exp} value={exp}>{exp}</option>)}
            </select>
          </div>

          <button className="btn btn-ghost clear-filters-btn" onClick={clearFilters} id="clear-filters-btn">✕ Clear All Filters</button>
        </aside>

        {/* Results */}
        <main className="jobs-results" id="jobs-results">
          <div className="jobs-results-header">
            <span className="results-count"><strong>{filteredJobs.length}</strong> jobs found</span>
            <div className="sort-control">
              <label>Sort by:</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} id="sort-select">
                <option value="relevance">Relevance</option>
                <option value="newest">Newest First</option>
                <option value="salary">Highest Salary</option>
              </select>
            </div>
          </div>

          <div className="jobs-list">
            {loading ? (
              <div className="jobs-loading">
                {[...Array(4)].map((_, i) => <div key={i} className="job-card-skeleton"></div>)}
              </div>
            ) : filteredJobs.length > 0 ? (
              filteredJobs.map(job => <JobCard key={job.id} job={job} />)
            ) : (
              <div className="no-results">
                <div className="no-results-icon">🔍</div>
                <h3>No jobs found</h3>
                <p>Try adjusting your filters or search terms</p>
                <button className="btn btn-primary" onClick={clearFilters}>Clear Filters</button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
