import React, { ComponentType, useId, useState } from 'react'
import { Meta, StoryObj } from '@storybook/react-webpack5'
import { expect, userEvent, waitFor, within } from 'storybook/test'
import { Activity, Database, Home, Icon as FeatherIcon, Layers, Menu, Monitor, Settings, Terminal, Trash2, Users } from 'react-feather'

import {
  SideNavigation,
  SideNavigationItem,
  SideNavigationItemProps,
  SideNavigationLinkProps,
  SideNavigationProps,
  SideNavigationSection,
} from '../src/components/SideNavigation'
import { IconButton } from '../src/components/IconButton'
import { ResponsiveNavigationProvider, useResponsiveNavigation } from '../src/components/ResponsiveNavigation'
import { createPersistedState } from '../src/hooks'
import styles from './SideNavigation.stories.module.css'

const Pin: FeatherIcon = ({ color = 'currentColor', size = 24, ...props }) => (
  <svg
    width={size}
    height={size}
    viewBox="5 0 14 24"
    preserveAspectRatio="xMaxYMid meet"
    fill="none"
    stroke={color}
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M8 3h8l-1 7 3 4v2H6v-2l3-4-1-7Z" />
    <path d="M12 16v5" />
  </svg>
)

const navigationIcons = {
  home: Home,
  layers: Layers,
  users: Users,
  monitor: Monitor,
  activity: Activity,
  database: Database,
  terminal: Terminal,
  settings: Settings,
  trash: Trash2,
}

type NavigationDestination = Pick<SideNavigationItemProps, 'badge' | 'active' | 'color' | 'disabled' | 'visible'> & {
  id: string
  label: string
  icon: keyof typeof navigationIcons
}
type NavigationSection = { label: string; items: NavigationDestination[] }

