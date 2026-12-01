import { describe, expect, it } from 'vitest'
import { transactionStatusLabel } from './obligationStatus'

describe('transactionStatusLabel', () => {
  it('labels Razorpay confirmed as Paid online', () => {
    expect(transactionStatusLabel({ status: 'CONFIRMED', method: 'RAZORPAY' })).toBe('Paid online')
  })

  it('reserves confirm language for parent reports', () => {
    expect(transactionStatusLabel({ status: 'PENDING_COACH', method: 'UPI' })).toBe(
      'Reported — awaiting coach confirmation',
    )
    expect(transactionStatusLabel('CONFIRMED')).toBe('Paid / settled')
  })
})
