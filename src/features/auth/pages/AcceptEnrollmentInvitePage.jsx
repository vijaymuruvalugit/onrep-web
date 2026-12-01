import React, { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CAlert, CSpinner } from '@coreui/react'
import AuthShell from '../components/AuthShell'

const WEBSITE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_PUBLIC_WEBSITE_URL) ||
  'https://onrep.in'

/**
 * Deep-link host for enrollment invites. Browser registration lives on the
 * public website so recipients need not install the native app.
 */
export default function AcceptEnrollmentInvitePage() {
  const [params] = useSearchParams()
  const code = params.get('code') || ''

  useEffect(() => {
    if (!code) return
    const target = `${String(WEBSITE).replace(/\/$/, '')}/enroll?code=${encodeURIComponent(code)}`
    window.location.replace(target)
  }, [code])

  return (
    <AuthShell title="Enrollment invite">
      {!code ? (
        <CAlert color="danger">Missing invitation code.</CAlert>
      ) : (
        <div className="text-center py-4">
          <CSpinner />
          <p className="mt-3 text-body-secondary">Opening secure registration…</p>
        </div>
      )}
    </AuthShell>
  )
}
