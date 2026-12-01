/**
 * Coach-facing badges derived only from obligation API fields (single source of truth).
 *
 * Online Razorpay settlement must never look like coach Confirm.
 * Confirm language is reserved for parent report-paid claims.
 */

export function obligationOutstandingAmount(ob) {
  if (ob?.outstanding_amount != null && ob.outstanding_amount !== '') {
    return Number(ob.outstanding_amount)
  }
  if (ob?.remaining_amount != null && ob.remaining_amount !== '') {
    return Number(ob.remaining_amount)
  }
  return 0
}

/** Coach may select / record / mark paid only while something is still outstanding. */
export function canCollectObligation(ob) {
  if (!ob) return false
  const state = String(ob.fee_state || ob.payment_status || '').toLowerCase()
  if (state === 'paid' || state === 'waived') return false
  return obligationOutstandingAmount(ob) > 0
}

export function coachObligationBadges(ob) {
  const state = String(ob.fee_state || ob.payment_status || '').toLowerCase()
  const outstanding = obligationOutstandingAmount(ob)
  const cash = Number(ob.cash_collected ?? ob.amount_paid) || 0
  const pendingReport = ob.has_pending_parent_report === true

  const badges = []

  if (state === 'waived') {
    badges.push({ key: 'waived', color: 'info', text: 'Waived' })
    return badges
  }

  const paid = state === 'paid' || (outstanding <= 0 && (cash > 0 || state === 'paid'))

  if (pendingReport) {
    badges.push({
      key: 'awaiting-coach',
      color: 'warning',
      text: 'Reported — awaiting coach confirmation',
    })
  }

  if (paid) {
    if (ob.has_confirmed_online_payment === true) {
      badges.push({ key: 'paid-online', color: 'success', text: 'Paid online' })
    } else {
      badges.push({ key: 'paid-manual', color: 'success', text: 'Paid / settled' })
    }
    return badges
  }

  const linkSt = String(ob.razorpay_link_status || '').toUpperCase()
  const exp = ob.razorpay_link_expire_at != null ? new Date(ob.razorpay_link_expire_at) : null
  const expiredByTime = exp != null && !Number.isNaN(exp.getTime()) && exp <= new Date()

  if (linkSt === 'EXPIRED' || expiredByTime) {
    badges.push({ key: 'link-expired', color: 'danger', text: 'Link expired' })
  } else if (linkSt === 'ACTIVE') {
    badges.push({ key: 'link-active', color: 'info', text: 'Online payment link open' })
  } else if (linkSt === 'PAID') {
    badges.push({ key: 'link-paid', color: 'secondary', text: 'Online payment received' })
  } else if (linkSt === 'CANCELLED') {
    badges.push({ key: 'link-cancelled', color: 'secondary', text: 'Cancelled' })
  }

  if (!pendingReport) {
    if (state === 'overdue') {
      badges.push({ key: 'unpaid-overdue', color: 'danger', text: 'Unpaid — overdue' })
    } else {
      badges.push({ key: 'unpaid', color: 'secondary', text: 'Unpaid' })
    }
  }

  return badges
}
