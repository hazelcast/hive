import React, { useState } from 'react'
import { Meta, StoryObj } from '@storybook/react-webpack5'
import { expect, userEvent, within } from 'storybook/test'
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  Database,
  Home,
  Info,
  Layers,
  Menu,
  Settings,
  Star,
  Terminal,
  Trash2,
} from 'react-feather'

import { AppSidebarFavorites, AppSidebarItem, AppSidebarMenuItemCounter, AppSidebarSection } from '../src/components/AppSidebar'
import {
  SideNavigation,
  SideNavigationExpandableSection,
  SideNavigationItem,
  SideNavigationLinkProps,
  SideNavigationProps,
  SideNavigationSection,
} from '../src/components/SideNavigation'
import { IconButton } from '../src/components/IconButton'
import { Icon } from '../src/components/Icon'
import styles from './SideNavigation.stories.module.css'

const CloudItems = ({ onNavigate }: { onNavigate?: () => void }) => (
  <>
    <SideNavigationSection>
      <SideNavigationItem label="Overview" icon={Home} href="#overview" active onClick={onNavigate} />
      <SideNavigationItem label="Clusters" icon={Layers} href="#clusters" badge={3} onClick={onNavigate} />
    </SideNavigationSection>
    <SideNavigationSection label="Cluster">
      <SideNavigationItem label="Metrics" icon={Activity} href="#metrics" onClick={onNavigate} />
      <SideNavigationItem label="SQL" icon={Terminal} disabled disabledTooltip="Select a cluster first" />
      <SideNavigationItem label="Settings" icon={Settings} href="#settings" onClick={onNavigate} />
      <SideNavigationItem label="Delete" icon={Trash2} color="danger" />
    </SideNavigationSection>
  </>
)

const McItems = () => (
  <>
    <AppSidebarFavorites>{({ items }) => items.map((item) => <AppSidebarItem key={item} title={item} />)}</AppSidebarFavorites>
    <AppSidebarSection id="cluster" title="Cluster" ariaLabel="Cluster" icon={Layers} active>
      <AppSidebarItem title="Dashboard" active />
      <AppSidebarItem id="clients" title="Clients" active adornment={<AppSidebarMenuItemCounter>3</AppSidebarMenuItemCounter>} />
      <AppSidebarItem title="Client Filtering" adornment="OFF" />
      <AppSidebarItem
        title="Members"
        adornment={
          <>
            <Icon icon={AlertTriangle} size="small" color="var(--hive-color-warning-text-v4)" ariaLabel="Members require attention" />
            <AppSidebarMenuItemCounter>3</AppSidebarMenuItemCounter>
          </>
        }
      />
      <AppSidebarItem title="Clients" adornment={<AppSidebarMenuItemCounter>12</AppSidebarMenuItemCounter>} />
      <AppSidebarItem title="Pause" />
      <AppSidebarItem title="Delete" icon={Trash2} iconAriaLabel="Delete" color="danger" />
    </AppSidebarSection>
    <AppSidebarSection id="storage" title="Storage" ariaLabel="Storage" icon={Database} active={false}>
      <AppSidebarItem id="maps" title="Maps" adornment={<AppSidebarMenuItemCounter>3</AppSidebarMenuItemCounter>} />
      <AppSidebarItem id="flake" title="Flake ID Generators" adornment={<AppSidebarMenuItemCounter>12</AppSidebarMenuItemCounter>} />
    </AppSidebarSection>
    <AppSidebarSection title="Tools">
      <AppSidebarItem title="SQL" icon={Terminal} iconAriaLabel="SQL" />
    </AppSidebarSection>
  </>
)

type FooterMetadata = { timestamp: string; version: string }

const sampleFooterMetadata = { timestamp: '26-11-18 04:53', version: '5.13.0-SNAPSHOT' }

const ManagementCenterFooter = ({ timestamp, version }: FooterMetadata) => (
  <div className={styles.managementCenterFooter}>
    <span>{timestamp}</span>
    <span>{version}</span>
  </div>
)

type PlaygroundArgs = SideNavigationProps & FooterMetadata & { composition: 'cloud' | 'management-center' }

