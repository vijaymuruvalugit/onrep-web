import React, { useEffect, useMemo, useState } from 'react'
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CFormLabel,
  CFormSelect,
  CSpinner,
} from '@coreui/react'
import feePlansApi from '../api/feePlansApi'

function frequencyLabel(plan) {
  if (!plan) return ''
  if (plan.frequencyType === 'unlimited') return 'Unlimited'
  if (plan.frequencyType === 'unspecified') return 'Not specified'
  return `${plan.frequencyQuantity || ''} ${String(plan.frequencyType || '').replace(/_/g, ' ')}`.trim()
}

function optionLabel(option) {
  if (!option) return ''
  const freq = String(option.billingFrequency || '').replace(/_/g, ' ')
  return `${option.name || freq} — ₹${option.amountInr}`
}

export default function StudentFeePlanCard({
  studentId,
  activityId,
  batchIds = [],
  currentFeePlan = null,
  currentBillingOption = null,
  currentCoverage = null,
  onChanged,
}) {
  const [plans, setPlans] = useState([])
  const [feePlanId, setFeePlanId] = useState(currentFeePlan?.id || '')
  const [billingOptionId, setBillingOptionId] = useState(currentBillingOption?.id || '')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setFeePlanId(currentFeePlan?.id || '')
    setBillingOptionId(currentBillingOption?.id || '')
  }, [currentFeePlan?.id, currentBillingOption?.id])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    feePlansApi
      .list({ activityId: activityId || undefined, includeInactive: false })
      .then((rows) => {
        if (cancelled) return
        let list = rows || []
        if (!currentFeePlan?.id && list.length === 1) {
          setFeePlanId(list[0].id)
        }
        if (batchIds.length > 0) {
          list = list.filter(
            (p) => !p.batchIds?.length || p.batchIds.some((id) => batchIds.includes(String(id)))
          )
        }
        setPlans(list)
      })
      .catch((e) => {
        if (!cancelled) setError(e?.message || 'Failed to load plans')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [activityId, batchIds.join('|'), currentFeePlan?.id])

  const selected = useMemo(
    () => plans.find((p) => String(p.id) === String(feePlanId)) || currentFeePlan,
    [plans, feePlanId, currentFeePlan]
  )

  const options = useMemo(() => {
    const list = (selected?.billingOptions || []).filter((o) => o.isActive !== false)
    return list
  }, [selected])

  useEffect(() => {
    if (!feePlanId) {
      setBillingOptionId('')
      return
    }
    if (!options.length) return
    if (options.length === 1) {
      setBillingOptionId(options[0].id)
      return
    }
    if (billingOptionId && options.some((o) => String(o.id) === String(billingOptionId))) return
    const monthly = options.find((o) => o.billingFrequency === 'monthly')
    setBillingOptionId(monthly?.id || options[0].id)
  }, [feePlanId, options.map((o) => o.id).join('|')])

  const selectedOption = useMemo(
    () => options.find((o) => String(o.id) === String(billingOptionId)) || currentBillingOption,
    [options, billingOptionId, currentBillingOption]
  )

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      await feePlansApi.assign({
        studentId,
        feePlanId: feePlanId || null,
        billingOptionId: feePlanId ? billingOptionId || null : null,
        batchIds: batchIds.length ? batchIds : undefined,
      })
      if (typeof onChanged === 'function') onChanged()
    } catch (e) {
      setError(e?.message || 'Failed to assign plan')
    } finally {
      setSaving(false)
    }
  }

  return (
    <CCard className="mb-3">
      <CCardHeader>
        <strong>Training plan</strong>
      </CCardHeader>
      <CCardBody>
        {error ? <CAlert color="danger">{error}</CAlert> : null}
        {loading ? (
          <CSpinner size="sm" />
        ) : plans.length === 0 && !currentFeePlan ? (
          <div className="small text-body-secondary">
            No active training plans for this activity. Legacy batch/student fees still apply.
          </div>
        ) : (
          <>
            <div className="mb-3">
              <CFormLabel htmlFor="studentFeePlan">Plan</CFormLabel>
              <CFormSelect
                id="studentFeePlan"
                value={feePlanId}
                onChange={(e) => setFeePlanId(e.target.value)}
              >
                <option value="">No plan (use legacy fees)</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} — ₹{p.monthlyFeeInr}/mo ({frequencyLabel(p)})
                  </option>
                ))}
              </CFormSelect>
            </div>
            {feePlanId && options.length > 0 ? (
              <div className="mb-3">
                <CFormLabel htmlFor="studentBillingOption">Billing option</CFormLabel>
                <CFormSelect
                  id="studentBillingOption"
                  value={billingOptionId}
                  onChange={(e) => setBillingOptionId(e.target.value)}
                >
                  {options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {optionLabel(o)}
                    </option>
                  ))}
                </CFormSelect>
              </div>
            ) : null}
            {selectedOption ? (
              <div className="small text-body-secondary mb-3">
                Payable: ₹{selectedOption.amountInr || selected?.monthlyFeeInr}
                {selectedOption.billingFrequency
                  ? ` · ${String(selectedOption.billingFrequency).replace(/_/g, ' ')}`
                  : ''}
                {selected?.name ? ` · ${selected.name}` : ''}
              </div>
            ) : selected ? (
              <div className="small text-body-secondary mb-3">
                Applicable fee: ₹{selected.monthlyFeeInr || selected.monthly_fee_inr}/month
                {selected.name ? ` · ${selected.name}` : ''}
              </div>
            ) : null}
            {currentCoverage ? (
              <div className="small mb-3">
                Current coverage: {currentCoverage.coverageStart} → {currentCoverage.coverageEnd}
                {currentCoverage.nextBillingStart
                  ? ` · Next billing ${currentCoverage.nextBillingStart}`
                  : ''}
              </div>
            ) : null}
            <CButton color="primary" disabled={saving} onClick={handleSave}>
              {saving ? <CSpinner size="sm" /> : 'Save plan'}
            </CButton>
          </>
        )}
      </CCardBody>
    </CCard>
  )
}
