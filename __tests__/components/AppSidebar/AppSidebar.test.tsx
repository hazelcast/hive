/**
 * @jest-environment-options {"customExportConditions": ["browser", "development"]}
 */
import React from 'react'
import { fireEvent, render, screen } from '@testing-library/react'
import { Home } from 'react-feather'

import { AppSidebarItem, AppSidebarSection } from '../../../src/components/AppSidebar'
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
    render(<SideNavigation ariaLabel="Main" initialOpen onOpenChange={onOpenChange} />)

    fireEvent.click(screen.getByRole('button', { name: 'Collapse sidebar' }))

    expect(onOpenChange).toHaveBeenCalledWith(false)
    expect(screen.getByRole('button', { name: 'Expand sidebar' })).toBeInTheDocument()
  })

  it.each([true, false])('uses collapsed-only native titles without warnings, initially open: %s', (initialOpen) => {
    render(
      <SideNavigation ariaLabel="Main" initialOpen={initialOpen}>
        <AppSidebarSection id="storage" title="Storage" ariaLabel="Storage destinations" icon={Home} active={false}>
          <AppSidebarItem title="Maps" />
        </AppSidebarSection>
        <AppSidebarItem title="Overview" icon={Home} iconAriaLabel="Overview" />
      </SideNavigation>,
    )

    let open = initialOpen
    for (let toggle = 0; toggle < 3; toggle++) {
      for (const label of ['Storage destinations', 'Overview']) {
        const button = screen.getByRole('button', { name: label })
        expect(button).toHaveAttribute('aria-label', label)
        if (open) expect(button).not.toHaveAttribute('title')
        else expect(button).toHaveAttribute('title', label)
      }
      fireEvent.click(screen.getByRole('button', { name: open ? 'Collapse sidebar' : 'Expand sidebar' }))
      open = !open
    }

    expect(console.warn).not.toHaveBeenCalled()
    expect(console.error).not.toHaveBeenCalled()
  })

  it.each([true, false])('uses the same native title behavior in the default sidebar, initially open: %s', (initialOpen) => {
    render(
      <AppSidebarWithStorageNamespace initialOpen={initialOpen}>
        <AppSidebarItem title="Storage" icon={Home} iconAriaLabel="Storage" />
      </AppSidebarWithStorageNamespace>,
    )

    const button = screen.getByTestId('sidebar-menu-item-title')
    let open = initialOpen
    for (let toggle = 0; toggle < 3; toggle++) {
      if (open) expect(button).not.toHaveAttribute('title')
      else expect(button).toHaveAttribute('title', 'Storage')
      fireEvent.click(screen.getByRole('button', { name: open ? 'Collapse sidebar' : 'Expand sidebar' }))
      open = !open
    }

    expect(console.warn).not.toHaveBeenCalled()
    expect(console.error).not.toHaveBeenCalled()
  })

  it('marks destructive AppSidebarItems with the danger style', () => {
    render(
      <SideNavigation ariaLabel="Main">
        <AppSidebarItem title="Delete" color="danger" />
      </SideNavigation>,
    )

    expect(screen.getByRole('button', { name: 'Delete' })).toHaveClass('danger')
  })

  it.each([true, false])('keeps hidden desktop footer content mounted but inaccessible (pinned: %s)', (viewportPinned) => {
    const { rerender } = render(<SideNavigation ariaLabel="Main" viewportPinned={viewportPinned} open={false} footer="Footer" />)
    expect(screen.getByText('Footer')).toBeInTheDocument()
    rerender(<SideNavigation ariaLabel="Main" viewportPinned={viewportPinned} open={false} footer="Footer" hideFooterWhenCollapsed />)
    expect(screen.getByText('Footer').closest('footer')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Footer').closest('footer')).toHaveAttribute('inert')
    rerender(<SideNavigation ariaLabel="Main" viewportPinned={viewportPinned} open footer="Footer" hideFooterWhenCollapsed />)
    expect(screen.getByText('Footer').closest('footer')).not.toHaveAttribute('aria-hidden')
    expect(screen.getByText('Footer').closest('footer')).not.toHaveAttribute('inert')
    rerender(<AppSidebarWithStorageNamespace open={false} footer="Footer" hideFooterWhenCollapsed />)
    expect(screen.queryByText('Footer')).not.toBeInTheDocument()
  })

  it('retains the original favorites and section keys for the default sidebar', () => {
    localStorage.setItem('sideBarFavorites', JSON.stringify(['maps']))
    localStorage.setItem('isOpen::Storage', 'true')
    render(
      <SideNavigation ariaLabel="Main">
        <AppSidebarSection id="storage" title="Storage" ariaLabel="Storage" icon={Home} active={false}>
          <AppSidebarItem id="maps" title="Maps" />
        </AppSidebarSection>
      </SideNavigation>,
    )
    expect(screen.getByRole('button', { name: 'Storage' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Favorite Item' })).toHaveClass('isFilled')
    fireEvent.click(screen.getByRole('button', { name: 'Favorite Item' }))
    fireEvent.click(screen.getByRole('button', { name: 'Storage' }))
    expect(JSON.parse(localStorage.getItem('sideBarFavorites') as string)).toEqual([])
    expect(localStorage.getItem('isOpen::Storage')).toBe('false')
  })

  it('uses global favorites and section keys with a custom storageKey', () => {
    localStorage.setItem('sideBarFavorites', JSON.stringify(['maps']))
    localStorage.setItem('isOpen::Storage', 'true')
    render(
      <SideNavigation ariaLabel="Main" storageKey="custom">
        <AppSidebarSection id="storage" title="Storage" ariaLabel="Storage" icon={Home} active={false}>
          <AppSidebarItem id="maps" title="Maps" />
        </AppSidebarSection>
      </SideNavigation>,
    )
    expect(screen.getByRole('button', { name: 'Favorite Item' })).toHaveClass('isFilled')
    fireEvent.click(screen.getByRole('button', { name: 'Favorite Item' }))
    fireEvent.click(screen.getByText('Storage').closest('button') as HTMLButtonElement)
    expect(localStorage.getItem('sideBarFavorites')).toBe('[]')
    expect(localStorage.getItem('isOpen::Storage')).toBe('false')
  })

  it.each(['null', '{}', '[1]'])('recovers from invalid stored favorites %s when toggled', (storedValue) => {
    localStorage.setItem('sideBarFavorites', storedValue)
    localStorage.setItem('isOpen::Storage', 'true')
    render(
      <SideNavigation ariaLabel="Main">
        <AppSidebarSection id="storage" title="Storage" ariaLabel="Storage" icon={Home} active={false}>
          <AppSidebarItem id="maps" title="Maps" />
        </AppSidebarSection>
      </SideNavigation>,
    )
    const favorite = screen.getByRole('button', { name: 'Favorite Item' })
    expect(favorite).not.toHaveClass('isFilled')
    expect(localStorage.getItem('sideBarFavorites')).toBe(storedValue)
    fireEvent.click(favorite)
    expect(localStorage.getItem('sideBarFavorites')).toBe('["maps"]')
  })

  it('uses global favorites and sections for navigation by default', () => {
    localStorage.setItem('sideBarFavorites', '["maps"]')
    localStorage.setItem('isOpen::Storage', 'true')
    render(
      <SideNavigation ariaLabel="Main" storageKey="custom">
        <AppSidebarSection id="storage" title="Storage" ariaLabel="Storage" icon={Home} active={false}>
          <AppSidebarItem id="maps" title="Maps" />
        </AppSidebarSection>
      </SideNavigation>,
    )
    expect(screen.getByRole('button', { name: 'Storage' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Favorite Item' })).toHaveClass('isFilled')
  })

  it('isolates favorites and sections when navigation opts into namespacing', () => {
    localStorage.setItem('sideBarFavorites', JSON.stringify(['maps']))
    localStorage.setItem('isOpen::Storage', 'true')
    const sidebar = (storageKey: string) => (
      <SideNavigation ariaLabel="Main" storageKey={storageKey} namespaceStorage>
        <AppSidebarSection id="storage" title="Storage" ariaLabel="Storage" icon={Home} active={false}>
          <AppSidebarItem id="maps" title="Maps" />
        </AppSidebarSection>
      </SideNavigation>
    )
    const { rerender } = render(sidebar('first'))
    expect(screen.getByRole('button', { name: 'Storage' })).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'Storage' }))
    fireEvent.click(screen.getByRole('button', { name: 'Favorite Item' }))
    expect(screen.getByRole('button', { name: 'Favorite Item' })).toHaveClass('isFilled')
    rerender(sidebar('second'))
    expect(screen.getByRole('button', { name: 'Storage' })).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(screen.getByRole('button', { name: 'Storage' }))
    expect(screen.getByRole('button', { name: 'Favorite Item' })).not.toHaveClass('isFilled')
    rerender(sidebar('first'))
    expect(screen.getByRole('button', { name: 'Storage' })).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('button', { name: 'Favorite Item' })).toHaveClass('isFilled')
    expect(localStorage.getItem('sideBarFavorites')).toBe('["maps"]')
    expect(localStorage.getItem('isOpen::Storage')).toBe('true')
  })

  it('does not reopen an active section after the user closes it', () => {
    jest.useFakeTimers()
    try {
      render(
        <SideNavigation ariaLabel="Main">
          <AppSidebarSection id="storage" title="Storage" ariaLabel="Storage" icon={Home} active>
            <AppSidebarItem title="Maps" />
          </AppSidebarSection>
        </SideNavigation>,
      )
      fireEvent.click(screen.getByRole('button', { name: 'Storage' }))
      jest.runAllTimers()
      expect(screen.getByRole('button', { name: 'Storage' })).toHaveAttribute('aria-expanded', 'false')
      expect(localStorage.getItem('isOpen::Storage')).toBe('false')
    } finally {
      jest.useRealTimers()
    }
  })
})
