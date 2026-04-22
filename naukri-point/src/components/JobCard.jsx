import React from 'react'
import { Link } from 'react-router-dom'
import './JobCard.css'

function JobCard({ job, compact = false }) {
  const companyName = job.companyName || (typeof job.company === 'string' ? job.company : job.company?.name) || 'Unknown Company'
  const skillsArray = Array.isArray(job.skills) ? job.skills : (job.skills ? job.skills.split(',').map(s => s.trim()) : [])
  const salary = job.salary || job.salaryRange || 'Not specified'
  const jobType = job.type || (job.jobType ? job.jobType.replace('_', '-').replace(/\b\w/g, l => l.toUpperCase()) : 'Full-time')
  const postedDate = job.posted || (job.createdAt ? new Date(job.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'}) : 'Recently')

  return (
    <div className={`job-card ${compact ? 'job-card-compact' : ''}`} id={`job-card-${job.id}`}>
      {job.featured && <div className="job-card-badge featured">Featured</div>}
      {job.urgent && <div className="job-card-badge urgent">Urgent</div>}
      
      <div className="job-card-header">
        <div className="job-card-company-logo">{job.companyLogo || '🏢'}</div>
        <div className="job-card-info">
          <h3 className="job-card-title">
            <Link to={`/jobs/${job.id}`}>{job.title}</Link>
          </h3>
          <p className="job-card-company">{companyName}</p>
        </div>
      </div>

      <div className="job-card-meta">
        <span className="job-card-meta-item">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
          {job.location}
        </span>
        <span className="job-card-meta-item">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
          {job.experience}
        </span>
        <span className="job-card-meta-item salary">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          {salary}
        </span>
      </div>

      {(!compact && skillsArray.length > 0) && (
        <div className="job-card-skills">
          {skillsArray.slice(0, 4).map((skill, i) => (
            <span key={i} className="skill-tag">{skill}</span>
          ))}
          {skillsArray.length > 4 && <span className="skill-tag more">+{skillsArray.length - 4}</span>}
        </div>
      )}

      <div className="job-card-footer">
        <div className="job-card-footer-left">
          <span className="job-type-badge">{jobType}</span>
          <span className="job-posted">{postedDate}</span>
        </div>
        <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm">
          View Details
        </Link>
      </div>
    </div>
  )
}

// Memoize component to prevent unnecessary re-renders
export default React.memo(JobCard);
