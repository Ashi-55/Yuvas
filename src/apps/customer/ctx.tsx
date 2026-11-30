import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import type { Address, Customer } from '@/core/types'
import type { BookingItem } from '@/core/store'
import { useDB } from '@/core/store'
import { useLang, useSession, setSession } from '@/core/session'

interface Ctx { me: Customer; cart: BookingItem[]; addToCart: (i: BookingItem) => void; removeFromCart: (i: number) => void; clearCart: () => void; address?: Address; setAddressId: (id: string) => void; t: (s: string) => string; logout: () => void; lang: 'en' | 'ta' }
const C = createContext<Ctx>(null as never)
export const useCustomer = () => useContext(C)
export function CustomerProvider({ me, children }: { me: Customer; children: ReactNode }) {
  const [cart, setCart] = useState<BookingItem[]>([]); const [aid, setAid] = useState<string>(me.addresses[0]?.id ?? '')
  const { t, lang } = useLang(); useDB()
  const value = useMemo<Ctx>(() => ({ me, cart, addToCart: i => setCart(c => [...c, i]), removeFromCart: i => setCart(c => c.filter((_, k) => k !== i)), clearCart: () => setCart([]), address: me.addresses.find(a => a.id === aid) ?? me.addresses[0], setAddressId: setAid, t, lang, logout: () => setSession('customer', null) }), [me, cart, aid, t, lang])
  return <C.Provider value={value}>{children}</C.Provider>
}
export { useSession }
