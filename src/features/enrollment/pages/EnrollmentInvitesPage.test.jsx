import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from 'src/test-utils/renderWithProviders'
import EnrollmentInvitesPage from './EnrollmentInvitesPage'
import enrollmentInvitesApi from '../api/enrollmentInvitesApi'

vi.mock('../api/enrollmentInvitesApi', () => ({
  default: {
    list: vi.fn(),
    readiness: vi.fn(),
    create: vi.fn(),
    resend: vi.fn(),
    revoke: vi.fn(),
  },
}))

vi.mock('../../workspace/api/activitiesApi', () => ({
  listActivities: vi.fn().mockResolvedValue([{ id: 'act1', name: 'Skating' }]),
}))

vi.mock('../../batches/api/batchesApi', () => ({
  batchesApi: {
    listBatches: vi.fn().mockResolvedValue({
      batches: [{ id: 'b1', name: 'Morning', activityId: 'act1' }],
    }),
  },
}))

vi.mock('../../payments/api/feePlansApi', () => ({
  default: {
    list: vi.fn().mockResolvedValue([{ id: 'p1', name: '3-day' }]),
    listBillingOptions: vi.fn().mockResolvedValue([{ id: 'o1', name: 'Monthly' }]),
  },
}))

describe('EnrollmentInvitesPage', () => {
  beforeEach(() => {
    enrollmentInvitesApi.list.mockReset()
    enrollmentInvitesApi.readiness.mockReset()
    enrollmentInvitesApi.create.mockReset()
    enrollmentInvitesApi.list.mockResolvedValue({ invites: [] })
    enrollmentInvitesApi.readiness.mockResolvedValue({ ready: true, gaps: [] })
  })

  it('shows invitation-first empty state and creates an invite from a phone number', async () => {
    const user = userEvent.setup()
    enrollmentInvitesApi.create.mockResolvedValue({
      invite: {
        id: 'inv1',
        link: 'https://onrep.test/enroll?code=XYZ',
        whatsappShareUrl: 'https://wa.me/?text=hi',
      },
    })
    enrollmentInvitesApi.list
      .mockResolvedValueOnce({ invites: [] })
      .mockResolvedValueOnce({
        invites: [
          {
            id: 'inv1',
            phone: '+919876543210',
            status: 'pending',
            accessMode: 'recipient_choice',
            expiresAt: new Date().toISOString(),
          },
        ],
      })

    renderWithProviders(<EnrollmentInvitesPage />)

    expect(await screen.findByText(/Enrollment invites/i)).toBeInTheDocument()
    expect(screen.getByText(/No enrollment invites yet/i)).toBeInTheDocument()

    const phoneInput = screen.getByPlaceholderText('9876543210')
    await user.clear(phoneInput)
    await user.type(phoneInput, '9876543210')
    await user.click(screen.getByRole('button', { name: /^Create$/i }))

    await waitFor(() => {
      expect(enrollmentInvitesApi.create).toHaveBeenCalledWith(
        expect.objectContaining({ phone: '+919876543210' })
      )
    })

    expect(await screen.findByText(/Invite ready/i)).toBeInTheDocument()
    expect(screen.getByText(/Copy link/i)).toBeInTheDocument()
  })

  it('surfaces readiness gaps before create', async () => {
    enrollmentInvitesApi.readiness.mockResolvedValue({
      ready: false,
      gaps: [{ code: 'MISSING_FEE_PLAN', message: 'Configure at least one training fee plan.' }],
    })

    renderWithProviders(<EnrollmentInvitesPage />)

    expect(await screen.findByText(/Configure the academy before inviting/i)).toBeInTheDocument()
    expect(screen.getByText(/training fee plan/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Create$/i })).toBeDisabled()
  })
})
