import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import applicationService from '../services/applicationService'
import userService from '../services/userService'
import './Dashboard.css'

export default function SeekerDashboard() {
  const { user, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [activeSection, setActiveSection] = useState('overview')

  useEffect(() => {
    if (location.hash === '#profile') {
      setActiveSection('profile')
    }
  }, [location.hash])
  const [appliedJobs, setAppliedJobs] = useState([])
  const [savedJobs, setSavedJobs] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')

  const displayName = user?.name || 'Job Seeker'
  const initials = displayName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  useEffect(() => {
    if (!isLoggedIn) { navigate('/login'); return }
    const fetchData = async () => {
      setLoading(true)
      try {
        const apps = await applicationService.getByUser(user.id)
        setAppliedJobs(apps || [])
      } catch {
        setAppliedJobs([])
      }
      try {
        const p = await userService.getProfile(user.id)
        setProfile(p || { name: user.name, email: user.email, phone: '', location: '', skills: '', about: '', certifications: '', portfolioLinks: '', resumeUrl: '' })
      } catch {
        setProfile({ name: user.name, email: user.email, phone: '', location: '', skills: '', about: '', certifications: '', portfolioLinks: '', resumeUrl: '' })
      }
      try {
        const sJobs = await userService.getSavedJobs(user.id)
        setSavedJobs(sJobs)
      } catch {
        setSavedJobs([])
      }
      setLoading(false)
    }
    fetchData()
  }, [user, isLoggedIn, navigate])

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    setProfileMsg('')
    try {
      await userService.updateProfile(user.id, profile)
      setProfileMsg('Profile updated!')
    } catch {
      setProfileMsg('Failed to save. Backend may be offline.')
    }
    setSaving(false)
  }

  const getArrayField = (fieldStr) => {
    try {
      if (!fieldStr) return [];
      const parsed = JSON.parse(fieldStr);
      return Array.isArray(parsed) ? parsed : [{ name: fieldStr, link: '' }];
    } catch {
      return [{ name: fieldStr, link: '' }];
    }
  };

  const updateArrayField = (fieldKey, newArray) => {
    setProfile({ ...profile, [fieldKey]: JSON.stringify(newArray) });
  };

  const certificationsList = getArrayField(profile?.certifications);
  const portfolioList = getArrayField(profile?.portfolioLinks);

  return (
    <div className="dashboard-page" id="seeker-dashboard">
      <aside className="dash-sidebar">
        <div className="dash-profile-summary">
          <div className="dash-avatar">{initials}</div>
          <h3 className="dash-user-name">{displayName}</h3>
          <p className="dash-user-role">{user?.email || 'Job Seeker'}</p>
        </div>
        <nav className="dash-nav">
          {[{ key: 'overview', label: '📊 Overview' }, { key: 'applied', label: '📋 Applied Jobs' }, { key: 'saved', label: '♡ Saved Jobs' }, { key: 'profile', label: '👤 My Profile' }].map(item => (
            <button key={item.key} className={`dash-nav-item ${activeSection === item.key ? 'active' : ''}`} onClick={() => setActiveSection(item.key)}>{item.label}</button>
          ))}
        </nav>
      </aside>

      <main className="dash-main">
        <div className="dash-header">
          <h1 className="dash-title">Welcome back, <span className="gradient-text">{displayName.split(' ')[0]}!</span></h1>
          <p className="dash-subtitle">Here's an overview of your job search progress</p>
        </div>

        <div className="dash-stats-grid">
          <div className="dash-stat-card blue"><div className="dash-stat-number">{appliedJobs.length}</div><div className="dash-stat-label">Applied Jobs</div></div>
          <div className="dash-stat-card green"><div className="dash-stat-number">{appliedJobs.filter(j => j.status === 'Shortlisted' || j.status === 'SHORTLISTED').length}</div><div className="dash-stat-label">Shortlisted</div></div>
          <div className="dash-stat-card orange"><div className="dash-stat-number">{appliedJobs.filter(j => j.status?.includes('Interview') || j.status === 'INTERVIEW').length}</div><div className="dash-stat-label">Interviews</div></div>
          <div className="dash-stat-card purple"><div className="dash-stat-number">{savedJobs.length}</div><div className="dash-stat-label">Saved Jobs</div></div>
        </div>

        {(activeSection === 'overview' || activeSection === 'applied') && (
          <section className="dash-section">
            <div className="dash-section-header"><h2>Applied Jobs</h2><span className="dash-section-count">{appliedJobs.length} applications</span></div>
            <div className="dash-table-wrap">
              <table className="dash-table">
                <thead><tr><th>Job Title</th><th>Company</th><th>Applied Date</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {appliedJobs.map((job, i) => (
                    <tr key={job.id || i}>
                      <td>
                        <div className="dash-job-cell">
                          <span className="dash-job-emoji">{job.companyLogo || '🏢'}</span>
                          <div><strong>{job.title || job.job?.title}</strong><span className="dash-job-location">{job.location || job.job?.location}</span></div>
                        </div>
                      </td>
                      <td>{job.company || job.job?.company?.name || '-'}</td>
                      <td>{job.appliedDate || job.appliedAt?.slice(0, 10) || '-'}</td>
                      <td><span className={`status-badge ${(job.status || '').toLowerCase().replace(/\s+/g, '-')}`}>{job.status}</span></td>
                      <td>
                        <Link to={`/jobs/${job.id || job.job?.id || 1}`} className="btn btn-ghost btn-sm">View</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {(activeSection === 'overview' || activeSection === 'saved') && (
          <section className="dash-section">
            <div className="dash-section-header"><h2>Saved Jobs</h2><Link to="/jobs" className="btn btn-ghost btn-sm">Browse More →</Link></div>
            <div className="dash-saved-grid">
              {savedJobs.length === 0 ? <p style={{color: 'var(--text-secondary)'}}>You haven't saved any jobs yet.</p> : savedJobs.map(job => (
                <div key={job.id} className="dash-saved-card">
                  <div className="dash-saved-header"><span className="dash-saved-emoji">{job.companyLogo || '🏢'}</span><div><h4>{job.title}</h4><p>{job.company || (typeof job.company === 'string' ? job.company : 'Company')}</p></div></div>
                  <div className="dash-saved-meta"><span>{job.location}</span><span className="dash-saved-salary">{job.salaryRange || job.salary}</span></div>
                  <div className="dash-saved-actions">
                    <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm">Apply Now</Link>
                    <button className="btn btn-ghost btn-sm" onClick={async () => {
                      try {
                        await userService.unsaveJob(user.id, job.id)
                        setSavedJobs(prev => prev.filter(j => j.id !== job.id))
                      } catch(e) { alert('Failed to remove saved job') }
                    }}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeSection === 'profile' && profile && (
          <section className="dash-section">
            <div className="dash-section-header"><h2>My Profile</h2></div>
            {profileMsg && <div className={`form-alert ${profileMsg.includes('updated') ? 'form-alert-success' : 'form-alert-error'}`}>{profileMsg}</div>}
            <form className="dash-profile-form" onSubmit={handleProfileSave}>
              <div className="dash-form-row">
                <div className="input-group"><label>Full Name</label><input type="text" className="input-field" value={profile.name || ''} onChange={e => setProfile({ ...profile, name: e.target.value })} /></div>
                <div className="input-group"><label>Email</label><input type="email" className="input-field" value={profile.email || ''} readOnly /></div>
              </div>
              <div className="dash-form-row">
                <div className="input-group"><label>Phone</label><input type="tel" className="input-field" value={profile.phone || ''} onChange={e => setProfile({ ...profile, phone: e.target.value })} /></div>
                <div className="input-group"><label>Location</label><input type="text" className="input-field" value={profile.location || ''} onChange={e => setProfile({ ...profile, location: e.target.value })} /></div>
              </div>
              <div className="input-group"><label>Skills</label><input type="text" className="input-field" value={profile.skills || ''} onChange={e => setProfile({ ...profile, skills: e.target.value })} /></div>
              
              <div className="input-group">
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  Certifications
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateArrayField('certifications', [...certificationsList, { name: '', link: '' }])}>+ Add Certification</button>
                </label>
                {certificationsList.length === 0 && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No certifications added yet.</p>}
                {certificationsList.map((cert, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input type="text" className="input-field" style={{ flex: 1 }} placeholder="Certificate Name" value={cert.name || ''} onChange={(e) => {
                      const arr = [...certificationsList];
                      arr[idx].name = e.target.value;
                      updateArrayField('certifications', arr);
                    }} />
                    <input type="url" className="input-field" style={{ flex: 1 }} placeholder="Certificate URL" value={cert.link || ''} onChange={(e) => {
                      const arr = [...certificationsList];
                      arr[idx].link = e.target.value;
                      updateArrayField('certifications', arr);
                    }} />
                    <button type="button" className="btn btn-ghost btn-sm" style={{ color: '#ef4444', padding: '0 8px', fontSize: '1.2rem'}} title="Remove" onClick={() => {
                      updateArrayField('certifications', certificationsList.filter((_, i) => i !== idx));
                    }}>×</button>
                  </div>
                ))}
              </div>

              <div className="input-group">
                <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  Portfolio & Links
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => updateArrayField('portfolioLinks', [...portfolioList, { name: '', link: '' }])}>+ Add Link</button>
                </label>
                {portfolioList.length === 0 && <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>No links added yet.</p>}
                {portfolioList.map((linkObj, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
                    <input type="text" className="input-field" style={{ flex: 1 }} placeholder="Platform (e.g. LinkedIn)" value={linkObj.name || ''} onChange={(e) => {
                      const arr = [...portfolioList];
                      arr[idx].name = e.target.value;
                      updateArrayField('portfolioLinks', arr);
                    }} />
                    <input type="url" className="input-field" style={{ flex: 1 }} placeholder="Profile URL" value={linkObj.link || ''} onChange={(e) => {
                      const arr = [...portfolioList];
                      arr[idx].link = e.target.value;
                      updateArrayField('portfolioLinks', arr);
                    }} />
                    <button type="button" className="btn btn-ghost btn-sm" style={{ color: '#ef4444', padding: '0 8px', fontSize: '1.2rem' }} title="Remove" onClick={() => {
                      updateArrayField('portfolioLinks', portfolioList.filter((_, i) => i !== idx));
                    }}>×</button>
                  </div>
                ))}
              </div>

              <div className="input-group"><label>Upload Resume (PDF/DOCX)</label>
                 <input type="file" className="input-field" style={{padding: '8px 12px'}} accept=".pdf,.doc,.docx" onChange={async (e) => {
                   if(e.target.files[0]) {
                     setSaving(true);
                     setProfileMsg('Uploading resume...');
                     try {
                        const res = await userService.uploadResume(user.id, e.target.files[0]);
                        setProfile({ ...profile, resumeUrl: res.url });
                        setProfileMsg('Resume uploaded successfully!');
                     } catch(err) {
                        setProfileMsg('Failed to upload resume.');
                     }
                     setSaving(false);
                   }
                 }} />
                 {profile.resumeUrl && <div style={{marginTop: '4px', fontSize: '0.85rem'}}><a href={`http://localhost:8080${profile.resumeUrl}`} target="_blank" rel="noreferrer">View Current Resume</a></div>}
              </div>

              <div className="input-group"><label>About Me</label><textarea className="input-field" rows="4" value={profile.about || ''} onChange={e => setProfile({ ...profile, about: e.target.value })} /></div>
              <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Processing...' : 'Save Profile Changes'}</button>
            </form>
          </section>
        )}
      </main>
    </div>
  )
}
