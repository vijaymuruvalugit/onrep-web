import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CFormInput,
  CFormSelect,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import paymentsApi from '../../api/paymentsApi'
import { formatInr } from '../../utils/formatInr'
import { transactionStatusColor, transactionStatusLabel } from '../../utils/obligationStatus'
import PaymentDetailDrawer from '../PaymentDetailDrawer'

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'paid_online', label: 'Paid online' },
  { value: 'confirmed', label: 'Settled (any method)' },
  { value: 'pending_coach', label: 'Awaiting coach confirm' },
  { value: 'rejected', label: 'Rejected reports' },
]

const PAGE_SIZE = 40

function historyMonthKey(recordedAt) {
  if (!recordedAt) return 'unknown'
  const d = new Date(recordedAt)
  if (Number.isNaN(d.getTime())) return 'unknown'
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

function historyMonthLabel(monthKey) {
  if (!monthKey || monthKey === 'unknown') return 'Unknown date'
  const [y, m] = monthKey.split('-').map(Number)
  if (!y || !m) return monthKey
  return new Date(y, m - 1, 1).toLocaleString('en-IN', { month: 'long', year: 'numeric' })
}

/**
 * Coach fee-checking history: settled Razorpay/cash plus parent reports.
 * Cursor-paginated with status / period / name filters; grouped by month.
 */
export default function CoachPaymentHistoryPanel({
  studentId = null,
  reloadToken = 0,
  onConfirmReport,
  onRejectReport,
  confirmBusyById = {},
  rejectBusyById = {},
}) {
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [nextCursor, setNextCursor] = useState(null)
  const [hasMore, setHasMore] = useState(false)
  const [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('all')
  const [periodMonth, setPeriodMonth] = useState('')
  const [queryDraft, setQueryDraft] = useState('')
  const [query, setQuery] = useState('')

  const load = useCallback(
    async ({ reset = true, cursor = null } = {}) => {
      if (reset) {
        setLoading(true)
        setNextCursor(null)
      } else {
        if (!cursor) return
        setLoadingMore(true)
      }
      setError(null)
      try {
        const page = await paymentsApi.getCoachPaymentHistory({
          studentId: studentId || undefined,
          limit: PAGE_SIZE,
          cursor: reset ? undefined : cursor,
          status,
          periodMonth: periodMonth || undefined,
          q: !studentId && query ? query : undefined,
        })
        const rows = Array.isArray(page.transactions) ? page.transactions : []
        setTransactions((prev) => (reset ? rows : [...prev, ...rows]))
        setNextCursor(page.nextCursor || null)
        setHasMore(page.hasMore === true)
      } catch (e) {
        setError(e)
        if (reset) {
          setTransactions([])
          setNextCursor(null)
          setHasMore(false)
        }
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [studentId, status, periodMonth, query],
  )

  useEffect(() => {
    void load({ reset: true })
  }, [load, reloadToken])

  const monthBlocks = useMemo(() => {
    const order = []
    const map = new Map()
    for (const tx of transactions) {
      const key = historyMonthKey(tx.recorded_at)
      if (!map.has(key)) {
        map.set(key, [])
        order.push(key)
      }
      map.get(key).push(tx)
    }
    return order.map((key) => ({ key, title: historyMonthLabel(key), rows: map.get(key) }))
  }, [transactions])

  return (
    <>
      <CCard className="mb-3">
        <CCardHeader className="d-flex justify-content-between align-items-center flex-wrap gap-2">
          <span>Payment history</span>
          <CButton
            color="secondary"
            variant="outline"
            size="sm"
            onClick={() => void load({ reset: true })}
            disabled={loading}
          >
            {loading ? <CSpinner size="sm" /> : 'Refresh'}
          </CButton>
        </CCardHeader>
        <CCardBody className="pb-0">
          <p className="text-body-secondary small mb-3">
            Paginated ledger for fee checking. Filter as the academy grows — Confirm stays only for
            parent offline reports.
          </p>
          <CRow className="g-2 mb-3 align-items-end">
            <CCol xs={12} md={3}>
              <label className="form-label small mb-1">Status</label>
              <CFormSelect value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </CFormSelect>
            </CCol>
            <CCol xs={12} md={3}>
              <CFormInput
                type="month"
                label="Fee period"
                value={periodMonth}
                onChange={(e) => setPeriodMonth(e.target.value)}
              />
            </CCol>
            {!studentId ? (
              <CCol xs={12} md={4}>
                <CFormInput
                  label="Student name"
                  value={queryDraft}
                  placeholder="Search by name"
                  onChange={(e) => setQueryDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setQuery(queryDraft.trim())
                  }}
                />
              </CCol>
            ) : null}
            <CCol xs="auto" className="d-flex gap-2">
              {!studentId ? (
                <CButton color="primary" size="sm" onClick={() => setQuery(queryDraft.trim())}>
                  Search
                </CButton>
              ) : null}
              {periodMonth || query || status !== 'all' ? (
                <CButton
                  color="secondary"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setStatus('all')
                    setPeriodMonth('')
                    setQueryDraft('')
                    setQuery('')
                  }}
                >
                  Clear filters
                </CButton>
              ) : null}
            </CCol>
          </CRow>
        </CCardBody>
        <CCardBody className="p-0">
          {error ? (
            <div className="p-3 text-danger small">{error.message || 'Unable to load payment history.'}</div>
          ) : null}
          {!loading && transactions.length === 0 && !error ? (
            <div className="p-4 text-center text-body-secondary">No payments match this filter.</div>
          ) : null}
          {monthBlocks.map((block) => (
            <div key={block.key}>
              <div className="px-3 py-2 bg-body-tertiary border-top border-bottom d-flex justify-content-between">
                <strong>{block.title}</strong>
                <span className="text-body-secondary small">{block.rows.length}</span>
              </div>
              <CTable hover responsive className="mb-0 align-middle">
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>When</CTableHeaderCell>
                    <CTableHeaderCell>Student / period</CTableHeaderCell>
                    <CTableHeaderCell>Amount</CTableHeaderCell>
                    <CTableHeaderCell>Source</CTableHeaderCell>
                    <CTableHeaderCell>Status</CTableHeaderCell>
                    <CTableHeaderCell />
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {block.rows.map((tx) => {
                    const id = tx.transactionId || tx.id
                    const pending = tx.status === 'PENDING_COACH'
                    return (
                      <CTableRow key={id}>
                        <CTableDataCell className="small text-nowrap">
                          {tx.recorded_at ? new Date(tx.recorded_at).toLocaleString('en-IN') : '—'}
                        </CTableDataCell>
                        <CTableDataCell>
                          <div className="fw-semibold">{tx.student_name || '—'}</div>
                          <div className="small text-body-secondary">{tx.period_month || '—'}</div>
                        </CTableDataCell>
                        <CTableDataCell className="fw-semibold">₹{formatInr(tx.amount)}</CTableDataCell>
                        <CTableDataCell className="small">
                          {tx.payment_source_label || tx.method || '—'}
                          {tx.reference ? (
                            <div className="text-body-secondary">Ref {tx.reference}</div>
                          ) : null}
                        </CTableDataCell>
                        <CTableDataCell>
                          <CBadge color={transactionStatusColor(tx.status)}>
                            {transactionStatusLabel(tx)}
                          </CBadge>
                        </CTableDataCell>
                        <CTableDataCell className="text-end text-nowrap">
                          {pending ? (
                            <>
                              <CButton
                                color="warning"
                                size="sm"
                                className="me-1"
                                disabled={!!confirmBusyById[id]}
                                onClick={() => onConfirmReport?.(id)}
                              >
                                Confirm
                              </CButton>
                              <CButton
                                color="danger"
                                variant="outline"
                                size="sm"
                                className="me-1"
                                disabled={!!rejectBusyById[id]}
                                onClick={() => onRejectReport?.(id)}
                              >
                                Reject
                              </CButton>
                            </>
                          ) : null}
                          <CButton
                            color="primary"
                            variant="outline"
                            size="sm"
                            onClick={() =>
                              setSelected({
                                id,
                                amount: tx.amount,
                                recorded_at: tx.recorded_at,
                                payment_date: tx.recorded_at,
                                method: tx.method,
                                payment_method: tx.method,
                                payment_method_normalized: tx.payment_method_normalized || tx.method,
                                reference: tx.reference,
                                receipt_number: tx.receipt_number,
                                reconciliation_state: tx.reconciliation_state,
                                razorpay_payment_id: tx.razorpay_payment_id,
                                confirmed_for_balance: tx.confirmed_for_balance,
                              })
                            }
                          >
                            Details
                          </CButton>
                        </CTableDataCell>
                      </CTableRow>
                    )
                  })}
                </CTableBody>
              </CTable>
            </div>
          ))}
          {loading && transactions.length === 0 ? (
            <div className="p-4 text-center">
              <CSpinner size="sm" />
            </div>
          ) : null}
          <div className="p-3 d-flex justify-content-between align-items-center border-top">
            <span className="text-body-secondary small">
              Showing {transactions.length}
              {hasMore ? '+' : ''} payment{transactions.length === 1 ? '' : 's'}
            </span>
            {hasMore ? (
              <CButton
                color="secondary"
                variant="outline"
                size="sm"
                disabled={loadingMore}
                onClick={() => void load({ reset: false, cursor: nextCursor })}
              >
                {loadingMore ? (
                  <>
                    <CSpinner size="sm" className="me-2" /> Loading…
                  </>
                ) : (
                  'Load older'
                )}
              </CButton>
            ) : transactions.length > 0 ? (
              <span className="text-body-secondary small">End of history</span>
            ) : null}
          </div>
        </CCardBody>
      </CCard>

      <PaymentDetailDrawer
        transaction={selected}
        open={!!selected}
        onClose={() => setSelected(null)}
      />
    </>
  )
}
