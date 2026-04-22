import api from './api'

const applicationService = {
  // Apply to a job
  apply: async (jobId, userId, coverLetter = '', resumeUrl = '', phone = '', skills = '') => {
    const response = await api.post('/applications', {
      jobId,
      userId,
      coverLetter,
      resumeUrl,
      phone,
      skills,
    })
    return response.data
  },

  // Get all applications by user
  getByUser: async (userId) => {
    try {
      const response = await api.get(`/applications/user/${userId}`)
      return response.data
    } catch (error) {
      console.warn('Backend unavailable:', error.message)
      return []
    }
  },

  // Get all applications for a job (employer view)
  getByJob: async (jobId) => {
    try {
      const response = await api.get(`/applications/job/${jobId}`)
      return response.data
    } catch (error) {
      console.warn('Backend unavailable:', error.message)
      return []
    }
  },

  // Update application status (employer)
  updateStatus: async (applicationId, status) => {
    const response = await api.put(`/applications/${applicationId}/status`, { status })
    return response.data
  },


}

export default applicationService