const navigationSections: NavigationSection[] = [
  {
    label: 'Cluster',
    items: [
      { id: 'overview', label: 'Overview', icon: 'home', active: true },
      { id: 'clusters', label: 'Clusters', icon: 'layers', badge: 3 },
      { id: 'members', label: 'Members', icon: 'users', badge: 3 },
      { id: 'clients', label: 'Clients', icon: 'monitor', badge: 12 },
      { id: 'metrics', label: 'Metrics', icon: 'activity' },
    ],
  },
  {
    label: 'Storage',
    items: [
      { id: 'maps', label: 'Maps', icon: 'database', badge: 3 },
      { id: 'queues', label: 'Queues', icon: 'layers' },
      { id: 'flake-id-generators', label: 'Flake ID Generators', icon: 'activity', badge: 12 },
    ],
  },
  {
    label: 'Tools',
    items: [
      { id: 'sql', label: 'SQL', icon: 'terminal' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
      { id: 'delete', label: 'Delete', icon: 'trash', color: 'danger' },
    ],
  },
]

const playgroundSections: NavigationSection[] = [
  ...navigationSections,
  {
    label: 'Administration',
    items: [
      { id: 'users', label: 'Users', icon: 'users' },
      { id: 'permissions', label: 'Permissions', icon: 'layers' },
      { id: 'configuration', label: 'Configuration', icon: 'settings' },
      { id: 'diagnostics', label: 'Diagnostics', icon: 'activity' },
    ],
  },
]

const NavigationItems = ({
  onNavigate,
  linkAdapter,
  favorites,
  onFavoriteChange,
  sections = navigationSections,
}: {
  onNavigate?: () => void
  linkAdapter?: ComponentType<SideNavigationLinkProps>
  favorites?: string[]
  onFavoriteChange?: (id: string) => void
  sections?: NavigationSection[]
}) => {
  const favoriteItems = sections.flatMap(({ items }) => items).filter(({ id, visible }) => visible !== false && favorites?.includes(id))
  const renderItem = ({ id, icon, ...item }: NavigationDestination, isFavoriteCopy = false) => {
    const Icon = navigationIcons[icon]
    if (!Icon) throw new Error(`Unknown navigation icon "${icon}". Use one of: ${Object.keys(navigationIcons).join(', ')}`)
    return (
      <SideNavigationItem
        key={id}
        {...item}
        active={item.active && (isFavoriteCopy || !favoriteItems.some((favorite) => favorite.id === id))}
        icon={Icon}
        href={`#${id}`}
        as={id === 'overview' ? linkAdapter : undefined}
        onClick={onNavigate}
        trailingAction={
          onFavoriteChange &&
          (!item.disabled || favorites?.includes(id)) && (
            <IconButton
              icon={Pin}
              variant="ghost"
              color="secondary"
              ariaLabel={`${favorites?.includes(id) ? 'Unpin' : 'Pin'} ${item.label}`}
              iconClassName={favorites?.includes(id) ? styles.favoritePin : undefined}
              onClick={() => onFavoriteChange(id)}
            />
          )
        }
      />
    )
  }
  return (
    <>
      {favoriteItems.length > 0 && (
        <SideNavigationSection label="Favorites">{favoriteItems.map((item) => renderItem(item, true))}</SideNavigationSection>
      )}
      {sections.map(({ label, items }) => (
        <SideNavigationSection key={label} label={label}>
          {items.map((item) => renderItem(item))}
        </SideNavigationSection>
      ))}
    </>
  )
}

type PlaygroundArgs = SideNavigationProps & { showFavorites?: boolean; sections?: NavigationSection[]; startCollapsed?: boolean }

export default {
  title: 'Components/SideNavigation',
  component: SideNavigation,
  parameters: {
    layout: 'fullscreen',
    docs: { canvas: { sourceState: 'hidden' }, story: { inline: false, height: '640px', autoplay: false } },
    controls: { exclude: ['children', 'open', 'onOpenChange', 'mobileOpen', 'onMobileOpenChange'] },
  },
  argTypes: {
    ariaLabel: {
      control: 'text',
      description: 'Accessible name for the navigation and mobile dialog.',
      table: { category: 'Accessibility' },
    },
    id: { control: 'text', description: 'Stable target for external controls.', table: { category: 'Accessibility' } },
    mobile: { control: 'boolean', description: 'Render the mobile drawer instead of the desktop rail.', table: { category: 'Layout' } },
    initialMobileOpen: { control: 'boolean', description: 'Initial uncontrolled mobile drawer state.', table: { category: 'State' } },
    showScrollIndicator: {
      control: 'boolean',
      description: 'Show the scroll arrow when navigation items overflow.',
      table: { category: 'Layout' },
    },
    showFavorites: {
      control: 'boolean',
      description: 'Optional application-owned favorites, with persistent pin/unpin controls.',
      table: { category: 'Example' },
    },
    mobileDialogClassName: {
      control: 'text',
      description: 'Class for positioning the drawer and backdrop.',
      table: { category: 'Layout' },
    },
    hideFooterWhenCollapsed: { control: 'boolean', table: { category: 'Layout' } },
    open: { control: false, description: 'Controlled desktop expansion.', table: { category: 'State' } },
    onOpenChange: { control: false, table: { category: 'Events' } },
    mobileOpen: { control: false, description: 'Controlled mobile drawer state.', table: { category: 'State' } },
    onMobileOpenChange: { control: false, table: { category: 'Events' } },
    children: { control: false },
    footer: { control: 'text', description: 'Footer text. Clear it to remove the footer.', table: { category: 'Content' } },
    footerVariant: {
      control: 'inline-radio',
      options: ['default', 'subtle'],
      description: 'Default preserves the plain footer; subtle adds a themed surface and top divider.',
      table: { category: 'Layout' },
    },
    sections: {
      control: 'object',
      description:
        'Edit section labels and add/remove items. JSON edits apply when leaving the editor. Each item has id, label, icon, and optional badge, active, color, disabled, visible. Icons: home, layers, users, monitor, activity, database, terminal, settings, trash.',
      table: { category: 'Content' },
    },
    className: { control: 'text', table: { category: 'Styling' } },
    classNames: { control: 'object', description: 'Stable class hooks for styling navigation slots.', table: { category: 'Styling' } },
    storageKey: { control: 'text', table: { category: 'State' } },
    startCollapsed: { control: false, table: { disable: true } },
    'data-test': { control: 'text', table: { category: 'Accessibility' } },
  },
  args: {
    ariaLabel: 'Main navigation',
    mobile: false,
    initialMobileOpen: false,
    showScrollIndicator: true,
    footerVariant: 'subtle',
    hideFooterWhenCollapsed: true,
    showFavorites: true,
    sections: navigationSections,
    footer: 'Version 5.13.0-SNAPSHOT',
    className: '',
    classNames: {},
    mobileDialogClassName: '',
    storageKey: 'side-navigation-playground',
    'data-test': 'side-navigation-preview',
  },
} satisfies Meta<PlaygroundArgs>

type Story = StoryObj<PlaygroundArgs>

const verifyNavigationTransition: NonNullable<Story['play']> = async ({ canvasElement, args }) => {
  if (args.mobile) return
  const sidebar = canvasElement.querySelector('aside')
  if (!sidebar) throw new Error('Expected desktop navigation')
  const getIcons = () => Array.from(sidebar.querySelectorAll(':scope > button svg, nav a > svg'))
  const icons = getIcons()
  if (!icons.length) throw new Error('Expected navigation icons')
  const positions = icons.map((icon) => icon.getBoundingClientRect())
  const view = canvasElement.ownerDocument.defaultView
  if (!view) throw new Error('Expected a browser window')
  let footerHeight = sidebar.querySelector('footer')?.scrollHeight
  const scrollControl = sidebar.querySelector('button[aria-label^="Scroll navigation"]')
  const scrollId = scrollControl?.getAttribute('aria-controls')
  const scroller = scrollId ? canvasElement.ownerDocument.getElementById(scrollId) : null
  const initialScrollTop = scroller?.scrollTop ?? 0
  const viewportSpace = scroller
    ? scroller.getBoundingClientRect().height + (sidebar.querySelector('footer')?.getBoundingClientRect().height ?? 0)
    : undefined
  const getLayoutAnimations = () => [...sidebar.getAnimations(), ...(sidebar.querySelector('footer')?.getAnimations() ?? [])]
  const verifyNavigationFits = () => {
    const footer = sidebar.querySelector('footer')
    if (footer && sidebar.querySelector('button')?.getAttribute('aria-label') === 'Expand sidebar' && !args.hideFooterWhenCollapsed) {
      const content = footer.firstElementChild
      if (!content || content.scrollWidth > content.clientWidth + 1) throw new Error('Visible collapsed footer content must fit its rail')
    }
    if (sidebar.querySelector('button')?.getAttribute('aria-label') === 'Expand sidebar' && args.hideFooterWhenCollapsed) {
      if ((sidebar.querySelector('footer')?.getBoundingClientRect().height ?? 0) > 0.5) {
        throw new Error('Hidden footer must not reserve vertical space')
      }
      const arrow = sidebar.querySelector('button[aria-label^="Scroll navigation"]')
      if (scroller && arrow && Math.abs(scroller.getBoundingClientRect().bottom - arrow.getBoundingClientRect().top) > 0.5) {
        throw new Error('Collapsed navigation must extend down to the scroll arrow without a gap')
      }
    }
    for (const item of sidebar.querySelectorAll('nav a')) {
      const bounds = item.getBoundingClientRect()
      const row = item.parentElement?.getBoundingClientRect()
      if (!row || bounds.left < row.left - 0.5 || bounds.right > row.right + 0.5) {
        throw new Error('Navigation item highlights must fit within their row')
      }
    }
    if (sidebar.querySelector('button')?.getAttribute('aria-label') !== 'Collapse sidebar') return
    for (const label of sidebar.querySelectorAll('nav a > span:first-of-type')) {
      if (label.scrollWidth > label.clientWidth + 1 || view.getComputedStyle(label).whiteSpace !== 'nowrap') {
        throw new Error('Expanded navigation labels must fit without truncating or wrapping')
      }
    }
    for (const content of sidebar.querySelectorAll('nav a > span, nav button')) {
      if (content.getBoundingClientRect().right > sidebar.getBoundingClientRect().right + 0.5) {
        throw new Error('Navigation labels and trailing controls must fit inside the sidebar')
      }
    }
  }
  verifyNavigationFits()

  for (let cycle = 0; cycle < 2; cycle++) {
    const toggle = sidebar.querySelector('button')
    if (!toggle) throw new Error('Expected a navigation toggle')
    const initialWidth = sidebar.getBoundingClientRect().width
    const widths = new Set<number>([Math.round(initialWidth)])
    const initialLabel = toggle.getAttribute('aria-label')
    let movement = 0
    let layoutMovement = 0
    let iconsChanged = false
    let frame: number
    const sample = () => {
      widths.add(Math.round(sidebar.getBoundingClientRect().width))
      const footer = sidebar.querySelector('footer')
      const currentFooterHeight = footer?.scrollHeight
      if (currentFooterHeight !== undefined && args.hideFooterWhenCollapsed) {
        footerHeight ??= currentFooterHeight
        layoutMovement = Math.max(layoutMovement, Math.abs(currentFooterHeight - footerHeight))
      }
      if (scroller && viewportSpace !== undefined) {
        const currentSpace = scroller.getBoundingClientRect().height + (footer?.getBoundingClientRect().height ?? 0)
        layoutMovement = Math.max(layoutMovement, Math.abs(currentSpace - viewportSpace))
        if (scrollControl && args.hideFooterWhenCollapsed) {
          layoutMovement = Math.max(
            layoutMovement,
            Math.abs(scroller.getBoundingClientRect().bottom - scrollControl.getBoundingClientRect().top),
          )
        }
      }
      const currentIcons = getIcons()
      iconsChanged ||= currentIcons.length !== positions.length
      for (const [index, icon] of currentIcons.entries()) {
        const current = icon.getBoundingClientRect()
        const initial = positions[index]
        if (initial) {
          movement = Math.max(
            movement,
            Math.abs(current.x - initial.x),
            Math.abs(current.y - initial.y + (scroller?.contains(icon) ? scroller.scrollTop - initialScrollTop : 0)),
          )
        }
      }
      frame = view.requestAnimationFrame(sample)
    }
    frame = view.requestAnimationFrame(sample)
    try {
      await userEvent.click(toggle)
      await waitFor(() => {
        if (sidebar.querySelector('button')?.getAttribute('aria-label') === initialLabel) {
          throw new Error('Expected the navigation to toggle')
        }
      })
      await Promise.all(getLayoutAnimations().map((animation) => animation.finished))
    } finally {
      view.cancelAnimationFrame(frame)
    }
    if (iconsChanged || movement > 0.5) throw new Error('Navigation icons moved during the sidebar transition')
    if (layoutMovement > 0.5) throw new Error('Footer content must not reflow or leave unused space during the sidebar transition')
    if (Math.abs(sidebar.getBoundingClientRect().width - initialWidth) < 1) {
      throw new Error('Expected the navigation width to change')
    }
    if (
      view.CSS.supports('interpolate-size', 'allow-keywords') &&
      !view.matchMedia('(prefers-reduced-motion: reduce)').matches &&
      widths.size < 5
    ) {
      throw new Error('Expected intermediate navigation widths, not a snapped transition')
    }
    verifyNavigationFits()
  }

  if (view.CSS.supports('interpolate-size', 'allow-keywords') && !view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const toggle = sidebar.querySelector('button')
    if (!toggle) throw new Error('Expected a navigation toggle')
    const pauseAt = async (progress: number) => {
      const animations = getLayoutAnimations()
      for (const animation of animations) animation.pause()
      await Promise.all(animations.map((animation) => animation.ready))
      for (const animation of animations) {
        const duration = animation.effect?.getTiming().duration
        if (typeof duration !== 'number') throw new Error('Expected a timed width transition')
        animation.currentTime = duration * progress
      }
      return animations
    }
    await userEvent.click(toggle)
    await pauseAt(1 / 3)
    const interruptedWidth = sidebar.getBoundingClientRect().width
    await userEvent.click(toggle)
    const reversed = await pauseAt(0)
    if (Math.abs(sidebar.getBoundingClientRect().width - interruptedWidth) > 0.5) {
      throw new Error('Reversing the navigation transition must not jump to a different intrinsic width')
    }
    for (const animation of reversed) animation.finish()
    verifyNavigationFits()
  }
}

const PlaygroundExample = ({ showFavorites, sections, startCollapsed = false, ...args }: PlaygroundArgs) => {
  const [open, setOpen] = useState(!startCollapsed)
  const [mobileOpen, setMobileOpen] = useState(args.initialMobileOpen ?? false)
  const generatedId = useId()
  const navigationId = args.id ?? generatedId
  const useFavoriteItems = createPersistedState<string[]>(`${args.storageKey ?? 'side-navigation-playground'}:favorites`)
  const [favorites, setFavorites] = useFavoriteItems([])
  const toggleFavorite = (id: string) =>
    setFavorites((items) => (items.includes(id) ? items.filter((item) => item !== id) : [...items, id]))
  return (
    <div className={styles.frame}>
      {args.mobile && (
        <IconButton
          variant="ghost"
          icon={Menu}
          ariaLabel="Open navigation (external trigger)"
          onClick={() => setMobileOpen(true)}
          {...{ 'aria-controls': navigationId, 'aria-expanded': mobileOpen }}
        />
      )}
      <SideNavigation
        {...args}
        id={navigationId}
        open={open}
        onOpenChange={setOpen}
        mobileOpen={args.mobile ? mobileOpen : undefined}
        onMobileOpenChange={args.mobile ? setMobileOpen : undefined}
        storageKey={args.storageKey ?? 'side-navigation-playground'}
      >
        <NavigationItems
          onNavigate={() => setMobileOpen(false)}
          favorites={showFavorites ? favorites : undefined}
          onFavoriteChange={showFavorites ? toggleFavorite : undefined}
          sections={sections}
        />
      </SideNavigation>
    </div>
  )
}

export const Playground: Story = {
  args: { sections: playgroundSections },
  render: (args) => <PlaygroundExample key={args.mobile ? `mobile-${args.initialMobileOpen}` : 'desktop'} {...args} />,
}

export const ExternalTriggerRegression: Story = {
  ...Playground,
  tags: ['!dev', '!autodocs'],
  args: { ...Playground.args, mobile: true, initialMobileOpen: false },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: 'Open navigation (external trigger)' })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await userEvent.click(trigger)
    const body = within(canvasElement.ownerDocument.body)
    const dialog = await body.findByRole('dialog', { name: 'Main navigation' })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Close Main navigation' }))
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
  },
}

