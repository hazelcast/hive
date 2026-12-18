import React, { ComponentType, useState } from 'react'
import { Meta, StoryObj } from '@storybook/react-webpack5'
import { userEvent, waitFor } from 'storybook/test'
import { Activity, Database, Home, Layers, Menu, Monitor, Settings, Terminal, Trash2, Users } from 'react-feather'

import {
  SideNavigation,
  SideNavigationItem,
  SideNavigationLinkProps,
  SideNavigationProps,
  SideNavigationSection,
} from '../src/components/SideNavigation'
import { IconButton } from '../src/components/IconButton'
import { ResponsiveNavigationProvider, useResponsiveNavigation } from '../src/components/ResponsiveNavigation'
import styles from './SideNavigation.stories.module.css'

const NavigationItems = ({
  onNavigate,
  linkAdapter,
}: {
  onNavigate?: () => void
  linkAdapter?: ComponentType<SideNavigationLinkProps>
}) => (
  <>
    <SideNavigationSection label="Cluster">
      <SideNavigationItem label="Overview" icon={Home} href="#overview" active as={linkAdapter} onClick={onNavigate} />
      <SideNavigationItem label="Clusters" icon={Layers} href="#clusters" badge={3} onClick={onNavigate} />
      <SideNavigationItem label="Members" icon={Users} href="#members" badge={3} onClick={onNavigate} />
      <SideNavigationItem label="Clients" icon={Monitor} href="#clients" badge={12} onClick={onNavigate} />
      <SideNavigationItem label="Metrics" icon={Activity} href="#metrics" onClick={onNavigate} />
    </SideNavigationSection>
    <SideNavigationSection label="Storage">
      <SideNavigationItem label="Maps" icon={Database} href="#maps" badge={3} onClick={onNavigate} />
      <SideNavigationItem label="Queues" icon={Layers} href="#queues" onClick={onNavigate} />
      <SideNavigationItem label="Flake ID Generators" icon={Activity} href="#flake-id-generators" badge={12} onClick={onNavigate} />
    </SideNavigationSection>
    <SideNavigationSection label="Tools">
      <SideNavigationItem label="SQL" icon={Terminal} href="#sql" onClick={onNavigate} />
      <SideNavigationItem label="Settings" icon={Settings} href="#settings" onClick={onNavigate} />
      <SideNavigationItem label="Delete" icon={Trash2} href="#delete" color="danger" onClick={onNavigate} />
    </SideNavigationSection>
  </>
)

type PlaygroundArgs = SideNavigationProps

export default {
  title: 'Components/SideNavigation',
  component: SideNavigation,
  parameters: { layout: 'centered', docs: { canvas: { sourceState: 'hidden' } } },
  argTypes: {
    ariaLabel: {
      control: 'text',
      description: 'Accessible name for the navigation and mobile dialog.',
      table: { category: 'Accessibility' },
    },
    id: { control: 'text', description: 'Stable target for external controls.', table: { category: 'Accessibility' } },
    mobile: { control: 'boolean', description: 'Render the mobile drawer instead of the desktop rail.', table: { category: 'Layout' } },
    viewportPinned: {
      control: 'boolean',
      description: 'Pin desktop navigation to the viewport height.',
      table: { category: 'Layout' },
    },
    initialOpen: { control: 'boolean', description: 'Initial uncontrolled desktop expansion.', table: { category: 'State' } },
    initialMobileOpen: { control: 'boolean', description: 'Initial uncontrolled drawer state.', table: { category: 'State' } },
    showMobileTrigger: { control: 'boolean', table: { category: 'Layout' } },
    mobileDialogClassName: { control: false, description: 'Class for positioning the drawer and backdrop.', table: { category: 'Layout' } },
    hideFooterWhenCollapsed: { control: 'boolean', table: { category: 'Layout' } },
    open: { control: false, description: 'Controlled desktop expansion.', table: { category: 'State' } },
    onOpenChange: { control: false, table: { category: 'Events' } },
    mobileOpen: { control: false, description: 'Controlled mobile drawer state.', table: { category: 'State' } },
    onMobileOpenChange: { control: false, table: { category: 'Events' } },
    children: { control: false },
    footer: { control: false },
    footerVariant: { control: 'inline-radio', options: ['default', 'subtle'], table: { category: 'Layout' } },
    className: { control: false },
    classNames: { control: false, description: 'Stable class hooks for styling navigation slots.', table: { category: 'Layout' } },
    storageKey: { control: false },
    'data-test': { control: false },
  },
  args: {
    ariaLabel: 'Main navigation',
    mobile: false,
    initialOpen: true,
    initialMobileOpen: false,
    showMobileTrigger: true,
    footerVariant: 'subtle',
    hideFooterWhenCollapsed: true,
  },
} satisfies Meta<PlaygroundArgs>

