import React, { ReactNode, useCallback, useLayoutEffect, useRef } from 'react'
import cn from 'classnames'
import { ChevronLeft, ChevronRight } from 'react-feather'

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

type AppSidebarInternalProps = AppSidebarProps & { namespaceStorage?: boolean; reserveCollapsedFooter?: boolean }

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
        <div className={styles.wrapper}>
          <div className={styles.content}>{children}</div>
        </div>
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
      </appSidebarContext.Provider>
    </aside>
  )
}