export default {
  title: 'Components/SideNavigation',
  component: SideNavigation,
  parameters: { layout: 'centered', docs: { canvas: { sourceState: 'hidden' } } },
  argTypes: {
    composition: {
      control: 'inline-radio',
      options: ['cloud', 'management-center'],
      description: 'Select the example navigation content.',
      table: { category: 'Content' },
    },
    ariaLabel: {
      control: 'text',
      description: 'Accessible name for the navigation and mobile dialog.',
      table: { category: 'Accessibility' },
    },
    id: { control: 'text', description: 'Stable target for external controls.', table: { category: 'Accessibility' } },
    mobile: { control: 'boolean', description: 'Render the mobile drawer instead of the desktop rail.', table: { category: 'Layout' } },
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
    timestamp: { control: 'text', description: 'Client-provided timestamp in the Management Center example.' },
    version: { control: 'text', description: 'Client-provided version in the Management Center example.' },
    className: { control: false },
    classNames: { control: false, description: 'Stable class hooks for styling navigation slots.', table: { category: 'Layout' } },
    storageKey: { control: false },
    'data-test': { control: false },
  },
  args: {
    ...sampleFooterMetadata,
    ariaLabel: 'Main navigation',
    composition: 'cloud',
    mobile: false,
    initialOpen: true,
    initialMobileOpen: false,
    showMobileTrigger: true,
  },
} satisfies Meta<PlaygroundArgs>

type Story = StoryObj<PlaygroundArgs>

const PlaygroundExample = ({ composition, timestamp, version, ...args }: PlaygroundArgs) => {
  const [open, setOpen] = useState(args.initialOpen ?? true)
  const [mobileOpen, setMobileOpen] = useState(args.initialMobileOpen ?? false)
  const isManagementCenter = composition === 'management-center'
  return (
    <div className={styles.frame}>
      <SideNavigation
        footer={isManagementCenter ? <ManagementCenterFooter timestamp={timestamp} version={version} /> : undefined}
        footerVariant={isManagementCenter ? 'subtle' : undefined}
        hideFooterWhenCollapsed={isManagementCenter}
        {...args}
        open={open}
        onOpenChange={setOpen}
        mobileOpen={args.mobile ? mobileOpen : undefined}
        onMobileOpenChange={args.mobile ? setMobileOpen : undefined}
        storageKey="side-navigation-playground"
      >
        {isManagementCenter ? <McItems /> : <CloudItems onNavigate={() => setMobileOpen(false)} />}
      </SideNavigation>
    </div>
  )
}

export const Playground: Story = {
  render: (args) => (
    <PlaygroundExample key={`${args.composition}-${args.mobile}-${args.initialOpen}-${args.initialMobileOpen}`} {...args} />
  ),
}

export const CloudComposition: Story = {
  tags: ['!dev'],
  render: () => (
    <div className={styles.frame}>
      <SideNavigation ariaLabel="Cloud navigation" initialOpen={false} storageKey="side-navigation-cloud">
        <CloudItems />
      </SideNavigation>
    </div>
  ),
}

