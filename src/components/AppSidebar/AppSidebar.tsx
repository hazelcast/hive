import React, { ReactNode, useCallback, useId, useLayoutEffect, useRef, useState } from 'react'
import cn from 'classnames'
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp } from 'react-feather'

import { DataTestProp } from '../../helpers/types'
import { IconButton } from '../IconButton'
import { createPersistedState } from '../../hooks'
import { appSidebarContext, sidebarStorageKey } from './appSidebarContext'

import styles from './AppSidebar.module.css'

export interface AppSidebarProps extends DataTestProp {
  children?: ReactNode
  className?: string
  storageKey?: string
  open?: boolean
  initialOpen?: boolean
  onOpenChange?: (open: boolean) => void
  hideToggle?: boolean
  footer?: ReactNode
  footerVariant?: 'default' | 'subtle'
  hideFooterWhenCollapsed?: boolean
}

type AppSidebarInternalProps = AppSidebarProps & {
  namespaceStorage?: boolean
  reserveCollapsedFooter?: boolean
  showScrollIndicator?: boolean
}

const validFavorites = (value: unknown): string[] => (Array.isArray(value) && value.every((item) => typeof item === 'string') ? value : [])

export const AppSidebarWithStorageNamespace = (props: AppSidebarInternalProps) => (
  <AppSidebarContent key={props.storageKey ?? 'SideBarMenu'} {...props} />
)

