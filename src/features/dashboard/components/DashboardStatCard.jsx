import React from 'react'
import { Link } from 'react-router-dom'
import { CCard, CCardBody } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilArrowRight } from '@coreui/icons'

/**
 * Compact KPI tile — avoids dense ERP tables.
 * Pass `to` to make the tile open the screen behind the number.
 */
const DashboardStatCard = ({ title, value, hint, accentClass = '', loading, to }) => {
  const card = (
    <CCard
      className={`h-100 border-0 shadow-sm position-relative ${accentClass} ${to ? 'onrep-stat-card--action' : ''}`}
    >
      <CCardBody className="py-3">
        {to ? (
          <CIcon
            icon={cilArrowRight}
            className="position-absolute top-0 end-0 mt-2 me-2 text-body-secondary"
            size="sm"
            aria-hidden="true"
          />
        ) : null}
        <div className="text-body-secondary text-uppercase small fw-semibold mb-1 pe-3">{title}</div>
        <div className="fs-4 fw-bold">
          {loading ? <span className="placeholder col-6 d-inline-block rounded" /> : value}
        </div>
        {hint ? <div className="small text-body-secondary mt-1">{hint}</div> : null}
        {to ? <span className="visually-hidden">Open</span> : null}
      </CCardBody>
    </CCard>
  )
  if (!to) return card
  return (
    <Link to={to} className="onrep-stat-link">
      {card}
    </Link>
  )
}

export default DashboardStatCard