export const ManagementCenterComposition: Story = {
  tags: ['!dev'],
  render: ({ timestamp, version }) => (
    <div className={styles.frame}>
      <SideNavigation
        ariaLabel="Management Center navigation"
        storageKey="side-navigation-mc"
        footer={<ManagementCenterFooter timestamp={timestamp} version={version} />}
        footerVariant="subtle"
        hideFooterWhenCollapsed
      >
        <McItems />
      </SideNavigation>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const expandSidebar = canvas.queryByRole('button', { name: 'Expand sidebar' })
    if (expandSidebar) await userEvent.click(expandSidebar)
    const favorites = canvas.getByRole('button', { name: 'favorites' }).getBoundingClientRect()
    const cluster = canvas.getByRole('button', { name: 'Cluster' }).getBoundingClientRect()
    const rootStyle = getComputedStyle(canvasElement.ownerDocument.documentElement)
    const grid = parseFloat(rootStyle.getPropertyValue('--hive-grid')) * parseFloat(rootStyle.fontSize)
    expect(cluster.top - favorites.bottom).toBeGreaterThanOrEqual(grid)

    const clients = canvas.getAllByRole('button', { name: 'Clients', exact: true })[0]
    if (!clients) throw new Error('Expected a favoritable Clients item')
    clients.focus()
    const favorite = clients.parentElement?.querySelector<HTMLButtonElement>('[aria-label="Favorite Item"]')
    if (!favorite) throw new Error('Expected the Clients item to show its favorite button')
    expect(clients.getBoundingClientRect().left - favorite.getBoundingClientRect().right).toBeGreaterThanOrEqual(grid * 2)
    const star = favorite.querySelector('svg')?.getBoundingClientRect()
    const sectionIcon = canvas.getByRole('img', { name: 'Cluster' }).getBoundingClientRect()
    if (!star) throw new Error('Expected the favorite star icon')
    expect(Math.abs(star.left + star.width / 2 - (sectionIcon.left + sectionIcon.width / 2))).toBeLessThanOrEqual(0.5)

    const dashboard = canvas.getByRole('button', { name: 'Dashboard' })
    expect(dashboard.getBoundingClientRect().left).toBe(clients.getBoundingClientRect().left)
    const clusterText = Array.from(canvas.getByText('Cluster').childNodes).find((node) => node.textContent === 'Cluster')
    if (!clusterText) throw new Error('Expected the Cluster label text')
    const range = canvasElement.ownerDocument.createRange()
    range.selectNode(clusterText)
    expect(canvas.getByText('Dashboard').getBoundingClientRect().left - range.getBoundingClientRect().left).toBe(grid * 3)
    for (const label of ['Dashboard', 'Client Filtering', 'Members']) {
      const text = canvas.getByText(label, { exact: true })
      const row = text.closest('button')
      if (!row) throw new Error(`Expected the ${label} row`)
      expect(text.getBoundingClientRect().left - row.getBoundingClientRect().left).toBe(grid * 3)
    }
    const filtering = canvas.getByText('Client Filtering')
    expect(filtering.scrollWidth).toBeLessThanOrEqual(filtering.clientWidth)
    expect(filtering.getBoundingClientRect().height).toBeLessThanOrEqual(grid * 6)
    const toggleIcon = canvas.getByRole('button', { name: 'Collapse sidebar' }).querySelector('svg')
    if (!toggleIcon) throw new Error('Expected the sidebar toggle icon')
    const togglePosition = toggleIcon.getBoundingClientRect()
    await userEvent.click(canvas.getByRole('button', { name: 'Collapse sidebar' }))
    expect(canvas.getByRole('button', { name: 'Cluster' })).toHaveAttribute('title', 'Cluster')
    const collapsedSectionIcon = canvas.getByRole('img', { name: 'Cluster' }).getBoundingClientRect()
    const collapsedToggleIcon = canvas.getByRole('button', { name: 'Expand sidebar' }).querySelector('svg')
    if (!collapsedToggleIcon) throw new Error('Expected the collapsed sidebar toggle icon')
    expect(collapsedSectionIcon.left).toBe(sectionIcon.left)
    expect(collapsedToggleIcon.getBoundingClientRect().left).toBe(togglePosition.left)
    expect(collapsedToggleIcon.getBoundingClientRect().top).toBe(togglePosition.top)
    await userEvent.click(canvas.getByRole('button', { name: 'Expand sidebar' }))
    expect(canvas.getByRole('button', { name: 'Cluster' })).not.toHaveAttribute('title')
    expect(canvas.getByRole('img', { name: 'Cluster' }).getBoundingClientRect().left).toBe(sectionIcon.left)
  },
}

const statusExamples = [
  { label: 'Warning', icon: AlertTriangle, color: 'var(--hive-color-warning-text-v4)' },
  { label: 'Error', icon: AlertCircle, color: 'var(--hive-color-error-text-v4)' },
  { label: 'Success', icon: CheckCircle, color: 'var(--hive-color-success-text-v4)' },
  { label: 'Information', icon: Info, color: 'var(--hive-color-info-text-v4)' },
]

