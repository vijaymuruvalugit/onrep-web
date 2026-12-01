import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useSelector } from 'react-redux'
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CFormCheck,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import feePlansApi from '../api/feePlansApi'
import { batchesApi } from '../../batches/api/batchesApi'
import { getWorkspaceDisplay } from '../../../core/activityWorkspace/activityDisplay'

const FREQUENCY_OPTIONS = [
  { value: 'days_per_week', label: 'Days per week' },
  { value: 'sessions_per_week', label: 'Sessions per week' },
  { value: 'sessions_per_month', label: 'Sessions per month' },
  { value: 'unlimited', label: 'Unlimited' },
  { value: 'unspecified', label: 'Not specified' },
]

const emptyForm = () => ({
  name: '',
  activityId: '',
  description: '',
  frequencyType: 'days_per_week',
  frequencyQuantity: 3,
  monthlyFeeInr: '',
  batchIds: [],
  isActive: true,
})

function frequencyLabel(plan) {
  if (plan.frequencyType === 'unlimited') return 'Unlimited'
  if (plan.frequencyType === 'unspecified') return 'Not specified'
  const opt = FREQUENCY_OPTIONS.find((o) => o.value === plan.frequencyType)
  return `${plan.frequencyQuantity || ''} ${opt?.label?.toLowerCase() || plan.frequencyType}`.trim()
}

