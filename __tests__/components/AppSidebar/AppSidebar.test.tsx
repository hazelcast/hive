/**
 * @jest-environment-options {"customExportConditions": ["browser", "development"]}
 */
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'

import { AppSidebarWithStorageNamespace } from '../../../src/components/AppSidebar/AppSidebar'
import { SideNavigation } from '../../../src/components/SideNavigation'

describe('SideNavigation sidebar frame', () => {
  beforeEach(() => localStorage.clear())

  it('requests a controlled open change without changing its own state', () => {
    const onOpenChange = jest.fn()
    render(<SideNavigation ariaLabel="Main" open onOpenChange={onOpenChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(screen.getByRole('button', { name: 'Collapse sidebar' })).toBeInTheDocument()
  })

  it('updates uncontrolled state and notifies the caller', () => {
    const onOpenChange = jest.fn()
    render(<SideNavigation ariaLabel="Main" onOpenChange={onOpenChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
  })

  it('hides the desktop footer while collapsed', () => {
    const { rerender } = render(<SideNavigation ariaLabel="Main" open={false} footer="Footer" />)
    expect(screen.getByText('Footer')).toBeInTheDocument()
    expect(screen.getByText('Footer').closest('footer')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Footer').closest('footer')).toHaveAttribute('inert')
    rerender(<SideNavigation ariaLabel="Main" open footer="Footer" />)
    expect(screen.getByText('Footer').closest('footer')).not.toHaveAttribute('aria-hidden')
    expect(screen.getByText('Footer').closest('footer')).not.toHaveAttribute('inert')
    rerender(<AppSidebarWithStorageNamespace open={false} footer="Footer" />)
    expect(screen.queryByText('Footer')).not.toBeInTheDocument()
  })
})
