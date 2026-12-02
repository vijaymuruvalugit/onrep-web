import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import IndiaPhoneField from '../../../components/IndiaPhoneField'
import { isValidIndiaLocal, toE164India } from '../../../utils/indiaPhone'
import enrollmentInvitesApi from '../api/enrollmentInvitesApi'
import { formatDisplayDateDmy } from '../../dashboard/utils/calendarDate'
import { listActivities } from '../../workspace/api/activitiesApi'
import { batchesApi } from '../../batches/api/batchesApi'
import feePlansApi from '../../payments/api/feePlansApi'

const STATUS_COLOR = {
  pending: 'warning',
  accepted: 'success',
  revoked: 'secondary',
  expired: 'secondary',
}

const GAP_LINK = {
  MISSING_FEE_PLAN: { to: '/coach/payments/settings', label: 'Go to Payment Settings' },
  MISSING_BATCH: { to: '/coach/batches', label: 'Go to Batches' },
  MISSING_ACTIVITY: { to: '/coach/activities', label: 'Go to Academy activities' },
}

const emptyForm = () => ({
  phone: '',
  name: '',
  accessMode: 'recipient_choice',
  activityId: '',
  batchId: '',
  feePlanId: '',
  billingOptionId: '',
  joiningDate: '',
  registrationFeeAction: '',
})

