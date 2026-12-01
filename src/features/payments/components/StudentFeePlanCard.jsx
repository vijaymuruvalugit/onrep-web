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

export default function StudentFeePlanCard({
  studentId,
  activityId,
  batchIds = [],
  currentFeePlan = null,
  onChanged,
}) {
  const [plans, setPlans] = useState([])
  const [feePlanId, setFeePlanId] = useState(currentFeePlan?.id || '')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setFeePlanId(currentFeePlan?.id || '')
  }, [currentFeePlan?.id])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    feePlansApi
      .list({ activityId: activityId || undefined, includeInactive: false })
      .then((rows) => {
        if (cancelled) return
        let list = rows || []
        // Auto-select when exactly one eligible plan and none assigned yet.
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

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      await feePlansApi.assign({
        studentId,
        feePlanId: feePlanId || null,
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
            {selected ? (
              <div className="small text-body-secondary mb-3">
                Applicable fee: ₹{selected.monthlyFeeInr || selected.monthly_fee_inr}/month
                {selected.name ? ` · ${selected.name}` : ''}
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
