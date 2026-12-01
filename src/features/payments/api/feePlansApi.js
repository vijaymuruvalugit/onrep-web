import http from '../../../api/http'

export const feePlansApi = {
  async list({ activityId, includeInactive = true } = {}) {
    const { data } = await http.get('/fee-plans', {
      params: {
        ...(activityId ? { activityId } : {}),
        ...(includeInactive ? { includeInactive: 'true' } : {}),
      },
    })
    return data?.plans || []
  },

  async create(payload) {
    const { data } = await http.post('/fee-plans', payload)
    return data?.plan || null
  },

  async update(planId, payload) {
    const { data } = await http.patch(`/fee-plans/${planId}`, payload)
    return data?.plan || null
  },

  async archive(planId) {
    const { data } = await http.post(`/fee-plans/${planId}/archive`)
    return data || null
  },

  async assign({ studentId, feePlanId, billingOptionId, batchIds }) {
    const { data } = await http.put('/fee-plans/assignments', {
      studentId,
      feePlanId,
      ...(billingOptionId !== undefined ? { billingOptionId } : {}),
      ...(Array.isArray(batchIds) ? { batchIds } : {}),
    })
    return data?.assignment || null
  },

  async listBillingOptions(planId, { includeInactive = true } = {}) {
    const { data } = await http.get(`/fee-plans/${planId}/billing-options`, {
      params: includeInactive ? { includeInactive: 'true' } : undefined,
    })
    return data?.options || []
  },

  async createBillingOption(planId, payload) {
    const { data } = await http.post(`/fee-plans/${planId}/billing-options`, payload)
    return data?.option || null
  },

  async updateBillingOption(planId, optionId, payload) {
    const { data } = await http.patch(`/fee-plans/${planId}/billing-options/${optionId}`, payload)
    return data?.option || null
  },
}

export default feePlansApi
