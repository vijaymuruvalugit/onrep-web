import React, { useCallback, useEffect, useState } from 'react'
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
import registrationFeesApi from '../api/registrationFeesApi'
import { getWorkspaceDisplay } from '../../../core/activityWorkspace/activityDisplay'

const emptyForm = () => ({
  name: 'Registration fee',
  description: '',
  activityId: '',
  amountInr: '',
  isActive: true,
})

export default function RegistrationFeesCard() {
  const workspaceActivities = useSelector((state) => state.workspace.activities) || []
  const [charges, setCharges] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editingId, setEditingId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      setCharges(await registrationFeesApi.listCharges({ includeInactive: true }))
    } catch (e) {
      setError(e?.message || 'Failed to load registration fees')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const resetForm = () => {
    setEditingId(null)
    setForm(emptyForm())
  }

  const startEdit = (charge) => {
    setEditingId(charge.id)
    setForm({
      name: charge.name || 'Registration fee',
      description: charge.description || '',
      activityId: charge.activityId || '',
      amountInr: charge.amountInr || '',
      isActive: charge.isActive !== false,
    })
  }

  const handleSave = async () => {
    setSaving(true)
    setError('')
    try {
      const payload = {
        name: form.name.trim() || 'Registration fee',
        description: form.description || null,
        activityId: form.activityId || null,
        amountInr: Number(form.amountInr),
        isActive: form.isActive === true,
      }
      if (editingId) {
        await registrationFeesApi.updateCharge(editingId, {
          name: payload.name,
          description: payload.description,
          amountInr: payload.amountInr,
          isActive: payload.isActive,
        })
      } else {
        await registrationFeesApi.createCharge(payload)
      }
      resetForm()
      await load()
    } catch (e) {
      setError(e?.message || 'Failed to save registration fee')
    } finally {
      setSaving(false)
    }
  }

  return (
    <CCard className="mb-4">
      <CCardHeader>
        <strong>Registration fees</strong>
        <div className="small text-body-secondary">
          Optional one-time joining or admission charges. Leave unconfigured to keep current behaviour.
        </div>
      </CCardHeader>
      <CCardBody>
        {error ? <CAlert color="danger">{error}</CAlert> : null}
        {loading ? (
          <CSpinner size="sm" />
        ) : (
          <>
            {charges.length > 0 ? (
              <CTable small hover responsive className="mb-4">
                <CTableHead>
                  <CTableRow>
                    <CTableHeaderCell>Name</CTableHeaderCell>
                    <CTableHeaderCell>Scope</CTableHeaderCell>
                    <CTableHeaderCell>Amount</CTableHeaderCell>
                    <CTableHeaderCell>Status</CTableHeaderCell>
                    <CTableHeaderCell />
                  </CTableRow>
                </CTableHead>
                <CTableBody>
                  {charges.map((c) => (
                    <CTableRow key={c.id}>
                      <CTableDataCell>{c.name}</CTableDataCell>
                      <CTableDataCell>{c.activityName || 'Academy-wide'}</CTableDataCell>
                      <CTableDataCell>₹{c.amountInr}</CTableDataCell>
                      <CTableDataCell>{c.isActive ? 'Active' : 'Inactive'}</CTableDataCell>
                      <CTableDataCell className="text-end">
                        <CButton color="link" className="px-1" onClick={() => startEdit(c)}>
                          Edit
                        </CButton>
                      </CTableDataCell>
                    </CTableRow>
                  ))}
                </CTableBody>
              </CTable>
            ) : (
              <p className="small text-body-secondary">No registration fees configured.</p>
            )}

            <h6 className="mb-3">{editingId ? 'Edit charge' : 'Add charge'}</h6>
            <div className="mb-3">
              <CFormLabel>Name</CFormLabel>
              <CFormInput
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            {!editingId ? (
              <div className="mb-3">
                <CFormLabel>Scope</CFormLabel>
                <CFormSelect
                  value={form.activityId}
                  onChange={(e) => setForm((p) => ({ ...p, activityId: e.target.value }))}
                >
                  <option value="">Academy-wide</option>
                  {workspaceActivities.map((a) => (
                    <option key={a.id} value={a.id}>
                      {getWorkspaceDisplay(a)?.title || a.name || a.type}
                    </option>
                  ))}
                </CFormSelect>
              </div>
            ) : null}
            <div className="mb-3">
              <CFormLabel>Amount (INR)</CFormLabel>
              <CFormInput
                type="number"
                min={0}
                step="0.01"
                value={form.amountInr}
                onChange={(e) => setForm((p) => ({ ...p, amountInr: e.target.value }))}
              />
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
              <CFormCheck
                id="reg-fee-active"
                label="Active"
                checked={form.isActive === true}
                onChange={(e) => setForm((p) => ({ ...p, isActive: e.target.checked }))}
              />
            </div>
            <div className="d-flex gap-2">
              <CButton color="primary" disabled={saving} onClick={handleSave}>
                {saving ? <CSpinner size="sm" /> : editingId ? 'Save' : 'Create'}
              </CButton>
              {editingId ? (
                <CButton color="secondary" variant="outline" onClick={resetForm}>
                  Cancel
                </CButton>
              ) : null}
            </div>
          </>
        )}
      </CCardBody>
    </CCard>
  )
}
