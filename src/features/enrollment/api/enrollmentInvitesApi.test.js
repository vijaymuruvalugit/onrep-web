import { beforeEach, describe, expect, it, vi } from 'vitest'
import enrollmentInvitesApi from './enrollmentInvitesApi'
import http from '../../../api/http'

vi.mock('../../../api/http', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    delete: vi.fn(),
  },
}))

describe('enrollmentInvitesApi', () => {
  beforeEach(() => {
    http.get.mockReset()
    http.post.mockReset()
    http.delete.mockReset()
  })

  it('lists invites', async () => {
    http.get.mockResolvedValue({ data: { invites: [{ id: 'i1', status: 'pending' }] } })
    const data = await enrollmentInvitesApi.list({ status: 'pending' })
    expect(http.get).toHaveBeenCalledWith('/enrollment-invites', { params: { status: 'pending' } })
    expect(data.invites).toHaveLength(1)
  })

  it('loads readiness gaps', async () => {
    http.get.mockResolvedValue({
      data: { ready: false, gaps: [{ code: 'MISSING_FEE_PLAN', message: 'Configure plan' }] },
    })
    const data = await enrollmentInvitesApi.readiness()
    expect(http.get).toHaveBeenCalledWith('/enrollment-invites/readiness')
    expect(data.ready).toBe(false)
    expect(data.gaps[0].code).toBe('MISSING_FEE_PLAN')
  })

  it('creates an invite with phone payload', async () => {
    http.post.mockResolvedValue({
      data: { invite: { id: 'i2', link: 'https://example.test/enroll?code=ABC' } },
    })
    const data = await enrollmentInvitesApi.create({
      phone: '+919876543210',
      accessMode: 'guardian',
    })
    expect(http.post).toHaveBeenCalledWith('/enrollment-invites', {
      phone: '+919876543210',
      accessMode: 'guardian',
    })
    expect(data.invite.link).toContain('/enroll')
  })

  it('resends and revokes by id', async () => {
    http.post.mockResolvedValue({ data: { invite: { id: 'i3' } } })
    http.delete.mockResolvedValue({ data: { revoked: true } })
    await enrollmentInvitesApi.resend('i3')
    expect(http.post).toHaveBeenCalledWith('/enrollment-invites/i3/resend')
    await enrollmentInvitesApi.revoke('i3')
    expect(http.delete).toHaveBeenCalledWith('/enrollment-invites/i3')
  })
})
