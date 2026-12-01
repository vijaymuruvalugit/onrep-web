import React from 'react'
import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import { renderWithProviders } from 'src/test-utils/renderWithProviders'
import DashboardStatCard from './DashboardStatCard'

describe('DashboardStatCard', () => {
  it('renders a plain tile when it has nowhere to go', () => {
    renderWithProviders(<DashboardStatCard title="Active students" value={12} />)
    expect(screen.getByText('Active students')).toBeInTheDocument()
    expect(screen.getByText('12')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('opens the screen behind the number', () => {
    renderWithProviders(
      <DashboardStatCard title="Pending fees" value={3} to="/coach/payments#pending-fees" />,
    )
    const link = screen.getByRole('link', { name: /Pending fees/i })
    expect(link).toHaveAttribute('href', '/coach/payments#pending-fees')
  })
})