export const OverflowingNavigation: Story = {
  args: {
    startCollapsed: true,
    storageKey: 'side-navigation-overflow-example',
    sections: [
      ...playgroundSections,
      {
        label: 'Additional destinations',
        items: Array.from({ length: 24 }, (_, index) => ({
          id: `additional-${index}`,
          label: `Destination ${index + 1}`,
          icon: 'layers' as const,
        })),
      },
    ],
  },
  render: Playground.render,
}

export const OverflowRegression: Story = {
  ...OverflowingNavigation,
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    const { canvasElement } = context
    const canvas = within(canvasElement)
    const button = await canvas.findByRole('button', { name: 'Scroll navigation down' })
    const scrollId = button.getAttribute('aria-controls')
    const scroller = scrollId ? canvasElement.ownerDocument.getElementById(scrollId) : null
    if (!scroller) throw new Error('Expected the scroll control to reference the navigation scroller')
    await verifyNavigationTransition(context)
    await userEvent.click(button)
    await waitFor(() => expect(button).toHaveAccessibleName('Scroll navigation up'), { timeout: 5000 })
    await verifyNavigationTransition(context)
    if (scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1) {
      await waitFor(() => expect(button).toHaveAccessibleName('Scroll navigation down'), { timeout: 5000 })
      await userEvent.click(button)
    }
    await waitFor(() => expect(button).toHaveAccessibleName('Scroll navigation up'), { timeout: 5000 })
    expect(scroller.scrollTop + scroller.clientHeight).toBeGreaterThanOrEqual(scroller.scrollHeight - 1)
    const lastItem = within(scroller).getAllByRole('link').at(-1)
    if (!lastItem) throw new Error('Expected a final navigation destination')
    expect(lastItem.getBoundingClientRect().top).toBeGreaterThanOrEqual(scroller.getBoundingClientRect().top - 0.5)
    expect(lastItem.getBoundingClientRect().bottom).toBeLessThanOrEqual(scroller.getBoundingClientRect().bottom + 0.5)
    await userEvent.click(button)
    await waitFor(() => expect(scroller.scrollTop).toBeLessThanOrEqual(1), { timeout: 5000 })
    expect(button).toHaveAccessibleName('Scroll navigation down')
  },
}