const iconContrast = (icon: Element, foreground: string) => {
  const context = icon.ownerDocument.createElement('canvas').getContext('2d')
  if (!context) throw new Error('Canvas is required to verify status-icon contrast')
  const ancestors: Element[] = []
  for (let ancestor = icon.parentElement; ancestor; ancestor = ancestor.parentElement) ancestors.unshift(ancestor)
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, 1, 1)
  for (const ancestor of ancestors) {
    context.fillStyle = getComputedStyle(ancestor).backgroundColor
    context.fillRect(0, 0, 1, 1)
  }
  const luminance = () => {
    const [red, green, blue] = Array.from(context.getImageData(0, 0, 1, 1).data).map((channel) => {
      const value = channel / 255
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
    })
    return red * 0.2126 + green * 0.7152 + blue * 0.0722
  }
  const background = luminance()
  context.fillStyle = foreground
  context.fillRect(0, 0, 1, 1)
  const color = luminance()
  return (Math.max(background, color) + 0.05) / (Math.min(background, color) + 0.05)
}

export const ThemeAndStatusCoverage: Story = {
  render: () => (
    <div className={styles.themeExamples}>
      {(['light', 'dark'] as const).map((scheme) => (
        <div key={scheme} className={styles.themeExample} style={{ colorScheme: scheme }}>
          <h3>{scheme} theme</h3>
          <div className={styles.themeSidebars}>
            <SideNavigation ariaLabel={`${scheme} expanded navigation`} open storageKey={`sidebar-status-${scheme}`}>
              <SideNavigationExpandableSection label="Cluster" icon={Layers} active defaultExpanded>
                <SideNavigationItem label="Dashboard" active />
                <SideNavigationItem
                  label="Clients"
                  badge="3"
                  leadingAction={<IconButton icon={Star} ariaLabel="Favorite Clients" variant="ghost" />}
                />
                {statusExamples.map(({ label, icon, color }) => (
                  <SideNavigationItem
                    key={label}
                    label={label}
                    active={label === 'Warning'}
                    badge={<Icon icon={icon} color={color} size="small" ariaLabel={`${label} status`} />}
                  />
                ))}
                <AppSidebarItem title="Available" available />
                <AppSidebarItem title="Unavailable" available={false} />
              </SideNavigationExpandableSection>
            </SideNavigation>
            <SideNavigation ariaLabel={`${scheme} collapsed navigation`} open={false}>
              <AppSidebarSection id={`collapsed-cluster-${scheme}`} title="Cluster" ariaLabel="Cluster" icon={Layers} active>
                <AppSidebarItem title="Dashboard" />
              </AppSidebarSection>
              <SideNavigationExpandableSection label="Storage" icon={Database} active>
                <SideNavigationItem label="Maps" />
              </SideNavigationExpandableSection>
            </SideNavigation>
          </div>
        </div>
      ))}
    </div>
  ),
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    for (const scheme of ['light', 'dark']) {
      const expanded = within(canvas.getByRole('navigation', { name: `${scheme} expanded navigation` }))
      const dashboard = expanded.getByRole('button', { name: 'Dashboard' }).getBoundingClientRect()
      for (const label of ['Clients', ...statusExamples.map(({ label }) => label), 'Available', 'Unavailable']) {
        const text = expanded.getByText(label, { exact: true })
        const row = text.closest('button')
        if (!row) throw new Error(`Expected the ${label} navigation row`)
        expect(row.getBoundingClientRect().left).toBe(dashboard.left)
        expect(text.getBoundingClientRect().left - row.getBoundingClientRect().left).toBe(12)
      }
      for (const { label } of statusExamples) {
        const icon = expanded.getByRole('img', { name: `${label} status` })
        expect(iconContrast(icon, getComputedStyle(icon).stroke)).toBeGreaterThanOrEqual(3)
      }
      for (const label of ['Available', 'Unavailable']) {
        const icon = expanded.getByRole('img', { name: label })
        expect(iconContrast(icon, getComputedStyle(icon).backgroundColor)).toBeGreaterThanOrEqual(3)
      }
      const clients = expanded.getByText('Clients').closest('button')
      if (!clients) throw new Error('Expected the Clients row')
      clients.focus()
      const favorite = expanded.getByRole('button', { name: 'Favorite Clients' }).querySelector('svg')?.getBoundingClientRect()
      const sectionIcon = expanded.getByRole('button', { name: 'Cluster' }).querySelector('svg')?.getBoundingClientRect()
      if (!favorite || !sectionIcon) throw new Error('Expected the favorite and section icons')
      expect(Math.abs(favorite.left + favorite.width / 2 - (sectionIcon.left + sectionIcon.width / 2))).toBeLessThanOrEqual(0.5)
      const collapsed = within(canvas.getByRole('navigation', { name: `${scheme} collapsed navigation` }))
      expect(collapsed.getByRole('button', { name: 'Cluster' }).closest('aside')?.getBoundingClientRect().width).toBe(64)
      for (const label of ['Cluster', 'Storage']) {
        const row = collapsed.getByRole('button', { name: label })
        const icon = row.querySelector('svg')?.getBoundingClientRect()
        if (!icon) throw new Error(`Expected the ${label} section icon`)
        const box = row.getBoundingClientRect()
        expect(Math.abs(icon.left + icon.width / 2 - (box.left + box.width / 2))).toBeLessThanOrEqual(0.5)
        expect(Math.abs(icon.top + icon.height / 2 - (box.top + box.height / 2))).toBeLessThanOrEqual(0.5)
      }
    }
  },
}

