import React, { useEffect, useMemo } from 'react'
import { CCard, CCardBody, CPagination, CPaginationItem } from '@coreui/react'
import { useStudents } from '../hooks/useStudents'
import StudentsFilters from '../components/StudentsFilters'
import StudentsTable from '../components/StudentsTable'
import { getStudentParent } from '../utils/studentMappers'

const StudentsListPage = () => {
  const {
    items,
    filters,
    pagination,
    listLoading,
    listError,
    fetchStudents: loadStudents,
    setFilters,
    setPage,
  } = useStudents()

  useEffect(() => {
    loadStudents({
      page: pagination.page,
      pageSize: pagination.pageSize,
    })
  }, [loadStudents, pagination.page, pagination.pageSize])

  const activityOptions = useMemo(() => {
    const values = new Set()
    items.forEach((student) => {
      if (student.group_name) values.add(student.group_name)
      if (student.activity_name) values.add(student.activity_name)
    })
    return [...values].sort((a, b) => a.localeCompare(b))
  }, [items])

  const hasActiveFilters = Boolean(
    filters.search.trim() || filters.status || filters.activity || filters.batch,
  )

  const filteredItems = useMemo(() => {
    if (pagination.hasServerPagination) return items
    const search = filters.search.trim().toLowerCase()
    return items.filter((student) => {
      const bySearch =
        !search ||
        String(student.full_name || '')
          .toLowerCase()
          .includes(search) ||
        String(getStudentParent(student) || '')
          .toLowerCase()
          .includes(search)
      const byStatus =
        !filters.status || String(student.status || '').toLowerCase() === filters.status
      const byActivity =
        !filters.activity ||
        student.group_name === filters.activity ||
        student.activity_name === filters.activity
      return bySearch && byStatus && byActivity
    })
  }, [items, filters, pagination.hasServerPagination])

  const handleFiltersChange = (nextFilters) => {
    setFilters(nextFilters)
  }

  const handleResetFilters = () => {
    setFilters({ search: '', status: '', activity: '', batch: '' })
  }

  const totalPages = Math.max(1, pagination.totalPages || 1)
  const page = Math.min(Math.max(1, pagination.page), totalPages)

  return (
    <>
      <StudentsFilters
        filters={filters}
        onChange={handleFiltersChange}
        onReset={handleResetFilters}
        activityOptions={activityOptions}
      />

      <StudentsTable
        students={filteredItems}
        loading={listLoading && items.length === 0}
        error={listError}
        onRetry={() =>
          loadStudents({
            page,
            pageSize: pagination.pageSize,
          })
        }
        canRetry
        emptyTitle={hasActiveFilters ? 'No students match' : 'No students yet.'}
        emptyHint={
          hasActiveFilters
            ? 'Try a different name, status, or batch.'
            : 'Invite a parent or adult by phone, or add a student manually.'
        }
        showEmptyAction={!hasActiveFilters}
      />

      <CCard className="mt-3">
        <CCardBody className="d-flex justify-content-between align-items-center">
          <div className="small text-body-secondary">
            Page {page} of {totalPages}
          </div>
          <CPagination className="mb-0" align="end">
            <CPaginationItem disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </CPaginationItem>
            <CPaginationItem active>{page}</CPaginationItem>
            <CPaginationItem disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              Next
            </CPaginationItem>
          </CPagination>
        </CCardBody>
      </CCard>
    </>
  )
}

export default StudentsListPage
