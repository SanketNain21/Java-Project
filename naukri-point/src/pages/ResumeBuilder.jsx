import { useState, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import useScrollReveal from '../hooks/useScrollReveal'
import './ResumeBuilder.css'

const emptyResume = {
  personal: { name: '', email: '', phone: '', location: '', title: '', linkedin: '', portfolio: '', summary: '' },
  education: [{ degree: '', institution: '', year: '', grade: '' }],
  experience: [{ role: '', company: '', duration: '', description: '' }],
  skills: '',
  projects: [{ name: '', description: '', tech: '', link: '' }],
  certifications: [{ name: '', issuer: '', year: '' }],
  languages: '',
}

export default function ResumeBuilder() {
  const { user } = useAuth()
  const [resume, setResume] = useState({
    ...emptyResume,
    personal: {
      ...emptyResume.personal,
      name: user?.name || '',
      email: user?.email || '',
    },
  })
  const [activeTab, setActiveTab] = useState('personal')
  const [uploading, setUploading] = useState(false)
  const [uploadMsg, setUploadMsg] = useState('')
  const previewRef = useRef()
  const headerRef = useScrollReveal('up')

  const update = (section, key, value) => {
    setResume(prev => ({
      ...prev,
      [section]: typeof prev[section] === 'string'
        ? value
        : { ...prev[section], [key]: value }
    }))
  }

  const updateArray = (section, index, key, value) => {
    setResume(prev => ({
      ...prev,
      [section]: prev[section].map((item, i) =>
        i === index ? { ...item, [key]: value } : item
      )
    }))
  }

  const addItem = (section, template) => {
    setResume(prev => ({ ...prev, [section]: [...prev[section], template] }))
  }

  const removeItem = (section, index) => {
    setResume(prev => ({
      ...prev,
      [section]: prev[section].filter((_, i) => i !== index)
    }))
  }

  const handleDownloadPDF = () => {
    const previewHtml = previewRef.current?.innerHTML || ''
    if (!previewHtml || !resume.personal.name) {
      alert('Please fill in at least your name before downloading.')
      return
    }

    // Create a hidden iframe for printing (avoids popup blockers)
    let iframe = document.getElementById('resume-print-frame')
    if (!iframe) {
      iframe = document.createElement('iframe')
      iframe.id = 'resume-print-frame'
      iframe.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;'
      document.body.appendChild(iframe)
    }

    const doc = iframe.contentDocument || iframe.contentWindow.document
    doc.open()
    doc.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${resume.personal.name} - Resume</title>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Inter', sans-serif; color: #1e293b; line-height: 1.6; padding: 40px; max-width: 800px; margin: 0 auto; }
          h1 { font-size: 28px; font-weight: 700; color: #0f172a; }
          h2 { font-size: 16px; font-weight: 600; color: #1a73e8; border-bottom: 2px solid #1a73e8; padding-bottom: 4px; margin: 20px 0 12px; text-transform: uppercase; letter-spacing: 0.05em; }
          h3 { font-size: 15px; font-weight: 600; color: #1e293b; }
          p, li { font-size: 13px; color: #475569; }
          .header { text-align: center; margin-bottom: 24px; }
          .header .title { color: #64748b; font-size: 15px; margin: 4px 0 8px; }
          .header .contact { display: flex; justify-content: center; gap: 16px; flex-wrap: wrap; font-size: 12px; color: #64748b; }
          .header .contact a { color: #1a73e8; text-decoration: none; }
          .summary { font-size: 13px; color: #475569; text-align: center; max-width: 600px; margin: 0 auto 16px; font-style: italic; }
          .grid { display: flex; justify-content: space-between; margin-bottom: 6px; }
          .grid .right { color: #64748b; font-size: 12px; }
          .desc { font-size: 13px; color: #475569; margin-top: 4px; }
          .skills-list { display: flex; flex-wrap: wrap; gap: 6px; }
          .skill-tag { background: #eef2ff; color: #1a73e8; padding: 3px 10px; border-radius: 12px; font-size: 12px; font-weight: 500; }
          ul { padding-left: 18px; margin-top: 4px; list-style: disc; }
          li { font-size: 13px; margin-bottom: 2px; }
          .item { margin-bottom: 14px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        ${previewHtml}
      </body>
      </html>
    `)
    doc.close()

    // Wait for fonts to load, then print
    setTimeout(() => {
      iframe.contentWindow.focus()
      iframe.contentWindow.print()
    }, 500)
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setUploadMsg('File too large. Max 5MB.')
      return
    }
    if (!file.name.endsWith('.pdf') && !file.name.endsWith('.docx') && !file.name.endsWith('.doc')) {
      setUploadMsg('Only PDF, DOC, or DOCX files allowed.')
      return
    }

    setUploading(true)
    setUploadMsg('')
    const formData = new FormData()
    formData.append('file', file)
    formData.append('userId', user?.id || '')

    try {
      const resp = await fetch('http://localhost:8080/api/files/upload', {
        method: 'POST',
        body: formData,
      })
      if (resp.ok) {
        setUploadMsg(`✅ "${file.name}" uploaded successfully!`)
      } else {
        setUploadMsg('Upload failed. Backend may be offline.')
      }
    } catch {
      setUploadMsg('Upload failed. Start the backend to enable uploads.')
    }
    setUploading(false)
  }

  const tabs = [
    { key: 'personal', label: '👤 Personal', icon: '👤' },
    { key: 'education', label: '🎓 Education', icon: '🎓' },
    { key: 'experience', label: '💼 Experience', icon: '💼' },
    { key: 'skills', label: '⚡ Skills', icon: '⚡' },
    { key: 'projects', label: '🚀 Projects', icon: '🚀' },
    { key: 'certifications', label: '📜 Certifications', icon: '📜' },
  ]

  const p = resume.personal
  const skillsList = (resume.skills || '').split(',').map(s => s.trim()).filter(Boolean)

  return (
    <div className="rb-page" id="resume-builder-page">
      <div className="rb-header" ref={headerRef}>
        <div className="container">
          <h1 className="rb-title">Resume <span className="gradient-text">Builder</span></h1>
          <p className="rb-subtitle">Create a professional, ATS-friendly resume in minutes</p>
        </div>
      </div>

      <div className="container rb-layout">
        {/* Editor */}
        <div className="rb-editor">
          {/* Upload existing resume */}
          <div className="rb-upload-box">
            <div className="rb-upload-label">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
              <span>Upload Existing Resume</span>
            </div>
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileUpload} id="resume-upload-input" disabled={uploading} />
            <p className="rb-upload-hint">PDF, DOC, or DOCX — max 5MB</p>
            {uploadMsg && <p className={`rb-upload-msg ${uploadMsg.includes('✅') ? 'success' : 'error'}`}>{uploadMsg}</p>}
          </div>

          <div className="rb-divider-text"><span>or build from scratch</span></div>

          {/* Tabs */}
          <div className="rb-tabs">
            {tabs.map(t => (
              <button key={t.key} className={`rb-tab ${activeTab === t.key ? 'active' : ''}`} onClick={() => setActiveTab(t.key)}>
                {t.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          <div className="rb-form">
            {activeTab === 'personal' && (
              <div className="rb-form-section">
                <div className="rb-form-row">
                  <div className="input-group"><label>Full Name *</label><input className="input-field" value={p.name} onChange={e => update('personal', 'name', e.target.value)} placeholder="e.g. Priya Sharma" /></div>
                  <div className="input-group"><label>Job Title</label><input className="input-field" value={p.title} onChange={e => update('personal', 'title', e.target.value)} placeholder="e.g. Full Stack Developer" /></div>
                </div>
                <div className="rb-form-row">
                  <div className="input-group"><label>Email *</label><input className="input-field" value={p.email} onChange={e => update('personal', 'email', e.target.value)} placeholder="priya@example.com" /></div>
                  <div className="input-group"><label>Phone</label><input className="input-field" value={p.phone} onChange={e => update('personal', 'phone', e.target.value)} placeholder="+91 98765 43210" /></div>
                </div>
                <div className="rb-form-row">
                  <div className="input-group"><label>Location</label><input className="input-field" value={p.location} onChange={e => update('personal', 'location', e.target.value)} placeholder="Bangalore, India" /></div>
                  <div className="input-group"><label>LinkedIn</label><input className="input-field" value={p.linkedin} onChange={e => update('personal', 'linkedin', e.target.value)} placeholder="linkedin.com/in/priya" /></div>
                </div>
                <div className="input-group"><label>Portfolio / Website</label><input className="input-field" value={p.portfolio} onChange={e => update('personal', 'portfolio', e.target.value)} placeholder="https://priya.dev" /></div>
                <div className="input-group"><label>Professional Summary</label><textarea className="input-field" rows="3" value={p.summary} onChange={e => update('personal', 'summary', e.target.value)} placeholder="Brief overview of your experience and goals..." /></div>
              </div>
            )}

            {activeTab === 'education' && (
              <div className="rb-form-section">
                {resume.education.map((edu, i) => (
                  <div key={i} className="rb-card-item">
                    <div className="rb-card-item-header"><span>Education #{i + 1}</span>{i > 0 && <button className="rb-remove-btn" onClick={() => removeItem('education', i)}>✕</button>}</div>
                    <div className="rb-form-row">
                      <div className="input-group"><label>Degree</label><input className="input-field" value={edu.degree} onChange={e => updateArray('education', i, 'degree', e.target.value)} placeholder="B.Tech Computer Science" /></div>
                      <div className="input-group"><label>Institution</label><input className="input-field" value={edu.institution} onChange={e => updateArray('education', i, 'institution', e.target.value)} placeholder="IIT Bangalore" /></div>
                    </div>
                    <div className="rb-form-row">
                      <div className="input-group"><label>Year</label><input className="input-field" value={edu.year} onChange={e => updateArray('education', i, 'year', e.target.value)} placeholder="2020 - 2024" /></div>
                      <div className="input-group"><label>Grade / CGPA</label><input className="input-field" value={edu.grade} onChange={e => updateArray('education', i, 'grade', e.target.value)} placeholder="8.5 CGPA" /></div>
                    </div>
                  </div>
                ))}
                <button className="btn btn-ghost rb-add-btn" onClick={() => addItem('education', { degree: '', institution: '', year: '', grade: '' })}>+ Add Education</button>
              </div>
            )}

            {activeTab === 'experience' && (
              <div className="rb-form-section">
                {resume.experience.map((exp, i) => (
                  <div key={i} className="rb-card-item">
                    <div className="rb-card-item-header"><span>Experience #{i + 1}</span>{i > 0 && <button className="rb-remove-btn" onClick={() => removeItem('experience', i)}>✕</button>}</div>
                    <div className="rb-form-row">
                      <div className="input-group"><label>Role / Title</label><input className="input-field" value={exp.role} onChange={e => updateArray('experience', i, 'role', e.target.value)} placeholder="Senior React Developer" /></div>
                      <div className="input-group"><label>Company</label><input className="input-field" value={exp.company} onChange={e => updateArray('experience', i, 'company', e.target.value)} placeholder="TechCorp India" /></div>
                    </div>
                    <div className="input-group"><label>Duration</label><input className="input-field" value={exp.duration} onChange={e => updateArray('experience', i, 'duration', e.target.value)} placeholder="Jan 2022 - Present" /></div>
                    <div className="input-group"><label>Description (one bullet per line)</label><textarea className="input-field" rows="3" value={exp.description} onChange={e => updateArray('experience', i, 'description', e.target.value)} placeholder="Led a team of 5 developers...&#10;Improved performance by 40%..." /></div>
                  </div>
                ))}
                <button className="btn btn-ghost rb-add-btn" onClick={() => addItem('experience', { role: '', company: '', duration: '', description: '' })}>+ Add Experience</button>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="rb-form-section">
                <div className="input-group">
                  <label>Skills (comma-separated)</label>
                  <textarea className="input-field" rows="3" value={resume.skills} onChange={e => setResume(prev => ({ ...prev, skills: e.target.value }))} placeholder="React, JavaScript, TypeScript, Node.js, Java, Spring Boot, MySQL, Docker, AWS" />
                </div>
                <div className="input-group">
                  <label>Languages (comma-separated)</label>
                  <input className="input-field" value={resume.languages} onChange={e => setResume(prev => ({ ...prev, languages: e.target.value }))} placeholder="English (Fluent), Hindi (Native), German (Basic)" />
                </div>
                {skillsList.length > 0 && (
                  <div className="rb-skill-preview">
                    <label>Preview:</label>
                    <div className="rb-skill-tags">{skillsList.map((s, i) => <span key={i} className="skill-tag-preview">{s}</span>)}</div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'projects' && (
              <div className="rb-form-section">
                {resume.projects.map((proj, i) => (
                  <div key={i} className="rb-card-item">
                    <div className="rb-card-item-header"><span>Project #{i + 1}</span>{i > 0 && <button className="rb-remove-btn" onClick={() => removeItem('projects', i)}>✕</button>}</div>
                    <div className="rb-form-row">
                      <div className="input-group"><label>Project Name</label><input className="input-field" value={proj.name} onChange={e => updateArray('projects', i, 'name', e.target.value)} placeholder="NaukriPoint Job Portal" /></div>
                      <div className="input-group"><label>Technologies</label><input className="input-field" value={proj.tech} onChange={e => updateArray('projects', i, 'tech', e.target.value)} placeholder="React, Spring Boot, MySQL" /></div>
                    </div>
                    <div className="input-group"><label>Description</label><textarea className="input-field" rows="2" value={proj.description} onChange={e => updateArray('projects', i, 'description', e.target.value)} placeholder="A full-stack job portal..." /></div>
                    <div className="input-group"><label>Link</label><input className="input-field" value={proj.link} onChange={e => updateArray('projects', i, 'link', e.target.value)} placeholder="https://github.com/..." /></div>
                  </div>
                ))}
                <button className="btn btn-ghost rb-add-btn" onClick={() => addItem('projects', { name: '', description: '', tech: '', link: '' })}>+ Add Project</button>
              </div>
            )}

            {activeTab === 'certifications' && (
              <div className="rb-form-section">
                {resume.certifications.map((cert, i) => (
                  <div key={i} className="rb-card-item">
                    <div className="rb-card-item-header"><span>Certification #{i + 1}</span>{i > 0 && <button className="rb-remove-btn" onClick={() => removeItem('certifications', i)}>✕</button>}</div>
                    <div className="rb-form-row">
                      <div className="input-group"><label>Certificate Name</label><input className="input-field" value={cert.name} onChange={e => updateArray('certifications', i, 'name', e.target.value)} placeholder="AWS Solutions Architect" /></div>
                      <div className="input-group"><label>Issuer</label><input className="input-field" value={cert.issuer} onChange={e => updateArray('certifications', i, 'issuer', e.target.value)} placeholder="Amazon Web Services" /></div>
                    </div>
                    <div className="input-group"><label>Year</label><input className="input-field" value={cert.year} onChange={e => updateArray('certifications', i, 'year', e.target.value)} placeholder="2024" /></div>
                  </div>
                ))}
                <button className="btn btn-ghost rb-add-btn" onClick={() => addItem('certifications', { name: '', issuer: '', year: '' })}>+ Add Certification</button>
              </div>
            )}
          </div>
        </div>

        {/* Live Preview */}
        <div className="rb-preview-panel">
          <div className="rb-preview-actions">
            <button className="btn btn-primary rb-download-btn" onClick={handleDownloadPDF} id="download-resume-btn">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              Download PDF
            </button>
          </div>

          <div className="rb-preview" ref={previewRef}>
            {/* Header */}
            <div className="header">
              <h1>{p.name || 'Your Name'}</h1>
              {p.title && <div className="title">{p.title}</div>}
              <div className="contact">
                {p.email && <span>{p.email}</span>}
                {p.phone && <span>{p.phone}</span>}
                {p.location && <span>{p.location}</span>}
                {p.linkedin && <a href={`https://${p.linkedin}`}>{p.linkedin}</a>}
                {p.portfolio && <a href={p.portfolio}>{p.portfolio}</a>}
              </div>
            </div>

            {p.summary && (
              <>
                <h2>Summary</h2>
                <p className="summary">{p.summary}</p>
              </>
            )}

            {resume.experience.some(e => e.role) && (
              <>
                <h2>Experience</h2>
                {resume.experience.filter(e => e.role).map((exp, i) => (
                  <div key={i} className="item">
                    <div className="grid"><h3>{exp.role} — {exp.company}</h3><span className="right">{exp.duration}</span></div>
                    {exp.description && (
                      <ul>{exp.description.split('\n').filter(Boolean).map((line, j) => <li key={j}>{line}</li>)}</ul>
                    )}
                  </div>
                ))}
              </>
            )}

            {resume.education.some(e => e.degree) && (
              <>
                <h2>Education</h2>
                {resume.education.filter(e => e.degree).map((edu, i) => (
                  <div key={i} className="item">
                    <div className="grid"><h3>{edu.degree}</h3><span className="right">{edu.year}</span></div>
                    <p className="desc">{edu.institution}{edu.grade ? ` — ${edu.grade}` : ''}</p>
                  </div>
                ))}
              </>
            )}

            {skillsList.length > 0 && (
              <>
                <h2>Skills</h2>
                <div className="skills-list">{skillsList.map((s, i) => <span key={i} className="skill-tag">{s}</span>)}</div>
              </>
            )}

            {resume.projects.some(p => p.name) && (
              <>
                <h2>Projects</h2>
                {resume.projects.filter(p => p.name).map((proj, i) => (
                  <div key={i} className="item">
                    <div className="grid"><h3>{proj.name}</h3>{proj.tech && <span className="right">{proj.tech}</span>}</div>
                    {proj.description && <p className="desc">{proj.description}</p>}
                    {proj.link && <a href={proj.link} style={{ fontSize: '12px', color: '#1a73e8' }}>{proj.link}</a>}
                  </div>
                ))}
              </>
            )}

            {resume.certifications.some(c => c.name) && (
              <>
                <h2>Certifications</h2>
                {resume.certifications.filter(c => c.name).map((cert, i) => (
                  <div key={i} className="item">
                    <div className="grid"><h3>{cert.name}</h3><span className="right">{cert.year}</span></div>
                    <p className="desc">{cert.issuer}</p>
                  </div>
                ))}
              </>
            )}

            {resume.languages && (
              <>
                <h2>Languages</h2>
                <p>{resume.languages}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
