import http from '../../../core/api/http'

const enrollmentInvitesApi = {
  async list(params = {}) {
    const { data } = await http.get('/enrollment-invites', { params })
    return data || {}
  },

  async readiness() {
    const { data } = await http.get('/enrollment-invites/readiness')
    return data || {}
  },

  async create(payload) {
    const { data } = await http.post('/enrollment-invites', payload)
    return data || {}
  },

  async resend(inviteId) {
    const { data } = await http.post(`/enrollment-invites/${encodeURIComponent(inviteId)}/resend`)
    return data || {}
  },

  async revoke(inviteId) {
    const { data } = await http.delete(`/enrollment-invites/${encodeURIComponent(inviteId)}`)
    return data || {}
  },
}

export default enrollmentInvitesApi
