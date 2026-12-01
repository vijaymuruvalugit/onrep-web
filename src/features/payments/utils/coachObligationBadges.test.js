import { canCollectObligation, coachObligationBadges } from './coachObligationBadges'

describe('canCollectObligation', () => {
  it('blocks paid and zero-outstanding fees from mark-paid selection', () => {
    expect(
      canCollectObligation({
        fee_state: 'paid',
        outstanding_amount: '0.00',
      }),
    ).toBe(false)
    expect(
      canCollectObligation({
        fee_state: 'pending',
        outstanding_amount: '0.00',
      }),
    ).toBe(false)
    expect(
      canCollectObligation({
        fee_state: 'pending',
        outstanding_amount: '2500.00',
      }),
    ).toBe(true)
  })
})

describe('coachObligationBadges', () => {
  it('shows a waived charge as waived even when no cash was collected', () => {
    const badges = coachObligationBadges({
      payment_status: 'WAIVED',
      fee_state: 'waived',
      amount_due: '4000.00',
      amount_paid: '0.00',
      cash_collected: '0.00',
      outstanding_amount: '0.00',
      waived_amount: '4000.00',
    })
    expect(badges.map((b) => b.text)).toEqual(['Waived'])
  })

  it('does not treat collected cash as a waiver', () => {
    const badges = coachObligationBadges({
      fee_state: 'paid',
      amount_due: '4000.00',
      cash_collected: '4000.00',
      outstanding_amount: '0.00',
      waived_amount: '0.00',
    })
    expect(badges.map((b) => b.text)).toContain('Paid / settled')
  })

  it('labels Razorpay-settled fees as paid online, not awaiting coach', () => {
    const badges = coachObligationBadges({
      fee_state: 'paid',
      outstanding_amount: '0.00',
      cash_collected: '2500.00',
      has_confirmed_online_payment: true,
      has_pending_parent_report: false,
    })
    expect(badges.map((b) => b.text)).toEqual(['Paid online'])
  })

  it('reserves confirm language for parent report-paid only', () => {
    const unpaid = coachObligationBadges({
      fee_state: 'pending',
      outstanding_amount: '2500.00',
      cash_collected: '0.00',
      has_pending_parent_report: false,
    })
    expect(unpaid.map((b) => b.text)).toEqual(['Unpaid'])
    expect(unpaid.some((b) => /confirm/i.test(b.text))).toBe(false)

    const reported = coachObligationBadges({
      fee_state: 'pending',
      outstanding_amount: '2500.00',
      cash_collected: '0.00',
      has_pending_parent_report: true,
    })
    expect(reported.map((b) => b.text)).toEqual(['Reported — awaiting coach confirmation'])
  })
})