type Story = StoryObj<PlaygroundArgs>

const verifyNavigationTransition: NonNullable<Story['play']> = async ({ canvasElement, args }) => {
  if (args.mobile) return
  const sidebar = canvasElement.querySelector('aside')
  if (!sidebar) throw new Error('Expected desktop navigation')
  const getIcons = () => Array.from(sidebar.querySelectorAll('button > span svg, nav a > svg'))
  const icons = getIcons()
  if (!icons.length) throw new Error('Expected navigation icons')
  const positions = icons.map((icon) => icon.getBoundingClientRect())
  const view = canvasElement.ownerDocument.defaultView
  if (!view) throw new Error('Expected a browser window')

  for (let cycle = 0; cycle < 2; cycle++) {
    const toggle = sidebar.querySelector('button')
    if (!toggle) throw new Error('Expected a navigation toggle')
    const initialWidth = sidebar.getBoundingClientRect().width
    const widths = new Set<number>([Math.round(initialWidth)])
    const initialLabel = toggle.getAttribute('aria-label')
    let movement = 0
    let iconsChanged = false
    let frame: number
    const sample = () => {
      widths.add(Math.round(sidebar.getBoundingClientRect().width))
      const currentIcons = getIcons()
      iconsChanged ||= currentIcons.length !== positions.length
      for (const [index, icon] of currentIcons.entries()) {
        const current = icon.getBoundingClientRect()
        const initial = positions[index]
        if (initial) movement = Math.max(movement, Math.abs(current.x - initial.x), Math.abs(current.y - initial.y))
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
      await Promise.all(sidebar.getAnimations().map((animation) => animation.finished))
    } finally {
      view.cancelAnimationFrame(frame)
    }
    if (iconsChanged || movement > 0.5) throw new Error('Navigation icons moved during the sidebar transition')
    if (Math.abs(sidebar.getBoundingClientRect().width - initialWidth) < 1) {
      throw new Error('Expected the navigation width to change')
    }
    if (!view.matchMedia('(prefers-reduced-motion: reduce)').matches && widths.size < 5) {
      throw new Error('Expected intermediate navigation widths, not a snapped transition')
    }
  }
}

const PlaygroundExample = (args: PlaygroundArgs) => {
  const [open, setOpen] = useState(args.initialOpen ?? true)
  const [mobileOpen, setMobileOpen] = useState(args.initialMobileOpen ?? false)
  return (
    <div className={styles.frame}>
      <SideNavigation
        {...args}
        footer="Version 5.13.0-SNAPSHOT"
        open={open}
        onOpenChange={setOpen}
        mobileOpen={args.mobile ? mobileOpen : undefined}
        onMobileOpenChange={args.mobile ? setMobileOpen : undefined}
        storageKey="side-navigation-playground"
      >
        <NavigationItems onNavigate={() => setMobileOpen(false)} />
      </SideNavigation>
    </div>
  )
}

export const Playground: Story = {
  render: (args) => <PlaygroundExample key={`${args.mobile}-${args.initialOpen}-${args.initialMobileOpen}`} {...args} />,
  play: verifyNavigationTransition,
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
        <SideNavigation ariaLabel="Main navigation" mobile mobileOpen={mobileOpen} onMobileOpenChange={setMobileOpen}>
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
        <SideNavigation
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
          showMobileTrigger={false}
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
  const [open, setOpen] = useState(false)
  const { isMobile, mobileOpen, setMobileOpen } = useResponsiveNavigation()
  return (
    <div
      className={`${styles.viewportPage} ${isMobile ? styles.viewportPageMobile : ''} ${!isMobile && open ? styles.viewportPageExpanded : ''}`}
    >
      <SideNavigation
        id="viewport-navigation"
        ariaLabel="Main navigation"
        viewportPinned
        mobile={isMobile}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
        showMobileTrigger={false}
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
  play: async (context) => {
    if (context.canvasElement.ownerDocument.defaultView?.matchMedia('(min-width: 960px)').matches) {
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
        showMobileTrigger={false}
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
