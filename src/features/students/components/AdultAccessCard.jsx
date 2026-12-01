import React, { useCallback, useEffect, useState } from 'react'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CFormInput,
  CFormLabel,
  CSpinner,
} from '@coreui/react'
import studentsApi from '../api/studentsApi'
import { formatDisplayDateDmy } from '../../dashboard/utils/calendarDate'

function formatTs(value) {
  if (!value) return '—'
  try {
    const d = new Date(value)
    if (Number.isNaN(d.getTime())) return '—'
    return formatDisplayDateDmy(d)
  } catch {
    return '—'
  }
}

/**
 * ENR-03 — invite adult students to self-access via verified phone OTP.
 * Does not create identities from profile phone matches.
 */
export default function AdultAccessCard({ studentId, studentName }) {
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [phone, setPhone] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [lastInviteCode, setLastInviteCode] = useState(null)
  const [actionError, setActionError] = useState(null)

  const reload = useCallback(async () => {
    if (!studentId) return
    setLoading(true)
    setError(null)
    try {
      const data = await studentsApi.getAdultAccess(studentId)
      setStatus(data || null)
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || 'Failed to load adult access')
      setStatus(null)
    } finally {
      setLoading(false)
    }
  }, [studentId])

  useEffect(() => {
    reload()
  }, [reload])

  const handleInvite = async () => {
    setActionError(null)
    setSubmitting(true)
    try {
      const result = await studentsApi.inviteAdultAccess(studentId, {
        phone,
        name: studentName || undefined,
      })
      setLastInviteCode(result?.invite?.code || null)
      setPhone('')
      await reload()
    } catch (e) {
      setActionError(
        e?.response?.data?.message ||
          e?.response?.data?.error ||
          e?.message ||
          'Failed to send invite'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const handleRevoke = async () => {
    if (
      !window.confirm(
        'Revoke adult self-access? Pending invites are cancelled and the student must be re-invited.'
      )
    ) {
      return
    }
    setActionError(null)
    setSubmitting(true)
    try {
      await studentsApi.revokeAdultAccess(studentId)
      setLastInviteCode(null)
      await reload()
    } catch (e) {
      setActionError(
        e?.response?.data?.message ||
          e?.response?.data?.error ||
          e?.message ||
          'Failed to revoke access'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const isMinor = status?.isMinor === true
  const active = status?.link?.status === 'active'
  const pending = (status?.pendingInvites || []).filter((i) => i.status === 'pending')

  return (
    <CCard className="mb-4">
      <CCardHeader className="d-flex justify-content-between align-items-center">
        <strong>Adult self-access</strong>
        <CButton color="secondary" size="sm" variant="outline" onClick={reload} disabled={loading}>
          Refresh
        </CButton>
      </CCardHeader>
      <CCardBody>
        {loading ? (
          <div className="text-center py-3">
            <CSpinner size="sm" />
          </div>
        ) : null}

        {error ? (
          <CAlert color="danger" className="mb-0">
            {error}
          </CAlert>
        ) : null}

        {!loading && !error && isMinor ? (
          <CAlert color="secondary" className="mb-0">
            Independent access is not available for minor students. Parents and guardians continue
            to use parent invites.
          </CAlert>
        ) : null}

        {!loading && !error && !isMinor ? (
          <>
            <p className="text-body-secondary small mb-3">
              Enable {studentName || 'this student'} to sign in with their own phone via OTP. Access
              requires verified phone ownership — matching a profile phone alone is not enough.
            </p>

            {active ? (
              <CAlert color="success">
                <div className="d-flex justify-content-between align-items-start gap-2 flex-wrap">
                  <div>
                    <div>
                      <CBadge color="success" className="me-2">
                        Active
                      </CBadge>
                      Self-access linked
                      {status.link.phone ? ` · ${status.link.phone}` : ''}
                    </div>
                    <div className="small mt-1">
                      Activated {formatTs(status.link.activatedAt)}
                      {status.link.name ? ` · ${status.link.name}` : ''}
                    </div>
                  </div>
                  <CButton color="danger" size="sm" variant="outline" disabled={submitting} onClick={handleRevoke}>
                    Revoke
                  </CButton>
                </div>
              </CAlert>
            ) : null}

            {!active && pending.length > 0 ? (
              <CAlert color="warning">
                Pending invite to {pending[0].phone}
                {pending[0].expiresAt ? ` · expires ${formatTs(pending[0].expiresAt)}` : ''}
                {pending[0].code || lastInviteCode ? (
                  <div className="mt-2 small">
                    Invite code:{' '}
                    <code>{pending[0].code || lastInviteCode}</code>
                  </div>
                ) : null}
              </CAlert>
            ) : null}

            {lastInviteCode && active === false ? (
              <CAlert color="info">
                Share this invite code with the student if needed: <code>{lastInviteCode}</code>.
                They complete sign-in with Firebase phone OTP on the mobile app.
              </CAlert>
            ) : null}

            {actionError ? <CAlert color="danger">{actionError}</CAlert> : null}

            {!active ? (
              <div className="row g-2 align-items-end">
                <div className="col-md-8">
                  <CFormLabel htmlFor="adult-access-phone">Student phone (E.164)</CFormLabel>
                  <CFormInput
                    id="adult-access-phone"
                    placeholder="+919876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    disabled={submitting}
                  />
                </div>
                <div className="col-md-4">
                  <CButton
                    color="primary"
                    className="w-100"
                    disabled={submitting || !phone.trim()}
                    onClick={handleInvite}
                  >
                    {submitting ? <CSpinner size="sm" /> : pending.length ? 'Resend invite' : 'Enable self-access'}
                  </CButton>
                </div>
              </div>
            ) : null}
          </>
        ) : null}
      </CCardBody>
    </CCard>
  )
}