export default function FeePlansCard() {
  const workspaceActivities = useSelector((state) => state.workspace.activities) || []
  const activeActivityId = useSelector((state) => state.workspace.activeActivityId)
  const [plans, setPlans] = useState([])
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [planRows, batchRes] = await Promise.all([
        feePlansApi.list({ includeInactive: true }),
        batchesApi.listBatches(),
      ])
      setPlans(planRows)
      setBatches(batchRes?.batches || [])
    } catch (e) {
      setError(e?.message || 'Failed to load training plans')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (editingId) return
    if (activeActivityId && !form.activityId) {
      setForm((p) => ({ ...p, activityId: activeActivityId }))
    }
  }, [activeActivityId, editingId, form.activityId])

  const activityBatches = useMemo(() => {
    if (!form.activityId) return batches
    return batches.filter(
      (b) => String(b.activity_id || b.activityId || '') === String(form.activityId)
    )
  }, [batches, form.activityId])

  const needsQuantity =
    form.frequencyType !== 'unlimited' && form.frequencyType !== 'unspecified'

  const startEdit = (plan) => {
    setEditingId(plan.id)
    setForm({
      name: plan.name || '',
      activityId: plan.activityId || '',
      description: plan.description || '',
      frequencyType: plan.frequencyType || 'unspecified',
      frequencyQuantity: plan.frequencyQuantity || 1,
      monthlyFeeInr: plan.monthlyFeeInr || '',
      batchIds: Array.isArray(plan.batchIds) ? plan.batchIds.map(String) : [],
      isActive: plan.isActive !== false,
    })
  }

  const resetForm = () => {
    setEditingId(null)
    setForm({
      ...emptyForm(),
      activityId: activeActivityId || '',
    })
  }

  const toggleBatch = (batchId) => {
    setForm((p) => {
      const has = p.batchIds.includes(batchId)
      return {
        ...p,
        batchIds: has ? p.batchIds.filter((id) => id !== batchId) : [...p.batchIds, batchId],
      }
    })
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const payload = {
        name: form.name.trim(),
        activityId: form.activityId,
        description: form.description || null,
        frequencyType: form.frequencyType,
        frequencyQuantity: needsQuantity ? Number(form.frequencyQuantity) : null,
        monthlyFeeInr: Number(form.monthlyFeeInr),
        batchIds: form.batchIds,
        isActive: form.isActive === true,
      }
      if (editingId) {
        await feePlansApi.update(editingId, payload)
      } else {
        await feePlansApi.create(payload)
      }
      resetForm()
      await load()
    } catch (e) {
      setError(e?.message || 'Failed to save plan')
    } finally {
      setSaving(false)
    }
  }

  const handleDeactivate = async (plan) => {
    setSaving(true)
    setError('')
    try {
      await feePlansApi.update(plan.id, { isActive: false })
      await load()
    } catch (e) {
      setError(e?.message || 'Failed to deactivate plan')
    } finally {
      setSaving(false)
    }
  }

  return (
    <CCard className="mb-4">
      <CCardHeader>
        <strong>Training plans</strong>
        <div className="small text-body-secondary">
          Configure offerings such as 3 days/week or unlimited. Plans share batches; students keep their own plan price.
        </div>
      </CCardHeader>
      <CCardBody>
        {error ? <CAlert color="danger">{error}</CAlert> : null}
        {loading ? (
          <CSpinner size="sm" />
        ) : (
          <>
            {plans.length > 0 ? (
              <CTable small hover responsive className="mb-4">
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Plan</CTableHeaderCell>
                    <CTableHeaderCell>Activity</CTableHeaderCell>
                    <CTableHeaderCell>Frequency</CTableHeaderCell>
                    <CTableHeaderCell>Monthly fee</CTableHeaderCell>
                    <CTableHeaderCell>Status</CTableHeaderCell>
                    <CTableHeaderCell />
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {plans.map((plan) => (
                    <CTableRow key={plan.id}>
                      <CTableDataCell>{plan.name}</CTableDataCell>
                      <CTableDataCell>{plan.activityName || '—'}</CTableDataCell>
                      <CTableDataCell>{frequencyLabel(plan)}</CTableDataCell>
                      <CTableDataCell>
                        ₹{plan.monthlyFeeInr}
                        {Array.isArray(plan.billingOptions) && plan.billingOptions.length > 1 ? (
                          <div className="small text-body-secondary">
                            {plan.billingOptions
                              .filter((o) => o.isActive)
                              .map((o) => `${o.billingFrequency}: ₹${o.amountInr}`)
                              .join(' · ')}
                          </div>
                        ) : null}
                      </CTableDataCell>
                      <CTableDataCell>{plan.isActive ? 'Active' : 'Inactive'}</CTableDataCell>
                      <CTableDataCell className="text-end">
                        <CButton color="link" className="px-1" onClick={() => startEdit(plan)}>
                          Edit
                        </CButton>
                        {plan.isActive ? (
                          <CButton color="link" className="px-1" onClick={() => handleDeactivate(plan)}>
                            Deactivate
                          </CButton>
                        ) : null}
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            ) : (
              <p className="text-body-secondary small">No training plans yet. Academies without plans keep using batch and student fees.</p>
            )}

            <h6 className="mb-3">{editingId ? 'Edit plan' : 'Create plan'}</h6>
            <div className="mb-3">
              <CFormLabel>Name</CFormLabel>
              <CFormInput
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Basic Training"
              />
            </div>
            <div className="mb-3">
              <CFormLabel>Activity</CFormLabel>
              <CFormSelect
                value={form.activityId}
                disabled={Boolean(editingId)}
                onChange={(e) => setForm((p) => ({ ...p, activityId: e.target.value, batchIds: [] }))}
              >
                <option value="">Select activity</option>
                {workspaceActivities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {getWorkspaceDisplay(a)?.title || a.name || a.type}
                  </option>
                ))}
              </CFormSelect>
            </div>
            <div className="mb-3">
              <CFormLabel>Description (optional)</CFormLabel>
              <CFormTextarea
                rows={2}
                value={form.description}
                onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              />
            </div>
            <div className="mb-3">
              <CFormLabel>Training frequency</CFormLabel>
              <CFormSelect
                value={form.frequencyType}
                onChange={(e) => setForm((p) => ({ ...p, frequencyType: e.target.value }))}
              >
                {FREQUENCY_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </CFormSelect>
            </div>
            {needsQuantity ? (
              <div className="mb-3">
                <CFormLabel>Quantity</CFormLabel>
                <CFormInput
                  type="number"
                  min={1}
                  max={31}
                  value={form.frequencyQuantity}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, frequencyQuantity: Number(e.target.value) || '' }))
                  }
                />
              </div>
            ) : null}
            <div className="mb-3">
              <CFormLabel>Monthly fee (INR)</CFormLabel>
              <CFormInput
                type="number"
                min={0}
                step="0.01"
                value={form.monthlyFeeInr}
                onChange={(e) => setForm((p) => ({ ...p, monthlyFeeInr: e.target.value }))}
              />
            </div>
            <div className="mb-3">
              <CFormLabel>Eligible batches (optional — empty means all batches for the activity)</CFormLabel>
              {activityBatches.length === 0 ? (
                <div className="small text-body-secondary">No batches for this activity yet.</div>
              ) : (
                activityBatches.map((b) => {
                  const id = String(b.id)
                  return (
                    <CFormCheck
                      key={id}
                      id={`plan-batch-${id}`}
                      label={b.name || id}
                      checked={form.batchIds.includes(id)}
                      onChange={() => toggleBatch(id)}
                    />
                  )
                })
              )}
            </div>
            <div className="mb-3">
              <CFormCheck
                id="plan-active"
                label="Active"
                checked={form.isActive === true}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
            </div>
            <div className="d-flex gap-2">
              <CButton color="primary" disabled={saving} onClick={handleSave}>
                {saving ? <CSpinner size="sm" /> : editingId ? 'Save plan' : 'Create plan'}
              </CButton>
              {editingId ? (
                <CButton color="secondary" variant="outline" disabled={saving} onClick={resetForm}>
                  Cancel
                </CButton>
              ) : null}
            </div>

            {editingId ? (
              <BillingOptionsEditor
                planId={editingId}
                monthlyFeeInr={form.monthlyFeeInr}
                options={plans.find((p) => String(p.id) === String(editingId))?.billingOptions || []}
                onChanged={load}
              />
            ) : null}
          </>
        )}
      </CCardBody>
    </CCard>
  )
}

