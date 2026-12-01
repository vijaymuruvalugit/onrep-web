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

  async assign({ studentId, feePlanId, batchIds }) {
    const { data } = await http.put('/fee-plans/assignments', {
      studentId,
      feePlanId,
      ...(Array.isArray(batchIds) ? { batchIds } : {}),
    })
    return data?.assignment || null
  },
}

export default feePlansApi
