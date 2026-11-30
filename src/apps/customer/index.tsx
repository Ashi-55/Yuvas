import { useState } from 'react'
import { NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { Home as HomeI, Grid2x2, CalendarCheck, LifeBuoy, User } from 'lucide-react'
import { useDB } from '@/core/store'
import { useSession } from '@/core/session'
import { PhoneShell } from '@/ui/PhoneShell'
import { useNotifToasts } from '@/ui/shared'
import { cx } from '@/ui/kit'
import { CustomerProvider, useCustomer } from './ctx'
import { Login, Onboarding } from './Auth'
import { Home, ServicesTab, ServiceDetail } from './Browse'
import { BookingDetail, BookingsTab, Cart, Success } from './Bookings'
import { Amc, Assistant, Identify, Notifications, Profile, Support } from './More'

function Shell() {
  const { me, t } = useCustomer(); const loc = useLocation(); useNotifToasts(me.id)
  const tabs = [{ to: '/customer', end: true, I: HomeI, l: t('Home') }, { to: '/customer/services', I: Grid2x2, l: t('Services') }, { to: '/customer/bookings', I: CalendarCheck, l: t('Bookings') }, { to: '/customer/support', I: LifeBuoy, l: t('Support') }, { to: '/customer/profile', I: User, l: t('Profile') }]
  const root = ['/customer', '/customer/services', '/customer/bookings', '/customer/support', '/customer/profile'].includes(loc.pathname.replace(/\/$/, '') || '/customer')
  return <div className="flex h-full flex-col">
    <div key={loc.pathname} className="min-h-0 flex-1 animate-fadeUp overflow-y-auto overflow-x-hidden"><Routes>
      <Route index element={<Home />} /><Route path="services" element={<ServicesTab />} /><Route path="service/:id" element={<ServiceDetail />} /><Route path="cart" element={<Cart />} /><Route path="success/:ids" element={<Success />} />
      <Route path="bookings" element={<BookingsTab />} /><Route path="booking/:id" element={<BookingDetail />} /><Route path="support" element={<Support />} /><Route path="profile" element={<Profile />} />
      <Route path="notifications" element={<Notifications />} /><Route path="amc" element={<Amc />} /><Route path="identify" element={<Identify />} /><Route path="assistant" element={<Assistant />} /></Routes></div>
    {root && <nav className="grid grid-cols-5 border-t border-ink-100 bg-white px-1 pb-3 pt-1.5" aria-label="Main">{tabs.map(x => <NavLink key={x.to} to={x.to} end={x.end} className={({ isActive }) => cx('flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-bold', isActive ? 'text-brand-700' : 'text-ink-400')}>{({ isActive }) => <><span className={cx('rounded-full px-4 py-1 transition', isActive && 'bg-brand-100')}><x.I size={20} /></span>{x.l}</>}</NavLink>)}</nav>}
  </div>
}

export default function CustomerApp() {
  const db = useDB(); const sid = useSession('customer'); const me = db.customers.find(c => c.id === sid)
  const [seen, setSeen] = useState(() => { try { return localStorage.getItem('yuvas.onboarded') === '1' } catch { return false } })
  return <PhoneShell label="YUVAS Customer App">{!seen && !me ? <Onboarding onDone={() => { try { localStorage.setItem('yuvas.onboarded', '1') } catch { /* */ } setSeen(true) }} /> : me ? <CustomerProvider me={me}><Shell /></CustomerProvider> : <Login />}</PhoneShell>
}
