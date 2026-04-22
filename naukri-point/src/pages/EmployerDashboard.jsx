import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import jobService from '../services/jobService'
import applicationService from '../services/applicationService'
import './Dashboard.css'

export default function EmployerDashboard() {
  const { user, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [activeSection, setActiveSection] = useState('overview')
  const [postedJobs, setPostedJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [posting, setPosting] = useState(false)
  const [postMsg, setPostMsg] = useState('')
  const [editingJob, setEditingJob] = useState(null)

  const [jobApplicants, setJobApplicants] = useState([])
  const [viewingJob, setViewingJob] = useState(null)
  const [loadingApplicants, setLoadingApplicants] = useState(false)
  const [allApplicants, setAllApplicants] = useState([])
  const [applicantFilter, setApplicantFilter] = useState('ALL')

  const handleUpdateAppStatus = async (appId, status) => {
    try {
      await applicationService.updateStatus(appId, status)
      setJobApplicants(prev => prev.map(app => app.id === appId ? { ...app, status } : app))
      setAllApplicants(prev => prev.map(app => app.id === appId ? { ...app, status } : app))
    } catch (err) {
      alert('Failed to update applicant status: ' + (err?.response?.data?.error || err.message))
    }
  }

  const handleEditJob = (job) => {
    setEditingJob(job)
    setActiveSection('post')
    setPostMsg('')
  }

  const handleDeleteJob = async (id) => {
    if (window.confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) {
      try {
        await jobService.delete(id)
        setPostedJobs(prev => prev.filter(j => j.id !== id))
      } catch (err) {
        alert('Failed to delete job: ' + (err?.response?.data?.error || err.message))
      }
    }
  }

  const handleViewApplicants = async (job) => {
    setViewingJob(job)
    setActiveSection('job-applicants')
    setLoadingApplicants(true)
    try {
      const data = await applicationService.getByJob(job.id)
      setJobApplicants(data)
    } catch {
      setJobApplicants([])
    } finally {
      setLoadingApplicants(false)
    }
  }

  const displayName = user?.name || 'Employer'
  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  useEffect(() => {
    if (!isLoggedIn) { navigate('/login'); return }
    const fetchData = async () => {
      setLoading(true)
      try {
        const data = await jobService.getAll()
        setPostedJobs(data || [])
      } catch {
        setPostedJobs([])
      }
      setLoading(false)
    }
    fetchData()
  }, [user, isLoggedIn, navigate])

  useEffect(() => {
    if (postedJobs.length > 0) {
      const fetchAllApplicants = async () => {
        try {
          const apps = await Promise.all(postedJobs.map(j => applicationService.getByJob(j.id)))
          const all = apps.flat().sort((a,b) => new Date(b.appliedAt) - new Date(a.appliedAt))
          setAllApplicants(all)
        } catch (e) { console.error('Failed to fetch recent applicants', e) }
      }
      fetchAllApplicants()
    }
  }, [postedJobs])

  useEffect(() => {
    if (window.location.hash === '#post') {
      setActiveSection('post')
    } else if (activeSection !== 'job-applicants') {
      setActiveSection('overview')
    }
  }, [window.location.hash])

  const handlePostJob = async (e) => {
    e.preventDefault()
    setPosting(true)
    setPostMsg('')
    const form = e.target
    const applyDate = form.applyDate.value
    const expireDate = form.expireDate.value

    if (applyDate && expireDate && new Date(expireDate) < new Date(applyDate)) {
      setPostMsg('Expiry date must be on or after start date.')
      setPosting(false)
      return
    }

    const jobData = {
      title: form.title.value,
      companyName: form.companyName.value,
      category: form.category.value,
      location: form.location.value,
      jobType: form.jobType.value,
      salaryRange: form.salary.value,
      experience: form.experience.value,
      skills: form.skills.value,
      description: form.description.value,
      requirements: form.requirements.value,
      applyDate,
      expireDate,
      postedBy: { id: user.id },
    }
    try {
      if (editingJob) {
        await jobService.update(editingJob.id, jobData)
        setPostMsg('Job updated successfully!')
      } else {
        await jobService.create(jobData)
        setPostMsg('Job posted successfully!')
      }
      form.reset()
      
      const updatedJobs = await jobService.getAll()
      if(updatedJobs.length > 0) setPostedJobs(updatedJobs)
      
      setTimeout(() => {
        setActiveSection('overview')
        setEditingJob(null)
      }, 2000)
    } catch (err) {
      setPostMsg(err?.response?.data?.error || 'Failed to save. Backend may be offline.')
    }
    setPosting(false)
  }

  return (
    <div className="dashboard-page" id="employer-dashboard">
      <aside className="dash-sidebar">
        <div className="dash-profile-summary">
          <div className="dash-avatar employer">{initials}</div>
          <h3 className="dash-user-name">{displayName}</h3>
          <p className="dash-user-role">Employer Account</p>
        </div>
        <nav className="dash-nav">
          {[{ key: 'overview', label: '📊 Overview' }, { key: 'jobs', label: '💼 My Job Posts' }, { key: 'applicants', label: '👥 Applicants' }, { key: 'post', label: '➕ Post New Job' }].map(item => (
            <button key={item.key} className={`dash-nav-item ${activeSection === item.key || (item.key === 'applicants' && activeSection === 'job-applicants') ? 'active' : ''}`} onClick={() => { setActiveSection(item.key); if (item.key !== 'post') setEditingJob(null); }}>{item.label}</button>
          ))}
        </nav>
      </aside>

      <main className="dash-main">
        <div className="dash-header">
          <h1 className="dash-title">Employer <span className="gradient-text">Dashboard</span></h1>
          <p className="dash-subtitle">Manage your job listings and find the best candidates</p>
        </div>

        <div className="dash-stats-grid">
          <div className="dash-stat-card blue"><div className="dash-stat-number">{postedJobs.length}</div><div className="dash-stat-label">Active Listings</div></div>
          <div className="dash-stat-card green"><div className="dash-stat-number">{allApplicants.length}</div><div className="dash-stat-label">Total Applicants</div></div>
          <div className="dash-stat-card orange"><div className="dash-stat-number">{postedJobs.reduce((s, j) => s + (j.views || 0), 0).toLocaleString()}</div><div className="dash-stat-label">Total Views</div></div>
          <div className="dash-stat-card purple"><div className="dash-stat-number">{allApplicants.filter(a => a.status === 'INTERVIEW').length || 0}</div><div className="dash-stat-label">Interviews</div></div>
        </div>

        {(activeSection === 'overview' || activeSection === 'jobs') && (
          <section className="dash-section">
            <div className="dash-section-header"><h2>My Job Listings</h2><button className="btn btn-primary btn-sm" onClick={() => setActiveSection('post')}>+ Post New Job</button></div>
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead><tr><th>Job Title</th><th>Applicants</th><th>Views</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {postedJobs.length === 0 ? <tr style={{textAlign: 'center'}}><td colSpan="5">No job listings yet.</td></tr> : postedJobs.map(job => (
                    <tr key={job.id}>
                      <td><div className="dash-job-cell"><div><strong>{job.title}</strong><span className="dash-job-location">{job.location}</span></div></div></td>
                      <td><strong>{job.applicants || 0}</strong></td>
                      <td>{(job.views || 0).toLocaleString()}</td>
                      <td><span className={`status-badge ${(job.status || 'active').toLowerCase()}`}>{job.status || 'Active'}</span></td>
                      <td className="dash-action-btns">
                        <button className="btn btn-ghost btn-sm" onClick={() => handleEditJob(job)}>Edit</button>
                        <button className="btn btn-ghost btn-sm" style={{ color: '#ef4444' }} onClick={() => handleDeleteJob(job.id)}>Delete</button>
                        <button className="btn btn-primary btn-sm" onClick={() => handleViewApplicants(job)}>View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {(activeSection === 'overview' || activeSection === 'applicants') && (
          <section className="dash-section">
            <div className="dash-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2>Recent Applicants</h2>
              <div className="filter-tabs" style={{ display: 'flex', gap: '8px', background: 'var(--bg-light)', padding: '4px', borderRadius: '8px' }}>
                {['ALL', 'APPLIED', 'SHORTLISTED', 'REJECTED'].map(f => (
                  <button 
                    key={f} 
                    className={`btn btn-sm ${applicantFilter === f ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setApplicantFilter(f)}
                  >
                    {f === 'APPLIED' ? 'Pending' : f.charAt(0) + f.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="applicants-grid">
              {allApplicants.filter(a => applicantFilter === 'ALL' || (a.status || 'APPLIED').toUpperCase() === applicantFilter).length === 0 ? <p style={{color: 'var(--text-secondary)'}}>No applicants found for this status.</p> : allApplicants.filter(a => applicantFilter === 'ALL' || (a.status || 'APPLIED').toUpperCase() === applicantFilter).map((app, i) => (
                <div key={app.id || i} className="applicant-card">
                  <div className="applicant-header">
                    <div className="applicant-avatar">{app.user?.name ? app.user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'U'}</div>
                    {app.status && <div className={`status-badge ${(app.status || 'APPLIED').toLowerCase()}`}>{app.status === 'APPLIED' ? 'Pending' : app.status}</div>}
                  </div>
                  <h4 className="applicant-name">{app.user?.name || 'Applicant'}</h4>
                  <p className="applicant-role">{app.job?.title || 'Job Application'}</p>
                  <div className="applicant-skills">
                    {(app.skills || app.user?.skills) ? (app.skills || app.user?.skills).split(',').slice(0,3).map((s, j) => <span key={j} className="skill-tag">{s.trim()}</span>) : <span className="skill-tag">No skills listed</span>}
                  </div>
                  <div className="applicant-actions"><button className="btn btn-primary btn-sm" onClick={() => handleViewApplicants(app.job)}>View Application</button></div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeSection === 'job-applicants' && viewingJob && (
          <section className="dash-section">
            <div className="dash-section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2>Applicants for: {viewingJob.title}</h2>
                <button className="btn btn-secondary btn-sm" style={{ marginTop: '8px' }} onClick={() => setActiveSection('jobs')}>← Back to Jobs</button>
              </div>
              <div className="filter-tabs" style={{ display: 'flex', gap: '8px', background: 'var(--bg-light)', padding: '4px', borderRadius: '8px' }}>
                {['ALL', 'APPLIED', 'SHORTLISTED', 'REJECTED'].map(f => (
                  <button 
                    key={f} 
                    className={`btn btn-sm ${applicantFilter === f ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setApplicantFilter(f)}
                  >
                    {f === 'APPLIED' ? 'Pending' : f.charAt(0) + f.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
            
            {loadingApplicants ? (
              <p>Loading applicants...</p>
            ) : jobApplicants.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', background: 'var(--bg-light)', borderRadius: '12px' }}>
                <span style={{ fontSize: '32px' }}>📭</span>
                <h3 style={{ marginTop: '16px' }}>No applicants yet</h3>
                <p style={{ color: 'var(--text-secondary)' }}>Check back later to see new applications.</p>
              </div>
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Skills</th><th>Cover Letter</th><th>Resume / Portfolio</th><th>Applied Date</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {jobApplicants.filter(a => applicantFilter === 'ALL' || (a.status || 'APPLIED').toUpperCase() === applicantFilter).map(app => (
                      <tr key={app.id}>
                        <td><strong>{app.user?.name || 'Applicant'}</strong></td>
                        <td>{app.user?.email || 'N/A'}</td>
                        <td>{app.phone || app.user?.phone || 'N/A'}</td>
                        <td style={{maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}} title={app.skills || app.user?.skills}>{app.skills || app.user?.skills || '-'}</td>
                        <td style={{maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}} title={app.coverLetter}>{app.coverLetter || '-'}</td>
                        <td>
                          {app.resumeUrl ? (
                            <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="btn btn-ghost btn-sm">View Link</a>
                          ) : 'Not provided'}
                        </td>
                        <td>{app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Recently'}</td>
                        <td><span className={`status-badge ${(app.status || 'APPLIED').toLowerCase()}`}>{app.status || 'Applied'}</span></td>
                        <td className="dash-action-btns">
                          <button className="btn btn-primary btn-sm" style={{backgroundColor: '#10b981', borderColor: '#10b981'}} onClick={() => handleUpdateAppStatus(app.id, 'SHORTLISTED')} disabled={app.status === 'SHORTLISTED'}>Select</button>
                          <button className="btn btn-primary btn-sm" style={{backgroundColor: '#ef4444', borderColor: '#ef4444'}} onClick={() => handleUpdateAppStatus(app.id, 'REJECTED')} disabled={app.status === 'REJECTED'}>Reject</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {activeSection === 'post' && (
          <section className="dash-section">
            <div className="dash-section-header"><h2>{editingJob ? 'Edit Job Posting' : 'Post a New Job'}</h2></div>
            {postMsg && <div className={`form-alert ${postMsg.includes('success') ? 'form-alert-success' : 'form-alert-error'}`}>{postMsg}</div>}
            <form className="dash-post-form" onSubmit={handlePostJob}>
              <div className="dash-form-row">
                <div className="input-group"><label>Job Title *</label><input type="text" name="title" className="input-field" defaultValue={editingJob?.title} placeholder="e.g. Senior React Developer" required /></div>
                <div className="input-group"><label>Company Name *</label><input type="text" name="companyName" className="input-field" defaultValue={editingJob?.companyName} placeholder="e.g. Google" required /></div>
                <div className="input-group"><label>Category *</label><select name="category" className="input-field" defaultValue={editingJob?.category || ""} required><option value="">Select category</option><option>IT & Software</option><option>Data Science</option><option>Marketing</option><option>Design</option><option>Management</option><option>Finance</option><option>Content</option><option>Sales</option></select></div>
              </div>
              <div className="dash-form-row">
                <div className="input-group"><label>Location *</label><input type="text" name="location" className="input-field" defaultValue={editingJob?.location} placeholder="e.g. Bangalore" required /></div>
                <div className="input-group"><label>Job Type *</label><select name="jobType" className="input-field" defaultValue={editingJob?.jobType || ""} required><option value="">Select type</option><option value="FULL_TIME">Full-time</option><option value="PART_TIME">Part-time</option><option value="REMOTE">Remote</option><option value="HYBRID">Hybrid</option><option value="CONTRACT">Contract</option></select></div>
              </div>
              <div className="dash-form-row">
                <div className="input-group"><label>Salary Range *</label><input type="text" name="salary" className="input-field" defaultValue={editingJob?.salaryRange} placeholder="e.g. ₹15L - ₹25L / year" required /></div>
                <div className="input-group"><label>Experience *</label><input type="text" name="experience" className="input-field" defaultValue={editingJob?.experience} placeholder="e.g. 3-5 years" required /></div>
              </div>
              <div className="dash-form-row">
                <div className="input-group"><label>Starting Date *</label><input type="date" name="applyDate" className="input-field" defaultValue={editingJob?.applyDate || ''} required /></div>
                <div className="input-group"><label>Expiry Date *</label><input type="date" name="expireDate" className="input-field" defaultValue={editingJob?.expireDate || ''} required /></div>
              </div>
              <div className="input-group"><label>Required Skills *</label><input type="text" name="skills" className="input-field" defaultValue={Array.isArray(editingJob?.skills) ? editingJob.skills.join(', ') : editingJob?.skills} placeholder="e.g. React, JavaScript, Node.js" required /></div>
              <div className="input-group"><label>Job Description *</label><textarea name="description" className="input-field" rows="6" defaultValue={editingJob?.description} placeholder="Describe the role..." required /></div>
              <div className="input-group"><label>Requirements</label><textarea name="requirements" className="input-field" rows="4" defaultValue={Array.isArray(editingJob?.requirements) ? editingJob.requirements.join('\n') : editingJob?.requirements} placeholder="One per line..." /></div>
              <div className="dash-post-actions">
                <button type="submit" className="btn btn-primary btn-lg" disabled={posting}>{posting ? (editingJob ? 'Updating...' : 'Publishing...') : (editingJob ? 'Update Job →' : 'Publish Job →')}</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setActiveSection('overview'); setEditingJob(null); }}>Cancel</button>
              </div>
            </form>
          </section>
        )}
      </main>
    </div>
  )
}