const BILLING_FREQ_OPTIONS = [
  { value: 'quarterly', label: 'Quarterly (3 months)' },
  { value: 'half_yearly', label: 'Half-yearly (6 months)' },
  { value: 'yearly', label: 'Yearly (12 months)' },
  { value: 'one_time', label: 'One-time course' },
]

function BillingOptionsEditor({ planId, monthlyFeeInr, options, onChanged }) {
  const [frequency, setFrequency] = useState('quarterly')
  const [pricingMode, setPricingMode] = useState('fixed')
  const [amountInr, setAmountInr] = useState('')
  const [discountPercent, setDiscountPercent] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const handleAdd = async () => {
    setSaving(true)
    setError('')
    try {
      await feePlansApi.createBillingOption(planId, {
        billingFrequency: frequency,
        pricingMode,
        amountInr: pricingMode === 'fixed' ? Number(amountInr) : undefined,
        discountPercent: pricingMode === 'percent_discount' ? Number(discountPercent) : undefined,
      })
      setAmountInr('')
      setDiscountPercent('')
      if (typeof onChanged === 'function') await onChanged()
    } catch (e) {
      setError(e?.message || 'Failed to add billing option')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mt-4 border-top pt-3">
      <h6>Billing options</h6>
      <div className="small text-body-secondary mb-2">
        Monthly remains the default list price (₹{monthlyFeeInr || '—'}). Add quarterly, half-yearly,
        yearly, or one-time packages without creating separate plans.
      </div>
      {error ? <CAlert color="danger">{error}</CAlert> : null}
      <ul className="small mb-3">
        {(options || []).map((o) => (
          <li key={o.id}>
            {o.name || o.billingFrequency}: ₹{o.amountInr}
            {o.pricingMode === 'percent_discount' ? ` (${o.discountPercent}% off)` : ''}
            {o.isActive ? '' : ' · inactive'}
          </li>
        ))}
      </ul>
      <div className="row g-2 align-items-end">
        <div className="col-md-3">
          <CFormLabel>Frequency</CFormLabel>
          <CFormSelect value={frequency} onChange={(e) => setFrequency(e.target.value)}>
            {BILLING_FREQ_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </CFormSelect>
        </div>
        <div className="col-md-3">
          <CFormLabel>Pricing</CFormLabel>
          <CFormSelect value={pricingMode} onChange={(e) => setPricingMode(e.target.value)}>
            <option value="fixed">Fixed package price</option>
            <option value="percent_discount">% discount on monthly × months</option>
          </CFormSelect>
        </div>
        {pricingMode === 'fixed' ? (
          <div className="col-md-3">
            <CFormLabel>Amount (INR)</CFormLabel>
            <CFormInput
              type="number"
              min={0}
              value={amountInr}
              onChange={(e) => setAmountInr(e.target.value)}
            />
          </div>
        ) : (
          <div className="col-md-3">
            <CFormLabel>Discount %</CFormLabel>
            <CFormInput
              type="number"
              min={0}
              max={100}
              step="0.01"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
            />
          </div>
        )}
        <div className="col-md-3">
          <CButton color="primary" variant="outline" disabled={saving} onClick={handleAdd}>
            {saving ? <CSpinner size="sm" /> : 'Add option'}
          </CButton>
        </div>
      </div>
    </div>
  )
}
