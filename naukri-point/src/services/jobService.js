import api from './api'

const jobService = {
  // Get all jobs (with optional filters), handles paginated response from backend
  getAll: async (filters = {}) => {
    try {
      const params = new URLSearchParams()
      if (filters.keyword) params.set('keyword', filters.keyword)
      if (filters.location) params.set('location', filters.location)
      if (filters.category) params.set('category', filters.category)
      // Request a large page to get all jobs for dashboard views
      params.set('size', '100')

      const response = await api.get(`/jobs?${params.toString()}`)
      // Backend returns paginated object: { content: [...], totalElements, totalPages, currentPage }
      // Extract the content array if paginated, fallback to raw data if already an array
      if (response.data && Array.isArray(response.data.content)) {
        return response.data.content
      }
      return Array.isArray(response.data) ? response.data : []
    } catch (error) {
      console.error('Failed to get jobs:', error.message)
      throw error
    }
  },

  // Get single job by ID, falls back to mock data
  getById: async (id) => {
    try {
      const response = await api.get(`/jobs/${id}`)
      return response.data
    } catch (error) {
      console.error('Failed to get job by id:', error.message)
      throw error
    }
  },

  // Search jobs by keyword
  search: async (keyword) => {
    try {
      const response = await api.get(`/jobs/search?keyword=${encodeURIComponent(keyword)}`)
      return response.data
    } catch (error) {
      console.error('Failed to search jobs:', error.message)
      return []
    }
  },

  // Create a new job posting (employer only)
  create: async (jobData) => {
    const response = await api.post('/jobs', jobData)
    return response.data
  },

  // Update a job posting
  update: async (id, jobData) => {
    const response = await api.put(`/jobs/${id}`, jobData)
    return response.data
  },

  // Delete a job posting
  delete: async (id) => {
    const response = await api.delete(`/jobs/${id}`)
    return response.data
  },

  // Get global simulated network stats
  getGlobalStats: async () => {
    try {
      const response = await api.get('/stats/overview')
      return response.data
    } catch (error) {
      console.warn('Failed to load global stats:', error.message)
      return { activeJobs: 12500, companies: 3200, jobSeekers: 85000, placements: 25000 }
    }
  }
}

export default jobService
