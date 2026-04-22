import api from './api'

const userService = {
  // Get user profile
  getProfile: async (userId) => {
    try {
      const response = await api.get(`/users/${userId}`)
      return response.data
    } catch (error) {
      console.warn('Backend unavailable:', error.message)
      return null
    }
  },

  // Update user profile
  updateProfile: async (userId, profileData) => {
    const response = await api.put(`/users/${userId}`, profileData)
    return response.data
  },

  // Upload resume
  uploadResume: async (userId, file) => {
    const formData = new FormData()
    formData.append('file', file)
    const response = await api.post(`/users/${userId}/resume`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    return response.data
  },

  // Save a job
  saveJob: async (userId, jobId) => {
    const response = await api.post(`/users/${userId}/saved-jobs/${jobId}`)
    return response.data
  },

  // Unsave a job
  unsaveJob: async (userId, jobId) => {
    const response = await api.delete(`/users/${userId}/saved-jobs/${jobId}`)
    return response.data
  },

  // Get saved jobs
  getSavedJobs: async (userId) => {
    const response = await api.get(`/users/${userId}/saved-jobs`)
    return response.data
  },
}

export default userService
