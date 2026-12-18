import React, { ReactNode, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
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
  viewportPinned?: boolean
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
  viewportPinned = false,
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
  const isCollapsed = !currentOpen
  const reserveFooterSpace = reserveCollapsedFooter && hideFooterWhenCollapsed
  const hiddenFooter = Boolean(footer) && reserveFooterSpace && isCollapsed
  const scrollRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const scrollEndRef = useRef<HTMLSpanElement>(null)
  const scrollIndicatorRef = useRef<HTMLDivElement>(null)
  const scrollId = useId()
  const [hasOverflow, setHasOverflow] = useState(false)
  const [canScrollDown, setCanScrollDown] = useState(true)

  useLayoutEffect(() => {
    if (!showScrollIndicator) return
    const scroller = scrollRef.current
    const content = contentRef.current
    if (!scroller || !content) return
    const updateOverflow = () => {
      // The control must not create the overflow that keeps it visible.
      const indicatorSpace = hiddenFooter ? 0 : (scrollIndicatorRef.current?.offsetHeight ?? 0)
      setHasOverflow(content.scrollHeight > scroller.clientHeight + indicatorSpace + 1)
    }
    updateOverflow()
    const observer = new ResizeObserver(updateOverflow)
    observer.observe(scroller)
    observer.observe(content)
    return () => observer.disconnect()
  }, [showScrollIndicator, hiddenFooter])

  useEffect(() => {
    const scroller = scrollRef.current
    const end = scrollEndRef.current
    if (!showScrollIndicator || !scroller || !end) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) setCanScrollDown(entry.intersectionRatio < 1)
      },
      { root: scroller, threshold: 1 },
    )
    observer.observe(end)
    return () => observer.disconnect()
  }, [showScrollIndicator])

  const scrollToEdge = () => {
    const scroller = scrollRef.current
    if (!scroller) return
    scroller.scrollTo({
      top: canScrollDown ? scroller.scrollHeight : 0,
      behavior: scroller.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }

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
        <ScrollIcon aria-hidden="true" className={styles.scrollIcon} />
      </button>
    </div>
  )
  const scrollContent = (
    <div ref={scrollRef} id={showScrollIndicator ? scrollId : undefined} className={styles.wrapper}>
      <div ref={contentRef} className={styles.content}>
        {children}
        {showScrollIndicator && <span ref={scrollEndRef} className={styles.scrollEnd} aria-hidden="true" />}
      </div>
    </div>
  )

  return (
    <aside
      data-test={dataTest}
      className={cn(styles.root, { [styles.collapsed]: isCollapsed, [styles.viewportPinned]: viewportPinned }, className)}
    >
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
          <div className={styles.scrollRegion}>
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
