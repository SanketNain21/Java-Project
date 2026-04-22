import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import jobService from '../services/jobService'
import applicationService from '../services/applicationService'
import userService from '../services/userService'
import api from '../services/api'
import './JobDetail.css'

export default function JobDetail() {
  const { id } = useParams()
  const { user, isLoggedIn } = useAuth()
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [message, setMessage] = useState('')
  const [showApplyModal, setShowApplyModal] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [resumeFile, setResumeFile] = useState(null)
  const [phone, setPhone] = useState('')
  const [skills, setSkills] = useState('')

  const handleOpenApply = async () => {
    if (!isLoggedIn) { setMessage('Please login to apply.'); return; }
    if (applied) return;
    try {
        const p = await userService.getProfile(user.id)
        if (p) {
            setPhone(p.phone || '')
            setSkills(p.skills || '')
        }
    } catch(e) {}
    setShowApplyModal(true);
  }

  useEffect(() => {
    const fetchJob = async () => {
      setLoading(true)
      try {
        const data = await jobService.getById(id)
        if (data) {
          // Normalize backend vs mock data shape
          setJob({
            ...data,
            skills: Array.isArray(data.skills) ? data.skills : (data.skills || '').split(',').map(s => s.trim()).filter(Boolean),
            requirements: Array.isArray(data.requirements) ? data.requirements : (data.requirements || '').split('\n').filter(Boolean),
            benefits: Array.isArray(data.benefits) ? data.benefits : (data.benefits || '').split(',').map(s => s.trim()).filter(Boolean),
            salary: data.salary || data.salaryRange || 'Not specified',
            company: typeof data.company === 'string' ? data.company : (data.company?.name || 'Unknown Company'),
            companyLogo: data.companyLogo || data.company?.logo || '🏢',
            type: data.type || (data.jobType ? data.jobType.replace('_', '-').replace(/\b\w/g, l => l.toUpperCase()) : 'Full-time'),
            posted: data.posted || (data.createdAt ? new Date(data.createdAt).toLocaleDateString() : 'Recently')
          })
        }
      } catch {
        setJob(null)
      } finally {
        setLoading(false)
      }
    }
    fetchJob()
  }, [id])

  useEffect(() => {
    const checkSaved = async () => {
      if (isLoggedIn && user?.id && id) {
        try {
          const savedList = await userService.getSavedJobs(user.id)
          setSaved(savedList.some(sj => sj.id === parseInt(id)))
        } catch(e) {}
      }
    }
    checkSaved()
  }, [id, user, isLoggedIn])

  useEffect(() => {
    const checkApplied = async () => {
      if (isLoggedIn && user?.id && id) {
        try {
          const apps = await applicationService.getByUser(user.id)
          setApplied(apps.some(app => app.job?.id === parseInt(id) || app.jobId === parseInt(id)))
        } catch(e) {}
      }
    }
    checkApplied()
  }, [id, user, isLoggedIn])

  const handleApply = async (e) => {
    e.preventDefault()
    if (!isLoggedIn) {
      setMessage('Please login to apply.')
      setShowApplyModal(false)
      return
    }
    if (!resumeFile) {
      setMessage('Please select a resume file (PDF/DOC) to upload.')
      return
    }
    setApplying(true)
    setMessage('')
    try {
      const formData = new FormData()
      formData.append('file', resumeFile)
      if (user?.id) formData.append('userId', user.id)

      const uploadRes = await api.post('/files/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      const finalResumeUrl = 'http://localhost:8080' + uploadRes.data.url

      try {
        const p = await userService.getProfile(user.id)
        await userService.updateProfile(user.id, { ...p, phone, skills })
      } catch(e) { console.warn('Failed to update profile during apply') }

      await applicationService.apply(job.id, user.id, coverLetter, finalResumeUrl, phone, skills)
      setApplied(true)
      setShowApplyModal(false)
      setMessage('Application submitted successfully!')
    } catch (err) {
      setMessage(err?.response?.data?.error || err.message || 'Failed to apply. Please try again.')
    } finally {
      setApplying(false)
    }
  }

  if (loading) {
    return (
      <div className="job-detail-page" id="job-detail-page">
        <div className="jd-header"><div className="container"><div className="jd-loading-placeholder">Loading job details...</div></div></div>
      </div>
    )
  }

  if (!job) {
    return (
      <div className="job-detail-page" id="job-detail-page">
        <div className="container" style={{ paddingTop: '200px', textAlign: 'center' }}>
          <h2>Job Not Found</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '16px 0' }}>The job you're looking for doesn't exist.</p>
          <Link to="/jobs" className="btn btn-primary">Browse All Jobs</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="job-detail-page" id="job-detail-page">
      <div className="jd-header">
        <div className="container">
          <Link to="/jobs" className="jd-back-link">← Back to Jobs</Link>
          <div className="jd-header-content">
            <div className="jd-company-logo-lg">{job.companyLogo}</div>
            <div className="jd-header-info">
              <div className="jd-badges">
                {job.featured && <span className="badge badge-blue">Featured</span>}
                {job.urgent && <span className="badge badge-red">Urgent Hiring</span>}
                <span className="badge badge-green">{job.type || job.jobType}</span>
              </div>
              <h1 className="jd-title">{job.title}</h1>
              <div className="jd-company-row">
                <span className="jd-company-name">{job.company}</span>
                <span className="jd-dot">•</span>
                <span>{job.location}</span>
                <span className="jd-dot">•</span>
                <span>{job.posted || 'Recently posted'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container jd-layout">
        <main className="jd-main">
          <section className="jd-section">
            <h2 className="jd-section-title">Job Description</h2>
            <p className="jd-description">{job.description}</p>
          </section>

          {job.requirements.length > 0 && (
            <section className="jd-section">
              <h2 className="jd-section-title">Requirements</h2>
              <ul className="jd-requirements-list">
                {job.requirements.map((req, i) => (
                  <li key={i} className="jd-requirement-item">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--primary-blue)" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>
                    {req}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {job.skills.length > 0 && (
            <section className="jd-section">
              <h2 className="jd-section-title">Required Skills</h2>
              <div className="jd-skills-grid">
                {job.skills.map((skill, i) => <span key={i} className="jd-skill-tag">{skill}</span>)}
              </div>
            </section>
          )}

          {job.benefits.length > 0 && (
            <section className="jd-section">
              <h2 className="jd-section-title">Benefits & Perks</h2>
              <div className="jd-benefits-grid">
                {job.benefits.map((benefit, i) => (
                  <div key={i} className="jd-benefit-card">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary-blue)" strokeWidth="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    {benefit}
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>

        <aside className="jd-sidebar">
          <div className="jd-apply-card">
            <div className="jd-salary">{job.salary}</div>
            <div className="jd-meta-grid">
              <div className="jd-meta-item"><span className="jd-meta-label">Experience</span><span className="jd-meta-value">{job.experience || '-'}</span></div>
              <div className="jd-meta-item"><span className="jd-meta-label">Job Type</span><span className="jd-meta-value">{job.type || job.jobType}</span></div>
              <div className="jd-meta-item"><span className="jd-meta-label">Category</span><span className="jd-meta-value">{job.category || '-'}</span></div>
              <div className="jd-meta-item"><span className="jd-meta-label">Applicants</span><span className="jd-meta-value">{job.applicants || 0} applied</span></div>
            </div>

            {message && <div className={`form-alert ${applied ? 'form-alert-success' : 'form-alert-error'}`}>{message}</div>}

            <button
              className={`btn ${applied ? 'btn-secondary' : 'btn-primary'} btn-lg jd-apply-btn`}
              id="apply-now-btn"
              onClick={handleOpenApply}
              disabled={applying || applied || !job}
            >
              {applying ? 'Submitting...' : applied ? '✓ Applied' : 'Apply Now →'}
            </button>
            <button className={`btn ${saved ? 'btn-primary' : 'btn-secondary'} jd-save-btn`} id="save-job-btn" onClick={async () => {
              if (!isLoggedIn) { setMessage('Please login to save jobs.'); return; }
              try {
                if (saved) {
                  await userService.unsaveJob(user.id, job.id)
                  setSaved(false)
                } else {
                  await userService.saveJob(user.id, job.id)
                  setSaved(true)
                }
              } catch(e) {
                setMessage('Failed to toggle saved job.')
              }
            }}>
              {saved ? '♥ Saved' : '♡ Save Job'}
            </button>
          </div>

          <div className="jd-share-card">
            <h3>Share this job</h3>
            <div className="jd-share-links">
              <button className="jd-share-link" title="Share on LinkedIn">in</button>
              <button className="jd-share-link" title="Share on Twitter">𝕏</button>
              <button className="jd-share-link" title="Share via Email">✉</button>
              <button className="jd-share-link" title="Copy Link" onClick={() => { navigator.clipboard.writeText(window.location.href) }}>🔗</button>
            </div>
          </div>
        </aside>
      </div>

      {showApplyModal && (
        <div className="modal-backdrop">
          <div className="modal-content" style={{maxWidth: '500px', width: '100%', padding: '24px', background: 'white', borderRadius: '12px'}}>
            <h2 style={{marginBottom: '16px'}}>Apply for {job.title}</h2>
            <form onSubmit={handleApply}>
              <div className="form-group" style={{marginBottom: '16px'}}>
                <label style={{display: 'block', marginBottom: '8px', fontWeight: '500'}}>Upload Resume (PDF/DOC) <span style={{color:'red'}}>*</span></label>
                <input 
                  type="file" 
                  accept=".pdf,.doc,.docx"
                  className="input-field" 
                  onChange={e => setResumeFile(e.target.files[0])} 
                  required 
                  style={{width: '100%', background: 'var(--bg-light)'}}
                />
              </div>
              <div className="form-group" style={{marginBottom: '16px'}}>
                <label style={{display: 'block', marginBottom: '8px', fontWeight: '500'}}>Phone Number</label>
                <input type="tel" className="input-field" value={phone} onChange={e => setPhone(e.target.value)} placeholder="123-456-7890" style={{width: '100%'}} />
              </div>
              <div className="form-group" style={{marginBottom: '16px'}}>
                <label style={{display: 'block', marginBottom: '8px', fontWeight: '500'}}>Skills (comma separated)</label>
                <input type="text" className="input-field" value={skills} onChange={e => setSkills(e.target.value)} placeholder="e.g. React, Node.js" style={{width: '100%'}} />
              </div>
              <div className="form-group" style={{marginBottom: '16px'}}>
                <label style={{display: 'block', marginBottom: '8px', fontWeight: '500'}}>Cover Letter <span style={{color:'red'}}>*</span></label>
                <textarea className="input-field" rows="4" value={coverLetter} onChange={e => setCoverLetter(e.target.value)} placeholder="Why are you a great fit?" required style={{width: '100%', resize: 'vertical'}}></textarea>
              </div>
              <div className="modal-actions" style={{display: 'flex', gap: '10px', marginTop: '24px', justifyContent: 'flex-end'}}>
                <button type="button" className="btn btn-ghost" onClick={() => setShowApplyModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={applying}>{applying ? 'Sending...' : 'Submit Application'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
