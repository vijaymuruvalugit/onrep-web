import React from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderWithProviders } from 'src/test-utils/renderWithProviders'
import studentsApi from '../api/studentsApi'
import StudentsListPage from './StudentsListPage'

vi.mock('../api/studentsApi', () => ({
  default: {
    listStudents: vi.fn(),
  },
}))

const ROSTER = [
  {
    id: 's1',
    full_name: 'Ananya Rao',
    status: 'active',
    parent_guardian_name: 'Meera Rao',
  },
  {
    id: 's2',
    full_name: 'Rahul Shah',
    status: 'active',
    parent_guardian_name: 'Amit Shah',
  },
]

describe('StudentsListPage search', () => {
  beforeEach(() => {
    studentsApi.listStudents.mockReset()
  })

  it('lets the coach keep typing while the roster loads, then filters the loaded list', async () => {
    let resolveFirst
    let calls = 0
    studentsApi.listStudents.mockImplementation(() => {
      calls += 1
      if (calls === 1) {
        return new Promise((resolve) => {
          resolveFirst = resolve
        })
      }
      return Promise.resolve({ students: ROSTER })
    })

    const user = userEvent.setup()
    renderWithProviders(<StudentsListPage />)

    const input = screen.getByPlaceholderText('Search by student or parent name')
    expect(input).toBeEnabled()

    await user.type(input, 'Ananya')
    expect(input).toHaveValue('Ananya')
    expect(input).toBeEnabled()
    expect(studentsApi.listStudents).toHaveBeenCalledTimes(1)

    resolveFirst({ students: ROSTER })

    expect(await screen.findByRole('link', { name: 'Ananya Rao' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Rahul Shah' })).not.toBeInTheDocument()

    const callsAfterLoad = studentsApi.listStudents.mock.calls.length
    await user.type(input, ' Rao')
    expect(input).toHaveValue('Ananya Rao')
    expect(studentsApi.listStudents.mock.calls.length).toBe(callsAfterLoad)

    await user.clear(input)
    await user.type(input, 'Meera')
    expect(screen.getByRole('link', { name: 'Ananya Rao' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Rahul Shah' })).not.toBeInTheDocument()

    await user.clear(input)
    await user.type(input, 'zzz')
    expect(screen.getByText('No students match')).toBeInTheDocument()
    expect(studentsApi.listStudents.mock.calls.length).toBe(callsAfterLoad)
  })
})