const AppSidebarContent = ({
  children,
  className,
  storageKey = 'SideBarMenu',
  open: controlledOpen,
  initialOpen = true,
  onOpenChange,
  namespaceStorage = false,
  hideToggle = false,
  footer,
  footerVariant = 'default',
  hideFooterWhenCollapsed = false,
  reserveCollapsedFooter = false,
  showScrollIndicator = false,
  'data-test': dataTest,
}: AppSidebarInternalProps) => {
  const usePersistedSidebarStorageState = createPersistedState<boolean>(storageKey, { preserveFalsyValues: true })
  const usePersistedFavoritesState = createPersistedState<string[]>(sidebarStorageKey(storageKey, 'favorites', undefined, namespaceStorage))

  const [storedFavorites, setStoredFavorites] = usePersistedFavoritesState([])
  const [isOpen, setIsOpen] = usePersistedSidebarStorageState(initialOpen)
  const favorites = validFavorites(storedFavorites)
  const setFavorites = useCallback(
    (update: (value: string[]) => string[]) => setStoredFavorites((value) => update(validFavorites(value))),
    [setStoredFavorites],
  )

  const currentOpen = controlledOpen ?? isOpen
  const sidebarRef = useRef<HTMLElement>(null)
  const widthRef = useRef<number | undefined>(undefined)
  const animationRef = useRef<Animation | undefined>(undefined)
  const scrollRegionRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const scrollIndicatorRef = useRef<HTMLDivElement>(null)
  const scrollId = useId()
  const [hasOverflow, setHasOverflow] = useState(false)
  const [canScrollDown, setCanScrollDown] = useState(false)
  const updateScrollIndicator = useCallback(() => {
    const region = scrollRegionRef.current
    const scroller = scrollRef.current
    const content = contentRef.current
    if (!region || !scroller || !content) return
    const indicator = scrollIndicatorRef.current
    // Exclude the collapsed control's own space when deciding whether it is needed.
    const indicatorSpace =
      indicator?.parentElement === sidebarRef.current && indicator?.previousElementSibling
        ? Math.max(0, indicator.getBoundingClientRect().bottom - indicator.previousElementSibling.getBoundingClientRect().bottom)
        : 0
    setHasOverflow(content.scrollHeight > region.clientHeight + indicatorSpace + 1)
    setCanScrollDown(scroller.scrollHeight - scroller.clientHeight - scroller.scrollTop > 1)
  }, [])

  useLayoutEffect(() => {
    if (!showScrollIndicator) return
    updateScrollIndicator()
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateScrollIndicator) : undefined
    for (const element of [scrollRegionRef.current, scrollRef.current, contentRef.current]) {
      if (element) observer?.observe(element)
    }
    return () => observer?.disconnect()
  }, [showScrollIndicator, updateScrollIndicator])

  const scrollToEdge = () => {
    const scroller = scrollRef.current
    if (!scroller) return
    scroller.scrollTo({
      top: canScrollDown ? scroller.scrollHeight : 0,
      behavior: scroller.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

  useLayoutEffect(() => {
    const sidebar = sidebarRef.current
    if (!sidebar) return
    const previousWidth = animationRef.current?.playState === 'running' ? sidebar.getBoundingClientRect().width : widthRef.current
    animationRef.current?.cancel()
    const width = sidebar.getBoundingClientRect().width
    widthRef.current = width
    const view = sidebar.ownerDocument.defaultView
    if (previousWidth === undefined || previousWidth === width || !view || view.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    // Measure both intrinsic and fixed widths, since CSS cannot interpolate max-content.
    const duration = view.getComputedStyle(sidebar).getPropertyValue('--hive-duration-navigation').trim()
    animationRef.current = sidebar.animate(
      [
        { width: `${previousWidth}px`, minWidth: '0' },
        { width: `${width}px`, minWidth: '0' },
      ],
      { duration: parseFloat(duration) * (duration.endsWith('ms') ? 1 : 1000), easing: 'ease-in-out' },
    )
  }, [currentOpen])

  useLayoutEffect(() => {
    const sidebar = sidebarRef.current
    const observer =
      sidebar && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            if (animationRef.current?.playState !== 'running') widthRef.current = sidebar.getBoundingClientRect().width
          })
        : undefined
    if (sidebar) observer?.observe(sidebar)
    return () => {
      observer?.disconnect()
      animationRef.current?.cancel()
    }
  }, [])

  const reserveFooterSpace = reserveCollapsedFooter && hideFooterWhenCollapsed
  const hiddenFooter = reserveFooterSpace && !currentOpen
  const setOpen = useCallback(
    (value: boolean) => {
      if (controlledOpen === undefined) setIsOpen(value)
      onOpenChange?.(value)
    },
    [controlledOpen, onOpenChange, setIsOpen],
  )
  const toggle = useCallback(() => setOpen(!currentOpen), [currentOpen, setOpen])
  const open = useCallback(() => setOpen(true), [setOpen])
  const close = useCallback(() => setOpen(false), [setOpen])
  const isCollapsed = !currentOpen
  const ScrollIcon = canScrollDown ? ChevronDown : ChevronUp
  const scrollIndicator = showScrollIndicator && hasOverflow && (
    <div ref={scrollIndicatorRef} className={styles.scrollIndicator}>
      <button
        type="button"
        aria-label={canScrollDown ? 'Scroll navigation down' : 'Scroll navigation up'}
        aria-controls={scrollId}
        title={canScrollDown ? 'Scroll to bottom' : 'Scroll to top'}
        className={styles.scrollMore}
        onClick={scrollToEdge}
      >
        <ScrollIcon aria-hidden="true" />
      </button>
    </div>
  )
  const scrollContent = (
    <div
      ref={scrollRef}
      id={showScrollIndicator ? scrollId : undefined}
      className={styles.wrapper}
      onScroll={showScrollIndicator ? updateScrollIndicator : undefined}
    >
      <div ref={contentRef} className={styles.content}>
        {children}
      </div>
    </div>
  )

  return (
    <aside ref={sidebarRef} data-test={dataTest} className={cn(styles.root, { [styles.collapsed]: isCollapsed }, className)}>
      {!hideToggle && (
        <IconButton
          variant="ghost"
          ariaLabel={!isCollapsed ? 'Collapse sidebar' : 'Expand sidebar'}
          icon={isCollapsed ? ChevronRight : ChevronLeft}
          onClick={toggle}
          className={styles.toggle}
        />
      )}
      <appSidebarContext.Provider
        value={{
          open,
          close,
          isOpen: !isCollapsed,
          storageKey,
          namespaceStorage,
          toggle,
          favorites,
          setFavorites,
        }}
      >
        {showScrollIndicator ? (
          <div ref={scrollRegionRef} className={styles.scrollRegion}>
            {scrollContent}
            {!isCollapsed && scrollIndicator}
          </div>
        ) : (
          scrollContent
        )}
        {footer && (!hideFooterWhenCollapsed || !isCollapsed || reserveFooterSpace) && (
          <footer
            className={cn(styles.footer, {
              [styles.subtleFooter]: footerVariant === 'subtle',
              [styles.reservedFooter]: reserveFooterSpace,
              [styles.hiddenFooter]: hiddenFooter,
            })}
            aria-hidden={hiddenFooter || undefined}
            inert={hiddenFooter || undefined}
          >
            {reserveFooterSpace ? <div className={styles.footerContent}>{footer}</div> : footer}
          </footer>
        )}
        {isCollapsed && scrollIndicator}
      </appSidebarContext.Provider>
    </aside>
  )
}
