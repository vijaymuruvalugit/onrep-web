import React, { useEffect, useState } from 'react'
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CFormSelect,
  CSpinner,
} from '@coreui/react'
import registrationFeesApi from '../api/registrationFeesApi'

export default function StudentRegistrationFeeCard({ studentId, activityId, current, onChanged }) {
  const [record, setRecord] = useState(current || null)
  const [applicable, setApplicable] = useState(null)
  const [action, setAction] = useState('charge')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const load = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await registrationFeesApi.getStudent(studentId, { activityId })
      setRecord(data.record || null)
      setApplicable(data.applicableCharge || null)
    } catch (e) {
      setError(e?.message || 'Failed to load registration fee')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId, activityId])

  const handleApply = async () => {
    setBusy(true)
    setError('')
    try {
      await registrationFeesApi.applyStudent(studentId, { action, activityId: activityId || null })
      await load()
      if (typeof onChanged === 'function') onChanged()
    } catch (e) {
      setError(e?.message || 'Failed to apply')
    } finally {
      setBusy(false)
    }
  }

  const handleWaive = async () => {
    setBusy(true)
    setError('')
    try {
      await registrationFeesApi.waiveStudent(studentId, {
        activityId: activityId || null,
        reason: 'Registration fee waived by staff',
      })
      await load()
      if (typeof onChanged === 'function') onChanged()
    } catch (e) {
      setError(e?.message || 'Failed to waive')
    } finally {
      setBusy(false)
    }
  }

  const handleInvoice = async () => {
    setBusy(true)
    setError('')
    try {
      await registrationFeesApi.issueFirstInvoice(studentId)
      await load()
      if (typeof onChanged === 'function') onChanged()
    } catch (e) {
      setError(e?.message || 'Failed to issue invoice')
    } finally {
      setBusy(false)
    }
  }

  return (
    <CCard className="mb-3">
      <CCardHeader>
        <strong>Registration fee</strong>
      </CCardHeader>
      <CCardBody>
        {error ? <CAlert color="danger">{error}</CAlert> : null}
        {loading ? (
          <CSpinner size="sm" />
        ) : (
          <>
            {record ? (
              <div className="small mb-3">
                Status: <strong>{record.status}</strong>
                {record.chargeName ? ` · ${record.chargeName}` : ''}
                {record.amountSnapshot ? ` · ₹${record.amountSnapshot}` : ''}
              </div>
            ) : applicable ? (
              <div className="small mb-3">
                Applicable: {applicable.name} · ₹{applicable.amountInr}
                <div className="text-body-secondary">Not yet recorded for this student.</div>
              </div>
            ) : (
              <div className="small text-body-secondary mb-3">
                No registration fee configured. Existing behaviour unchanged.
              </div>
            )}

            {!record && applicable ? (
              <>
                <CFormSelect
                  className="mb-2"
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                >
                  <option value="charge">Charge registration fee</option>
                  <option value="waive">Waive (no cash payment)</option>
                  <option value="previously_paid">Mark previously paid</option>
                  <option value="not_applicable">Mark not applicable</option>
                </CFormSelect>
                <CButton color="primary" disabled={busy} onClick={handleApply} className="me-2">
                  {busy ? <CSpinner size="sm" /> : 'Apply'}
                </CButton>
              </>
            ) : null}

            {record?.status === 'charged' ? (
              <>
                <CButton color="warning" variant="outline" disabled={busy} onClick={handleWaive} className="me-2">
                  Waive
                </CButton>
                <CButton color="secondary" variant="outline" disabled={busy} onClick={handleInvoice}>
                  Issue invoice with training fees
                </CButton>
              </>
            ) : null}
          </>
        )}
      </CCardBody>
    </CCard>
  )
}