export const FlexibleWidth: Story = {
  args: { initialMobileOpen: true },
  render: ({ mobile, initialMobileOpen }) => (
    <div className={styles.frame}>
      <SideNavigation ariaLabel="Flexible width navigation" open mobile={mobile} initialMobileOpen={initialMobileOpen}>
        <SideNavigationExpandableSection label="Cluster configuration and monitoring" icon={Layers} defaultExpanded>
          <SideNavigationItem label="Client connection and authentication settings" badge="OFF" />
          <SideNavigationItem label="Unavailable cluster configuration settings" disabled disabledTooltip="Select a cluster first" />
          <AppSidebarItem title="Flake ID generator configuration" adornment={<AppSidebarMenuItemCounter>12</AppSidebarMenuItemCounter>} />
        </SideNavigationExpandableSection>
      </SideNavigation>
    </div>
  ),
  play: ({ canvasElement, args }) => {
    const canvas = within(args.mobile ? canvasElement.ownerDocument.body : canvasElement)
    const navigation = canvas.getByRole('navigation', { name: 'Flexible width navigation' })
    const sidebar = navigation.closest('aside')
    if (!sidebar?.parentElement) throw new Error('Expected the flexible sidebar and its container')
    const container = sidebar.parentElement
    const containerStyle = getComputedStyle(container)
    const availableWidth = Math.min(
      canvasElement.ownerDocument.documentElement.clientWidth,
      container.getBoundingClientRect().width - parseFloat(containerStyle.borderLeftWidth) - parseFloat(containerStyle.borderRightWidth),
    )
    const sidebarWidth = sidebar.getBoundingClientRect().width
    expect(sidebarWidth).toBeGreaterThanOrEqual(Math.min(256, availableWidth))
    expect(sidebarWidth).toBeLessThanOrEqual(availableWidth)
    for (const label of [
      'Cluster configuration and monitoring',
      'Client connection and authentication settings',
      'Unavailable cluster configuration settings',
      'Flake ID generator configuration',
    ]) {
      const text = within(navigation).getByText(label)
      expect(getComputedStyle(text).whiteSpace).toBe('nowrap')
      if (sidebarWidth < availableWidth - 1) expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth)
      else expect(getComputedStyle(text).textOverflow).toBe('ellipsis')
      const row = text.closest('button, [aria-disabled="true"]')
      if (!row) throw new Error(`Expected the ${label} row`)
      expect(row.getBoundingClientRect().height).toBe(32)
      expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
    }
    for (const [label, badge] of [
      ['Client connection and authentication settings', 'OFF'],
      ['Flake ID generator configuration', '12'],
    ]) {
      const gap =
        within(navigation).getByText(badge).getBoundingClientRect().left - within(navigation).getByText(label).getBoundingClientRect().right
      expect(gap).toBeGreaterThanOrEqual(12)
    }
  },
}

