import { createContext, useContext } from 'react'

export type Route = 'salon' | 'catalogue' | 'room' | 'vault' | 'consign' | 'floor'
export type ActionKind = 'detail' | 'buyback' | 'delivery' | 'share'

export interface UI {
  route: Route
  go: (r: Route) => void
  open: (kind: ActionKind, stoneId: number) => void
  toast: (msg: string) => void
}
export const UICtx = createContext<UI | null>(null)
export const useUI = () => {
  const c = useContext(UICtx)
  if (!c) throw new Error('ui missing')
  return c
}
