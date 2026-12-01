import { describe, expect, it } from 'vitest'
import { HOME_STAT_LINKS } from './homeStatLinks'

describe('HOME_STAT_LINKS', () => {
  it('sends each home analytic to a screen where that number can be acted on', () => {
    expect(HOME_STAT_LINKS.activeStudents).toBe('/coach/students')
    expect(HOME_STAT_LINKS.studentsToday).toBe('/coach/students')
    expect(HOME_STAT_LINKS.todayParticipation).toBe('/coach/classes/upcoming')
    expect(HOME_STAT_LINKS.participationRecorded).toBe('/coach/classes/upcoming')
    expect(HOME_STAT_LINKS.todaySessions).toBe('/coach/classes/upcoming')
    expect(HOME_STAT_LINKS.participationPending).toBe('/coach/classes/upcoming')
    expect(HOME_STAT_LINKS.pendingFees).toBe('/coach/payments#pending-fees')
    expect(HOME_STAT_LINKS.collectedMonth).toBe('/coach/payments#payment-history')
    expect(HOME_STAT_LINKS.paymentProofs).toBe('/coach/payments')
    expect(HOME_STAT_LINKS.activeCoaches).toBe('/coach/onboarding/coaches')
    expect(HOME_STAT_LINKS.participationRate).toBe('/coach/academy/insights')
    expect(HOME_STAT_LINKS.sessionsCompleted).toBe('/coach/academy/insights')
  })
})