export const TransitionRegression: Story = {
  tags: ['!dev', '!autodocs'],
  render: Playground.render,
  play: verifyNavigationTransition,
}

export const PinnedFavoritesRegression: Story = {
  ...TransitionRegression,
  tags: ['!dev', '!autodocs'],
  args: { storageKey: 'side-navigation-pinned-favorites-regression', showFavorites: true },
}

export const OptionalFavorites: Story = {
  args: { storageKey: 'side-navigation-favorites-example', showFavorites: true },
  render: (args) => <PlaygroundExample {...args} />,
}

export const FavoritesRegression: Story = {
  ...OptionalFavorites,
  tags: ['!dev', '!autodocs'],
  play: async ({ canvasElement, args }) => {
    if (args.mobile || args.showFavorites === false) return
    const canvas = within(canvasElement)
    const expand = canvas.queryByRole('button', { name: 'Expand sidebar' })
    if (expand) await userEvent.click(expand)
    const activatePin = async (button: HTMLElement) => {
      button.focus()
      await userEvent.keyboard('{Enter}')
    }
    const cluster = within(canvas.getByRole('region', { name: 'Cluster' }))
    const remove = cluster.queryByRole('button', { name: 'Unpin Overview' })
    if (remove) await activatePin(remove)
    await activatePin(cluster.getByRole('button', { name: 'Pin Overview' }))
    const favorites = within(await canvas.findByRole('region', { name: 'Favorites' }))
    await expect(favorites.getByRole('link', { name: 'Overview' })).toHaveAttribute('href', '#overview')
    await expect(favorites.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page')
    await expect(cluster.getByRole('link', { name: 'Overview' })).not.toHaveAttribute('aria-current')
    await expect(canvas.getAllByRole('link', { current: 'page' })).toHaveLength(1)
    await activatePin(favorites.getByRole('button', { name: 'Unpin Overview' }))
    await expect(cluster.getByRole('button', { name: 'Pin Overview' })).toBeInTheDocument()
    await expect(cluster.getByRole('link', { name: 'Overview' })).toHaveAttribute('aria-current', 'page')
    await expect(canvas.getAllByRole('link', { current: 'page' })).toHaveLength(1)
  },
}

export const UnifiedComposition: Story = {
  tags: ['!dev'],
  render: () => (
    <div className={styles.frame}>
      <SideNavigation
        ariaLabel="Main navigation"
        storageKey="side-navigation-unified"
        footer="Version 5.13.0-SNAPSHOT"
        footerVariant="subtle"
        hideFooterWhenCollapsed
      >
        <NavigationItems />
      </SideNavigation>
    </div>
  ),
}

const LinkAdapter = ({ href, ...props }: SideNavigationLinkProps) => <a href={href} {...props} />

export const LinkRendering: Story = {
  tags: ['!dev'],
  render: () => (
    <div className={styles.frame}>
      <SideNavigation ariaLabel="Main navigation">
        <NavigationItems linkAdapter={LinkAdapter} />
      </SideNavigation>
    </div>
  ),
}

export const Collapsed: Story = {
  tags: ['!dev'],
  render: () => (
    <div className={styles.frame}>
      <SideNavigation ariaLabel="Main navigation" open={false} onOpenChange={() => undefined}>
        <NavigationItems />
      </SideNavigation>
    </div>
  ),
}

export const MobileDrawer: Story = {
  tags: ['!dev'],
  render: function MobileDrawerRender() {
    const [mobileOpen, setMobileOpen] = useState(false)
    return (
      <div className={styles.mobileFrame}>
        <IconButton
          variant="ghost"
          icon={Menu}
          ariaLabel="Open navigation"
          onClick={() => setMobileOpen(true)}
          {...{ 'aria-controls': 'mobile-navigation', 'aria-expanded': mobileOpen }}
        />
        <SideNavigation
          id="mobile-navigation"
          ariaLabel="Main navigation"
          mobile
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
        >
          <NavigationItems onNavigate={() => setMobileOpen(false)} />
        </SideNavigation>
      </div>
    )
  },
}

export const MobileDrawerStyled: Story = {
  tags: ['!dev'],
  render: function MobileDrawerStyledRender() {
    const [mobileOpen, setMobileOpen] = useState(true)
    return (
      <div className={styles.mobileFrame}>
        <IconButton
          variant="ghost"
          icon={Menu}
          ariaLabel="Open navigation"
          onClick={() => setMobileOpen(true)}
          {...{ 'aria-controls': 'styled-mobile-navigation', 'aria-expanded': mobileOpen }}
        />
        <SideNavigation
          id="styled-mobile-navigation"
          ariaLabel="Main navigation"
          mobile
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
          mobileDialogClassName={styles.customDrawer}
        >
          <NavigationItems onNavigate={() => setMobileOpen(false)} />
        </SideNavigation>
      </div>
    )
  },
}

export const Controlled: Story = {
  tags: ['!dev'],
  render: function ControlledRender() {
    const [open, setOpen] = useState(true)
    return (
      <div className={styles.frame}>
        <SideNavigation ariaLabel="Main navigation" open={open} onOpenChange={setOpen}>
          <NavigationItems />
        </SideNavigation>
      </div>
    )
  },
}

export const PageTemplate: Story = {
  tags: ['!dev'],
  parameters: { layout: 'fullscreen' },
  render: function PageTemplateRender(args) {
    const [mobileOpen, setMobileOpen] = useState(false)
    return (
      <div className={styles.page}>
        <SideNavigation
          id="page-navigation"
          ariaLabel="Main navigation"
          mobile={args.mobile}
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
          mobileDialogClassName={styles.belowHeader}
          storageKey="side-navigation-page"
        >
          <NavigationItems onNavigate={() => setMobileOpen(false)} />
        </SideNavigation>
        <div className={styles.pageShell}>
          <header className={styles.pageHeader}>
            {args.mobile && (
              <IconButton
                variant="ghost"
                icon={Menu}
                ariaLabel="Open navigation"
                onClick={() => setMobileOpen(true)}
                {...{ 'aria-controls': 'page-navigation', 'aria-expanded': mobileOpen }}
              />
            )}
            <strong>Hazelcast</strong>
            <span>Cluster management</span>
          </header>
          <div className={styles.pageBody}>
            <main className={styles.pageContent}>
              <h1>Clusters</h1>
              <p>Manage your Hazelcast clusters.</p>
              <div className={styles.table}>
                <div className={styles.tableHeader}>
                  <span>Name</span>
                  <span>Region</span>
                  <span>Status</span>
                </div>
                <div className={styles.tableRow}>
                  <span>Production</span>
                  <span>US East</span>
                  <span>Running</span>
                </div>
                <div className={styles.tableRow}>
                  <span>Development</span>
                  <span>EU West</span>
                  <span>Running</span>
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    )
  },
}

const ViewportPinnedPage = () => {
  const [open, setOpen] = useState(true)
  const { isMobile, mobileOpen, setMobileOpen } = useResponsiveNavigation()
  return (
    <div className={`${styles.viewportPage} ${isMobile ? styles.viewportPageMobile : ''}`}>
      <SideNavigation
        id="viewport-navigation"
        ariaLabel="Main navigation"
        mobile={isMobile}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
        open={open}
        onOpenChange={setOpen}
        footer="Version 5.13.0-SNAPSHOT"
        footerVariant="subtle"
        hideFooterWhenCollapsed
      >
        <NavigationItems onNavigate={() => setMobileOpen(false)} />
      </SideNavigation>
      <header className={styles.viewportHeader}>
        {isMobile && (
          <IconButton
            variant="ghost"
            icon={Menu}
            ariaLabel="Open navigation"
            onClick={() => setMobileOpen(true)}
            {...{ 'aria-controls': 'viewport-navigation', 'aria-expanded': mobileOpen }}
          />
        )}
        <strong>Hazelcast</strong>
      </header>
      <div className={styles.viewportBanner}>Cluster: Production | Status: Running</div>
      <main className={styles.viewportContent}>
        <h1>Members</h1>
        <p>Cluster members and their current status.</p>
        <div className={styles.table}>
          <div className={styles.tableHeader}>
            <span>Member</span>
            <span>Address</span>
            <span>Status</span>
          </div>
          {Array.from({ length: 16 }, (_, index) => (
            <div key={index} className={styles.tableRow}>
              <span>member-{index + 1}</span>
              <span>10.0.0.{index + 1}</span>
              <span>Running</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}

export const ViewportPinnedLayout: Story = {
  tags: ['!dev'],
  parameters: { layout: 'fullscreen' },
  render: () => (
    <ResponsiveNavigationProvider breakpoint={960}>
      <ViewportPinnedPage />
    </ResponsiveNavigationProvider>
  ),
}

export const ViewportPinnedRegression: Story = {
  ...ViewportPinnedLayout,
  tags: ['!dev', '!autodocs'],
  play: async (context) => {
    const view = context.canvasElement.ownerDocument.defaultView
    if (view?.matchMedia('(min-width: 960px)').matches) {
      const sidebar = context.canvasElement.querySelector('aside')
      const header = context.canvasElement.querySelector('header')
      if (!sidebar || !header) throw new Error('Expected the desktop navigation and page header')
      const bounds = sidebar.getBoundingClientRect()
      if (Math.abs(bounds.top) > 0.5 || Math.abs(bounds.bottom - view.innerHeight) > 0.5) {
        throw new Error('Desktop navigation must span the viewport height')
      }
      if (bounds.width < Math.min(256, view.innerWidth) - 0.5) throw new Error('Expanded navigation must be at least 256px wide')
      if (header.getBoundingClientRect().left < bounds.right - 0.5) throw new Error('Page content must not overlap the navigation')
      await verifyNavigationTransition(context)
    }
  },
}

const ResponsiveShellPage = () => {
  const { isMobile, mobileOpen, setMobileOpen } = useResponsiveNavigation()
  return (
    <div className={styles.page}>
      <SideNavigation
        id="shell-navigation"
        ariaLabel="Main navigation"
        mobile={isMobile}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
        storageKey="side-navigation-shell"
      >
        <NavigationItems onNavigate={() => setMobileOpen(false)} />
      </SideNavigation>
      <div className={styles.pageShell}>
        <header className={styles.pageHeader}>
          {isMobile && (
            <IconButton
              variant="ghost"
              icon={Menu}
              ariaLabel="Open navigation"
              onClick={() => setMobileOpen(true)}
              {...{ 'aria-controls': 'shell-navigation', 'aria-expanded': mobileOpen }}
            />
          )}
          <strong>Hazelcast</strong>
        </header>
        <div className={styles.pageBody}>
          <main className={styles.pageContent}>
            <h1>Resize the window</h1>
            <p>Below 960px the sidebar becomes a drawer opened from the header.</p>
          </main>
        </div>
      </div>
    </div>
  )
}

export const ResponsiveShell: Story = {
  tags: ['!dev'],
  parameters: { layout: 'fullscreen' },
  render: () => (
    <ResponsiveNavigationProvider breakpoint={960}>
      <ResponsiveShellPage />
    </ResponsiveNavigationProvider>
  ),
}

export const MobilePageTemplate: Story = {
  ...PageTemplate,
  args: { mobile: true },
}
