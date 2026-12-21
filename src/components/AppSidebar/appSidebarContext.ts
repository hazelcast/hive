import { createContext } from 'react'

const noOp: () => void = () => undefined

export interface AppSidebarContext {
  isOpen: boolean
  open: () => void
}
export const appSidebarContext = createContext<AppSidebarContext>({
  open: noOp,
  isOpen: true,
})