export const FlexibleMobileDrawer: Story = {
  ...FlexibleWidth,
  args: { mobile: true, initialMobileOpen: true },
}

const LinkAdapter = ({ href, ...props }: SideNavigationLinkProps) => <a href={href} {...props} />

export const LinkRendering: Story = {
  tags: ['!dev'],
  render: () => (
    <div className={styles.frame}>
      <SideNavigation ariaLabel="Main navigation">
        <SideNavigationItem
          label="Documentation"
          icon={Home}
          href="https://docs.hazelcast.com"
          target="_blank"
          rel="noopener noreferrer"
          as={LinkAdapter}
        />
      </SideNavigation>
    </div>
  ),
}

export const Collapsed: Story = {
  tags: ['!dev'],
  render: () => (
    <div className={styles.frame}>
      <SideNavigation ariaLabel="Main navigation" open={false} onOpenChange={() => undefined}>
        <CloudItems />
        <SideNavigationItem label="Documentation" href="#documentation" />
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
        <SideNavigation
          ariaLabel="Main navigation"
          mobile
          mobileOpen={mobileOpen}
          onMobileOpenChange={setMobileOpen}
          classNames={{
            mobileTrigger: styles.customMobileTrigger,
            mobileBackdrop: styles.customMobileBackdrop,
            mobilePanel: styles.customMobilePanel,
            mobileCloseButton: styles.customMobileCloseButton,
          }}
        >
          <CloudItems onNavigate={() => setMobileOpen(false)} />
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
          <CloudItems />
        </SideNavigation>
      </div>
    )
  },
}

export const ExpandableSection: Story = {
  tags: ['!dev'],
  render: () => (
    <div className={styles.frame}>
      <SideNavigation ariaLabel="Main navigation" initialOpen>
        <SideNavigationExpandableSection
          label="Cluster"
          icon={Layers}
          active
          defaultExpanded
          classNames={{
            root: styles.styledExpandableSection,
            toggle: styles.styledExpandableToggle,
            content: styles.styledExpandableContent,
          }}
        >
          <SideNavigationItem label="Members" icon={Home} href="#members" nested active />
          <SideNavigationItem label="Metrics" icon={Activity} href="#metrics" nested />
        </SideNavigationExpandableSection>
      </SideNavigation>
    </div>
  ),
}

export const HighlightedHierarchy: Story = {
  render: function HighlightedHierarchyRender() {
    const [open, setOpen] = useState(true)
    return (
      <div className={styles.frame}>
        <SideNavigation ariaLabel="Main navigation" open={open} onOpenChange={setOpen}>
          <SideNavigationExpandableSection label="Cluster" icon={Layers} active defaultExpanded>
            <SideNavigationItem label="Dashboard" href="#dashboard" nested active />
            <SideNavigationItem label="Clients" href="#clients" nested />
          </SideNavigationExpandableSection>
        </SideNavigation>
      </div>
    )
  },
  play: ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const parent = canvas.getByRole('button', { name: 'Cluster' }).getBoundingClientRect()
    const child = canvas.getByRole('link', { name: 'Dashboard' }).getBoundingClientRect()
    const rootStyle = getComputedStyle(canvasElement.ownerDocument.documentElement)
    const grid = parseFloat(rootStyle.getPropertyValue('--hive-grid')) * parseFloat(rootStyle.fontSize)
    expect(child.top - parent.bottom).toBeGreaterThanOrEqual(grid)
    expect(child.left - parent.left).toBeGreaterThanOrEqual(grid * 6)
  },
}

export const PageTemplate: Story = {
  tags: ['!dev'],
  parameters: { layout: 'fullscreen' },
  render: function PageTemplateRender(args) {
    const [mobileOpen, setMobileOpen] = useState(false)
    return (
      <div className={styles.page}>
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
          <span>Cloud</span>
        </header>
        <div className={styles.pageBody}>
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
            <CloudItems onNavigate={() => setMobileOpen(false)} />
          </SideNavigation>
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
    )
  },
}

export const MobilePageTemplate: Story = {
  ...PageTemplate,
  args: { mobile: true },
}