export default function EnrollmentInvitesPage() {
  const [invites, setInvites] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [gaps, setGaps] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [lastInvite, setLastInvite] = useState(null)
  const [actionError, setActionError] = useState(null)
  const [activities, setActivities] = useState([])
  const [batches, setBatches] = useState([])
  const [plans, setPlans] = useState([])
  const [billingOptions, setBillingOptions] = useState([])

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [list, ready, acts, batchList, planList] = await Promise.all([
        enrollmentInvitesApi.list(),
        enrollmentInvitesApi.readiness(),
        listActivities().catch(() => []),
        batchesApi.listBatches().catch(() => ({ batches: [] })),
        feePlansApi.list().catch(() => []),
      ])
      setInvites(list.invites || [])
      setGaps(ready.gaps || [])
      setActivities(Array.isArray(acts) ? acts : [])
      setBatches(batchList?.batches || [])
      setPlans(Array.isArray(planList) ? planList : [])
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Failed to load invites')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (!form.feePlanId) {
        setBillingOptions([])
        return
      }
      try {
        const options = await feePlansApi.listBillingOptions(form.feePlanId)
        if (!cancelled) setBillingOptions(Array.isArray(options) ? options : [])
      } catch {
        if (!cancelled) setBillingOptions([])
      }
    })()
    return () => {
      cancelled = true
    }
  }, [form.feePlanId])

  const filteredBatches = useMemo(() => {
    if (!form.activityId) return batches
    return batches.filter((b) => String(b.activityId || b.activity_id) === String(form.activityId))
  }, [batches, form.activityId])

  const handleCreate = async (event) => {
    event.preventDefault()
    setActionError(null)
    if (!isValidIndiaLocal(form.phone)) {
      setActionError('Enter a valid Indian mobile number')
      return
    }
    setSubmitting(true)
    try {
      const payload = {
        phone: toE164India(form.phone),
        name: form.name.trim() || undefined,
        accessMode: form.accessMode,
      }
      if (form.activityId) payload.activityId = form.activityId
      if (form.batchId) payload.batchId = form.batchId
      if (form.feePlanId) payload.feePlanId = form.feePlanId
      if (form.billingOptionId) payload.billingOptionId = form.billingOptionId
      if (form.joiningDate) payload.joiningDate = form.joiningDate
      if (form.registrationFeeAction) payload.registrationFeeAction = form.registrationFeeAction

      const result = await enrollmentInvitesApi.create(payload)
      setLastInvite(result.invite || null)
      setForm(emptyForm())
      await reload()
    } catch (e) {
      const gapsBody = e?.response?.data?.gaps
      if (gapsBody?.length) setGaps(gapsBody)
      setActionError(
        e?.response?.data?.message || e?.response?.data?.error || e?.message || 'Failed to create invite'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const copyLink = async (link) => {
    try {
      await navigator.clipboard.writeText(link)
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="container-fluid py-3">
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <div>
          <h2 className="h4 mb-1">Enrollment invites</h2>
          <p className="text-body-secondary mb-0 small">
            Invite a parent or adult student by phone. They complete registration and payment in the
            browser — no manual student profile required.
          </p>
        </div>
        <CButton color="secondary" variant="outline" size="sm" onClick={reload} disabled={loading}>
          Refresh
        </CButton>
      </div>

      {gaps.length > 0 ? (
        <CAlert color="warning">
          Configure the academy before inviting:
          <ul className="mb-0 mt-2">
            {gaps.map((g) => {
              const target = GAP_LINK[g.code]
              return (
                <li key={g.code}>
                  {g.message}{' '}
                  {target ? (
                    <Link to={target.to} className="alert-link fw-semibold">
                      {target.label} →
                    </Link>
                  ) : null}
                </li>
              )
            })}
          </ul>
        </CAlert>
      ) : null}

      {error ? <CAlert color="danger">{error}</CAlert> : null}

      <CCard className="mb-4">
        <CCardHeader>
          <strong>Create invite</strong>
        </CCardHeader>
        <CCardBody>
          <form onSubmit={handleCreate} className="row g-3">
            <div className="col-md-4">
              <CFormLabel>Mobile number</CFormLabel>
              <IndiaPhoneField
                label=""
                className="mb-0"
                value={form.phone}
                onChange={(v) => setField('phone', v)}
                disabled={submitting}
              />
            </div>
            <div className="col-md-3">
              <CFormLabel>Recipient name (optional)</CFormLabel>
              <CFormInput
                value={form.name}
                onChange={(e) => setField('name', e.target.value)}
                disabled={submitting}
              />
            </div>
            <div className="col-md-3">
              <CFormLabel>Who will enroll</CFormLabel>
              <CFormSelect
                value={form.accessMode}
                onChange={(e) => setField('accessMode', e.target.value)}
                disabled={submitting}
              >
                <option value="recipient_choice">Recipient chooses</option>
                <option value="guardian">Parent registering a child</option>
                <option value="adult_self">Adult student (self)</option>
              </CFormSelect>
            </div>
            <div className="col-md-2 d-flex align-items-end">
              <CButton
                color="primary"
                type="submit"
                className="w-100"
                disabled={submitting || gaps.length > 0}
              >
                {submitting ? <CSpinner size="sm" /> : 'Create'}
              </CButton>
            </div>

            <div className="col-12">
              <p className="small text-body-secondary mb-0">
                Optional preselects — leave blank so the recipient chooses from eligible options.
              </p>
            </div>
            <div className="col-md-3">
              <CFormLabel>Activity</CFormLabel>
              <CFormSelect
                value={form.activityId}
                onChange={(e) => {
                  setForm((prev) => ({
                    ...prev,
                    activityId: e.target.value,
                    batchId: '',
                  }))
                }}
                disabled={submitting}
              >
                <option value="">Recipient chooses</option>
                {activities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </CFormSelect>
            </div>
            <div className="col-md-3">
              <CFormLabel>Batch</CFormLabel>
              <CFormSelect
                value={form.batchId}
                onChange={(e) => setField('batchId', e.target.value)}
                disabled={submitting}
              >
                <option value="">Recipient chooses</option>
                {filteredBatches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </CFormSelect>
            </div>
            <div className="col-md-3">
              <CFormLabel>Training plan</CFormLabel>
              <CFormSelect
                value={form.feePlanId}
                onChange={(e) => {
                  setForm((prev) => ({
                    ...prev,
                    feePlanId: e.target.value,
                    billingOptionId: '',
                  }))
                }}
                disabled={submitting}
              >
                <option value="">Recipient chooses</option>
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </CFormSelect>
            </div>
            <div className="col-md-3">
              <CFormLabel>Billing option</CFormLabel>
              <CFormSelect
                value={form.billingOptionId}
                onChange={(e) => setField('billingOptionId', e.target.value)}
                disabled={submitting || !form.feePlanId}
              >
                <option value="">Recipient chooses</option>
                {billingOptions.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name || o.label || o.id}
                  </option>
                ))}
              </CFormSelect>
            </div>
            <div className="col-md-3">
              <CFormLabel>Joining date</CFormLabel>
              <CFormInput
                type="date"
                value={form.joiningDate}
                onChange={(e) => setField('joiningDate', e.target.value)}
                disabled={submitting}
              />
            </div>
            <div className="col-md-3">
              <CFormLabel>Registration fee</CFormLabel>
              <CFormSelect
                value={form.registrationFeeAction}
                onChange={(e) => setField('registrationFeeAction', e.target.value)}
                disabled={submitting}
              >
                <option value="">Academy default</option>
                <option value="charge">Charge</option>
                <option value="waive">Waive (finance permission required)</option>
              </CFormSelect>
            </div>
          </form>
          {actionError ? (
            <CAlert color="danger" className="mt-3 mb-0">
              {actionError}
            </CAlert>
          ) : null}
          {lastInvite?.link ? (
            <CAlert color="success" className="mt-3 mb-0">
              Invite ready.{' '}
              <CButton
                color="success"
                size="sm"
                variant="outline"
                className="ms-2"
                onClick={() => copyLink(lastInvite.link)}
              >
                Copy link
              </CButton>
              {lastInvite.whatsappShareUrl ? (
                <CButton
                  color="success"
                  size="sm"
                  className="ms-2"
                  href={lastInvite.whatsappShareUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Share on WhatsApp
                </CButton>
              ) : null}
              <div className="small mt-2">
                Link: <code>{lastInvite.link}</code>
              </div>
            </CAlert>
          ) : null}
        </CCardBody>
      </CCard>

      <CCard>
        <CCardHeader>
          <strong>Invitations</strong>
        </CCardHeader>
        <CCardBody>
          {loading ? (
            <div className="text-center py-4">
              <CSpinner />
            </div>
          ) : (
            <CTable responsive hover align="middle">
              <CTableHead>
                <CTableRow>
                  <CTableHeaderCell>Phone</CTableHeaderCell>
                  <CTableHeaderCell>Invite status</CTableHeaderCell>
                  <CTableHeaderCell>Mode</CTableHeaderCell>
                  <CTableHeaderCell>Expires</CTableHeaderCell>
                  <CTableHeaderCell>Student</CTableHeaderCell>
                  <CTableHeaderCell>Payment</CTableHeaderCell>
                  <CTableHeaderCell />
                </CTableRow>
              </CTableHead>
              <CTableBody>
                {invites.length === 0 ? (
                  <CTableRow>
                    <CTableDataCell colSpan={7} className="text-body-secondary">
                      No enrollment invites yet.
                    </CTableDataCell>
                  </CTableRow>
                ) : (
                  invites.map((inv) => (
                    <CTableRow key={inv.id}>
                      <CTableDataCell>
                        {inv.phone}
                        {inv.name ? <div className="small text-body-secondary">{inv.name}</div> : null}
                      </CTableDataCell>
                      <CTableDataCell>
                        <CBadge color={STATUS_COLOR[inv.status] || 'secondary'}>{inv.status}</CBadge>
                      </CTableDataCell>
                      <CTableDataCell className="small">{inv.accessMode}</CTableDataCell>
                      <CTableDataCell className="small">
                        {inv.expiresAt ? formatDisplayDateDmy(new Date(inv.expiresAt)) : '—'}
                      </CTableDataCell>
                      <CTableDataCell>
                        {inv.createdStudentId ? (
                          <Link to={`/coach/students/${inv.createdStudentId}`}>
                            {inv.studentName || 'Open student'}
                          </Link>
                        ) : (
                          '—'
                        )}
                      </CTableDataCell>
                      <CTableDataCell className="small">
                        {inv.paymentStatus === 'outstanding'
                          ? `Outstanding ₹${inv.outstandingAmountInr}`
                          : inv.paymentStatus === 'paid_or_settled'
                            ? 'Settled'
                            : '—'}
                      </CTableDataCell>
                      <CTableDataCell className="text-end">
                        {inv.status === 'pending' || inv.status === 'expired' ? (
                          <>
                            <CButton
                              size="sm"
                              color="secondary"
                              variant="outline"
                              className="me-1"
                              onClick={async () => {
                                const r = await enrollmentInvitesApi.resend(inv.id)
                                setLastInvite(r.invite || null)
                                await reload()
                              }}
                            >
                              Resend
                            </CButton>
                            <CButton
                              size="sm"
                              color="danger"
                              variant="outline"
                              onClick={async () => {
                                if (!window.confirm('Revoke this invite?')) return
                                await enrollmentInvitesApi.revoke(inv.id)
                                await reload()
                              }}
                            >
                              Revoke
                            </CButton>
                          </>
                        ) : null}
                      </CTableDataCell>
                    </CTableRow>
                  ))
                )}
              </CTableBody>
            </CTable>
          )}
        </CCardBody>
      </CCard>
    </div>
  )
}
