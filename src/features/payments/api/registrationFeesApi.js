import http from '../../../api/http'

export const registrationFeesApi = {
  async listCharges({ includeInactive = true } = {}) {
    const { data } = await http.get('/registration-fees/charges', {
      params: includeInactive ? { includeInactive: 'true' } : undefined,
    })
    return data?.charges || []
  },

  async getApplicable({ activityId } = {}) {
    const { data } = await http.get('/registration-fees/applicable', {
      params: activityId ? { activityId } : undefined,
    })
    return data?.charge || null
  },

  async createCharge(payload) {
    const { data } = await http.post('/registration-fees/charges', payload)
    return data?.charge || null
  },

  async updateCharge(id, payload) {
    const { data } = await http.patch(`/registration-fees/charges/${id}`, payload)
    return data?.charge || null
  },

  async archiveCharge(id) {
    const { data } = await http.post(`/registration-fees/charges/${id}/archive`)
    return data || null
  },

  async getStudent(studentId, { activityId } = {}) {
    const { data } = await http.get(`/registration-fees/students/${studentId}`, {
      params: activityId ? { activityId } : undefined,
    })
    return data || {}
  },

  async applyStudent(studentId, payload) {
    const { data } = await http.post(`/registration-fees/students/${studentId}/apply`, payload)
    return data || null
  },

  async waiveStudent(studentId, payload = {}) {
    const { data } = await http.post(`/registration-fees/students/${studentId}/waive`, payload)
    return data || null
  },

  async issueFirstInvoice(studentId, payload = {}) {
    const { data } = await http.post(`/registration-fees/students/${studentId}/first-invoice`, payload)
    return data || null
  },
}

export default registrationFeesApi
