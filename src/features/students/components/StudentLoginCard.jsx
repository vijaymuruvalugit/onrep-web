import React from 'react'
import { CAlert, CCard, CCardBody, CCardHeader } from '@coreui/react'

/**
 * ENR-00 / S10 — Student login enablement is quarantined.
 * The backend endpoint is schema-incompatible with C7B identity and is disabled.
 * Adult student access is out of scope for this release.
 */
export default function StudentLoginCard({ studentName }) {
  return (
    <CCard className="mb-4">
      <CCardHeader>
        <strong>Student login</strong>
      </CCardHeader>
      <CCardBody>
        <CAlert color="secondary" className="mb-0">
          Student login is not available for {studentName || 'this student'}. Adult student access
          will ship in a later release. Parent and coach login are unchanged.
        </CAlert>
      </CCardBody>
    </CCard>
  )
}
